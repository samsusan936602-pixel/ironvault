"""Remove only explicitly identified, never-submitted browser verification orders."""
import sqlite3, json
connection = sqlite3.connect('/var/lib/ironvault-payments/orders.sqlite')
removed = 0
for reference, email in (('VN6ae114d301627f8b', 'checkout-test@example.invalid'), ('VN721ae141ea6cdee8', 'checkout-test@example.invalid'), ('VNf7f736820d936fc6', 'review-test@example.invalid'), ('VNfc46404ab9405507', 'review-test@example.invalid')):
    row = connection.execute('SELECT state,data FROM orders WHERE id=?', (reference,)).fetchone()
    if row:
        data = json.loads(row[1])
        if row[0] == 'created' and not data.get('transactionId') and data.get('email') == email:
            connection.execute("DELETE FROM orders WHERE id=? AND state='created'", (reference,))
            removed += 1
connection.commit()
connection.close()
print(json.dumps({'unpaidVerificationOrdersRemoved': removed}))
