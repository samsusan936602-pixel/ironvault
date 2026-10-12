import 'server-only';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, chmodSync } from 'node:fs';
import { join, isAbsolute } from 'node:path';
import { randomBytes, createHash } from 'node:crypto';
import type { Address, State } from './model';
import type { CheckoutItem } from '@/lib/checkout';

export type Order = { id: string; accessHash: string; state: State; revision?: number; created: number; updated: number; subtotal: number; shipping: number; tax: number; total: number; email: string; billing: Address; delivery: Address; items: CheckoutItem[]; transactionId?: string; lastChecked?: number; responseCode?: string; providerStatus?: string; refunds?: Record<string,number> };
let database: DatabaseSync | undefined;
export function db() {
  if (database) return database;
  const directory = process.env.PAYMENT_DATA_DIR;
  if (!directory || !isAbsolute(directory)) throw new Error('Payment storage unavailable.');
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const path = join(directory, 'orders.sqlite');
  database = new DatabaseSync(path);
  chmodSync(path, 0o600);
  database.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, state TEXT NOT NULL, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, received INTEGER NOT NULL, eventType TEXT NOT NULL, transactionId TEXT NOT NULL, processed INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS notices (id TEXT PRIMARY KEY, sent INTEGER NOT NULL DEFAULT 0);
  `);
  database.exec('BEGIN IMMEDIATE');
  try {
    const columns = new Set((database.prepare('PRAGMA table_info(events)').all() as {name:string}[]).map(column => column.name));
    for (const [name, definition] of Object.entries({ attempts:'INTEGER NOT NULL DEFAULT 0', nextAttempt:'INTEGER NOT NULL DEFAULT 0', lastError:"TEXT NOT NULL DEFAULT ''" })) {
      if (!columns.has(name)) database.exec(`ALTER TABLE events ADD COLUMN ${name} ${definition}`);
    }
    database.exec('COMMIT');
  } catch(error) {database.exec('ROLLBACK');database.close();database=undefined;throw error;}
  return database;
}
export const accessHash = (token: string) => createHash('sha256').update(token).digest('hex');
export function createOrder(data: Omit<Order, 'id' | 'accessHash' | 'state' | 'created' | 'updated'>) {
  const accessToken = randomBytes(32).toString('hex');
  const order: Order = { ...data, id: `VN${randomBytes(8).toString('hex')}`, accessHash: accessHash(accessToken), state: 'created', revision:0, created: Date.now(), updated: Date.now() };
  db().prepare('INSERT INTO orders VALUES (?, ?, ?)').run(order.id, order.state, JSON.stringify(order));
  return { order, accessToken };
}
export function readOrder(id: string): Order | null {
  if (!/^VN[a-f0-9]{16}$/.test(id)) return null;
  const row = db().prepare('SELECT data FROM orders WHERE id=?').get(id) as { data: string } | undefined;
  return row ? JSON.parse(row.data) : null;
}
export function saveOrder(order: Order) {
  const revision = order.revision ?? 0;
  const updated = {...order, revision:revision+1, updated:Math.max(Date.now(),order.updated+1)};
  const result = db().prepare("UPDATE orders SET state=?, data=? WHERE id=? AND COALESCE(json_extract(data,'$.revision'),0)=?").run(updated.state, JSON.stringify(updated), order.id, revision);
  if (Number(result.changes) !== 1) throw new Error('Order changed during verification.');
  Object.assign(order,updated);
}
export function claimPayment(order: Order): boolean {
  const claimed = { ...order, revision:(order.revision??0)+1, state: 'pending', updated: Math.max(Date.now(),order.updated+1) };
  return Number(db().prepare("UPDATE orders SET state=?, data=? WHERE id=? AND state=? AND COALESCE(json_extract(data,'$.revision'),0)=?").run('pending', JSON.stringify(claimed), order.id, 'created', order.revision??0).changes) === 1;
}
export function updateOrder(id: string, mutate: (order: Order) => void): Order {
  const database = db();
  database.exec('BEGIN IMMEDIATE');
  try {
    const current = readOrder(id);
    if (!current) throw new Error('Order not found.');
    mutate(current); saveOrder(current);
    database.exec('COMMIT'); return current;
  } catch(error) {database.exec('ROLLBACK'); throw error;}
}
export function forTransaction(transactionId: string): Order | null {
  const row = db().prepare("SELECT data FROM orders WHERE json_extract(data, '$.transactionId')=? LIMIT 1").get(transactionId) as { data: string } | undefined;
  return row ? JSON.parse(row.data) : null;
}
