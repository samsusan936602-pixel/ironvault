import { connection } from 'next/server';
export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return children;
}
