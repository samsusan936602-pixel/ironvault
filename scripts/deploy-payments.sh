#!/usr/bin/env bash
set -euo pipefail
umask 077
stamp=$(date +%Y%m%d-%H%M%S)
stage=/var/www/ironvault-payments-$stamp
backup=/var/www/ironvault-before-payments-$stamp
install -d -m 0755 "$stage"
tar -xzf /tmp/veltisnova-payments-release.tgz -C "$stage"
cp -a /var/www/ironvault/public "$stage/public"
install -d -o ironvault -g ironvault -m 0700 /var/lib/ironvault-payments
cd "$stage"
npm ci --no-fund
set -a
. /etc/ironvault/payments.env
set +a
NODE_OPTIONS=--max-old-space-size=1400 npm run build
chown -R ironvault:ironvault "$stage"
install -d -m 0700 /root/payment-deploy-backups/$stamp
cp -a /etc/systemd/system/ironvault.service /root/payment-deploy-backups/$stamp/ironvault.service
tar -C /etc -czf /root/payment-deploy-backups/$stamp/nginx.tgz nginx
if [ -f /var/lib/ironvault-payments/orders.sqlite ]; then
  sqlite3 -readonly /var/lib/ironvault-payments/orders.sqlite ".backup '/root/payment-deploy-backups/$stamp/orders.sqlite'"
fi
systemctl stop ironvault
mv /var/www/ironvault "$backup"
mv "$stage" /var/www/ironvault
sed -i 's@/etc/ironvault/stripe.env@/etc/ironvault/payments.env@' /etc/systemd/system/ironvault.service
if ! grep -q '^UMask=' /etc/systemd/system/ironvault.service; then
  sed -i '/^\[Service\]/a UMask=0077' /etc/systemd/system/ironvault.service
fi
systemctl daemon-reload
systemctl start ironvault
healthy=false
for attempt in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then healthy=true; break; fi
  sleep 1
done
if [ "$healthy" != true ]; then
  systemctl stop ironvault
  mv /var/www/ironvault "$stage"
  mv "$backup" /var/www/ironvault
  cp /root/payment-deploy-backups/$stamp/ironvault.service /etc/systemd/system/ironvault.service
  systemctl daemon-reload
  systemctl start ironvault
  echo 'New release failed health check; previous release restored.'
  exit 1
fi
echo "release_backup=$backup"
echo "config_backup=/root/payment-deploy-backups/$stamp"
systemctl is-active ironvault
