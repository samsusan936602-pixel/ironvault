#!/usr/bin/env bash
set -euo pipefail
umask 077
stage=/var/www/ironvault-payments-20260910-221117
backup=/var/www/ironvault-before-payments-20260910-221117
config=/root/payment-deploy-backups/20260910-221117
test -f "$stage/.next/BUILD_ID"
test ! -e "$backup"
sqlite3 -readonly /var/lib/ironvault-payments/orders.sqlite ".backup '$config/orders.sqlite'"
test "$(sqlite3 -readonly "$config/orders.sqlite" 'PRAGMA quick_check;')" = ok
systemctl stop ironvault
mv /var/www/ironvault "$backup"
mv "$stage" /var/www/ironvault
systemctl start ironvault
healthy=false
for attempt in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then healthy=true;break;fi
  sleep 1
done
if [ "$healthy" != true ]; then
  systemctl stop ironvault
  mv /var/www/ironvault "$stage"
  mv "$backup" /var/www/ironvault
  systemctl start ironvault
  echo 'Prior release restored.'
  exit 1
fi
echo "release_backup=$backup"
echo "database_backup=$config/orders.sqlite"
systemctl is-active ironvault nginx ironvault-payment-reconcile.timer
