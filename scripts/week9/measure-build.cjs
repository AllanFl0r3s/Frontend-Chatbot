// Misma medición local antes/después. No equivale a un teléfono físico.
const fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http');
const { chromium } = require('playwright');
(async () => {
  const root = path.resolve(__dirname, '../../dist/cloud/browser');
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = path.join(
      root,
      pathname === '/' || pathname === '/login' ? 'login/index.html' : pathname,
    );
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type':
        {
          '.html': 'text/html',
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.webp': 'image/webp',
          '.png': 'image/png',
        }[path.extname(file)] || 'application/octet-stream',
    });
    res.end(fs.readFileSync(file));
  });
  let browser;
  try {
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    });
    await context.route('**/*', (route) =>
      new URL(route.request().url()).origin === base ? route.continue() : route.abort(),
    );
    const page = await context.newPage();
    await page.goto(base + '/login', { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Iniciar sesión' }).waitFor();
    const values = await page.evaluate(() => ({
      navigationMs: Math.round(performance.getEntriesByType('navigation')[0].duration),
      transferBytes: performance
        .getEntriesByType('resource')
        .reduce((n, r) => n + r.transferSize, 0),
      resources: performance.getEntriesByType('resource').length,
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
    }));
    const result = {
      dateUTC: new Date().toISOString(),
      environment:
        'Build cloud local, Chromium móvil emulado 390x844, sin caché; no teléfono físico ni producción',
      ...values,
    };
    fs.writeFileSync(
      path.resolve(__dirname, '../../docs/evidencias/semana-9/rendimiento-despues.json'),
      JSON.stringify(result, null, 2) + '\n',
    );
    console.log(result);
  } finally {
    await browser?.close();
    await new Promise((r) => server.close(r));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
