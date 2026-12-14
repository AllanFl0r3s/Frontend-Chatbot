const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

test(
  'PWA real: instala shell, abre sin red y no guarda respuestas privadas',
  { timeout: 90000 },
  async (t) => {
    const root = path.resolve(__dirname, '../dist/cloud/browser');
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.start_url, '/login');
    assert.deepEqual(
      manifest.icons.map((i) => i.sizes),
      ['192x192', '512x512'],
    );
    const sw = JSON.parse(fs.readFileSync(path.join(root, 'ngsw.json'), 'utf8'));
    assert.deepEqual(sw.dataGroups, []);
    assert.ok(!Object.keys(sw.hashTable).some((k) => k.includes('/api/')));
    let privateRequests = 0,
      helpRequests = 0,
      connected = true;
    const server = http.createServer((req, res) => {
      if (!connected) {
        req.socket.destroy();
        return;
      }
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/offline.html') helpRequests++;
      if (url.pathname === '/api/private-test') {
        privateRequests++;
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end('{"private":"not-for-cache"}');
        return;
      }
      let file = path.join(
        root,
        url.pathname === '/login' || url.pathname === '/' ? 'login/index.html' : url.pathname,
      );
      if (!file.startsWith(root + path.sep)) {
        res.writeHead(404).end();
        return;
      }
      if (!fs.existsSync(file) || !fs.statSync(file).isFile())
        file = path.join(root, 'index.csr.html');
      const type = {
        '.js': 'text/javascript',
        '.json': 'application/json',
        '.webmanifest': 'application/manifest+json',
        '.html': 'text/html',
        '.css': 'text/css',
        '.png': 'image/png',
        '.webp': 'image/webp',
      }[path.extname(file)];
      res.writeHead(200, {
        'Content-Type': type || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(fs.readFileSync(file));
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    t.after(() => new Promise((r) => server.close(r)));
    const base = `http://127.0.0.1:${server.address().port}`;
    const browser = await chromium.launch({ headless: true });
    t.after(() => browser.close());
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base + '/login');
    await page.getByRole('heading', { name: 'Iniciar sesión' }).waitFor();
    const install = page.getByRole('button', { name: 'Instalar Istmania', exact: true });
    await install.click();
    await page.getByText('Agregá Istmania a tu pantalla de inicio', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Cerrar instrucciones' }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const box = await install.boundingBox();
      assert.ok(box && Math.abs(box.x + box.width / 2 - width / 2) < 2);
      assert.ok(box.height >= 44);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (width === 390 || width === 1440)
        await page.screenshot({ path: `test-results/instalar-${width}.png`, fullPage: true });
    }
    // Contrato simulado del navegador: cancelar no debe declarar la app instalada.
    await page.evaluate(() => {
      window.__installPrompts = 0;
      const event = new Event('beforeinstallprompt', { cancelable: true });
      Object.assign(event, {
        prompt: async () => {
          window.__installPrompts++;
        },
        userChoice: Promise.resolve({ outcome: 'dismissed' }),
      });
      window.dispatchEvent(event);
    });
    await install.click();
    assert.equal(await page.evaluate(() => window.__installPrompts), 1);
    assert.equal(await install.isVisible(), true);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => navigator.serviceWorker.register('/sw.js'));
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller)
        await new Promise((r) =>
          navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }),
        );
    });
    assert.equal(await page.evaluate(() => new URL(navigator.serviceWorker.controller.scriptURL).pathname), '/sw.js');
    // El wrapper debe seguir respondiendo al protocolo de SwUpdate/SwPush de Angular.
    const updateReply = await page.evaluate(() => new Promise((resolve) => {
      const nonce = 901;
      navigator.serviceWorker.addEventListener('message', function receive(event) {
        if (event.data?.type === 'OPERATION_COMPLETED' && event.data.nonce === nonce) {
          navigator.serviceWorker.removeEventListener('message', receive);
          resolve(event.data);
        }
      });
      navigator.serviceWorker.controller.postMessage({ action: 'CHECK_FOR_UPDATES', nonce });
    }));
    assert.equal(updateReply.error, undefined);
    await page.evaluate(() => fetch('/api/private-test').then((r) => r.json()));
    assert.equal(privateRequests, 1);
    const cached = await page.evaluate(async () => {
      const all = [];
      for (const key of await caches.keys())
        for (const req of await (await caches.open(key)).keys()) all.push(req.url);
      return all;
    });
    assert.ok(cached.some((u) => u.endsWith(sw.index)));
    assert.ok(!cached.some((u) => u.includes('/api/private-test')));
    const helpEntries = await page.evaluate(async () =>
      (await (await caches.open('istmania-ayuda-v1')).keys()).map((request) => new URL(request.url).pathname),
    );
    assert.deepEqual(helpEntries, ['/offline.html']);
    const beforeHelp = helpRequests;
    const help = await page.evaluate(() => fetch('/offline.html?ngsw-bypass=true').then((response) => response.text()));
    assert.match(help, /Estás sin conexión/);
    assert.equal(helpRequests, beforeHelp, 'Cache First no debe consultar la red si ya tiene la ayuda');
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    connected = false;
    await context.setOffline(true);
    await page.reload();
    try {
      await page.getByRole('heading', { name: 'Iniciar sesión' }).waitFor({ timeout: 10000 });
    } catch (error) {
      console.error({ errors, body: await page.locator('body').innerText() });
      await page.screenshot({ path: 'test-results/pwa-failure.png' });
      throw error;
    }
    await page.getByText('Sin conexión. Necesitas internet', { exact: false }).waitFor();
    await page.getByRole('link', { name: 'Qué puedo hacer', exact: true }).click();
    await page.getByRole('heading', { name: 'Estás sin conexión', exact: true }).waitFor();
    assert.equal(helpRequests, beforeHelp);
    const privateFailed = await page.evaluate(() =>
      fetch('/api/private-test').then(
        (r) => !r.ok,
        () => true,
      ),
    );
    assert.equal(privateFailed, true);
    await page.screenshot({ path: 'test-results/pwa-offline-movil.png', fullPage: true });
    connected = true;
    await context.setOffline(false);
    await page.goto(base + '/login');
    await page.getByRole('heading', { name: 'Iniciar sesión' }).waitFor();
  },
);
