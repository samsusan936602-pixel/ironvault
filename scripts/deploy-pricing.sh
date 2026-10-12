#!/usr/bin/env bash
set -euo pipefail
umask 077
stamp=$(date +%Y%m%d-%H%M%S)
app=/var/www/ironvault
stage=/var/www/ironvault-pricing-$stamp
backup=/var/www/ironvault-before-pricing-$stamp
test -f /etc/ironvault/payments.env
test ! -e "$stage"
test ! -e "$backup"
install -d -m 0755 "$stage"
# Start with the deployed source, preserving unrelated live changes.
tar -C "$app" --exclude='./node_modules' --exclude='./.next' -cf - . | tar -C "$stage" -xf -
tar -xzf /tmp/veltisnova-pricing-overlay.tgz -C "$stage"
cd "$stage"
npm ci --no-fund
node --import tsx --test src/lib/pricing.test.ts src/lib/checkout.test.ts
set -a
. /etc/ironvault/payments.env
set +a
NODE_OPTIONS=--max-old-space-size=1400 npm run build
chown -R ironvault:ironvault "$stage"
systemctl stop ironvault
mv "$app" "$backup"
mv "$stage" "$app"
systemctl start ironvault
healthy=false
for attempt in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then healthy=true;break;fi
  sleep 1
done
if [ "$healthy" != true ]; then
  systemctl stop ironvault
  mv "$app" "$stage"
  mv "$backup" "$app"
  systemctl start ironvault
  echo 'Price release failed health check; prior release restored.'
  exit 1
fi
echo "price_release_backup=$backup"
systemctl is-active ironvault nginx
node --import tsx -e 'const {productPriceOverrides}=require("./src/config/pricing.ts");const {products}=require("./src/lib/catalog.ts");console.log(JSON.stringify(products.filter(p=>productPriceOverrides[p.id]).map(p=>({id:p.id,price:p.price}))))'
