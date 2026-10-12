import { products } from '../src/lib/catalog';
async function run() {
  const failures: string[] = [];
  for (let start = 0; start < products.length; start += 4) {
    await Promise.all(products.slice(start, start + 4).map(async product => {
      try {
        const response = await fetch(`https://veltisnova.com/product/${product.slug}`, { signal: AbortSignal.timeout(20000) });
        const html = await response.text();
        if (!response.ok || html.includes('Product Not Found')) failures.push(product.id);
      } catch { failures.push(product.id); }
    }));
  }
  console.log(JSON.stringify({ tested: products.length, accessible: products.length - failures.length, failures }));
  if (failures.length) process.exitCode = 1;
}
void run();
