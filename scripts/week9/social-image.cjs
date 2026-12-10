// Imagen de publicación con la marca existente, renderizada desde HTML local.
const fs = require('node:fs'),
  path = require('node:path');
const { chromium } = require('playwright');
(async () => {
  const root = path.resolve(__dirname, '../..');
  const logo = fs.readFileSync(path.join(root, 'assets/LOGO-WEB-IST.webp')).toString('base64');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    await page.setContent(
      `<style>*{box-sizing:border-box}body{margin:0;background:#08496c;color:white;font-family:Arial,sans-serif;border-bottom:20px solid #ed1745;height:630px;padding:50px 64px}header{background:white;border-radius:22px;height:245px;display:flex;align-items:center;padding:35px 45px}img{width:800px;max-height:175px;object-fit:contain;object-position:left}h1{font-size:50px;margin:45px 0 24px}p{font-size:27px;line-height:1.5;margin:0}small{display:block;font-size:20px;margin-top:18px;color:#d2e4ef}</style><header><img src="data:image/webp;base64,${logo}" alt="Istmania"></header><h1>Tu ruta, en un solo lugar.</h1><p>Clientes · Ventas · Inventario · Reportes</p><small>Demostración académica · Datos ficticios</small>`,
    );
    await page.locator('img').evaluate((img) => img.decode());
    await page.screenshot({ path: path.join(root, 'public/og-istmania.png') });
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
