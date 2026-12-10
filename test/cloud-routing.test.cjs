const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

// Sirve el build real con las reglas de Vercel. No usa cuentas ni API públicas.
test('build público: login visible, enlaces privados y sesión conservada', async t => {
  const root = path.resolve(__dirname, '../dist/cloud/browser');
  const config = require('../vercel.json');
  const login = fs.readFileSync(path.join(root, 'login/index.html'), 'utf8');
  assert.match(login, /<form\b/);
  assert.match(login, /type="password"/);
  assert.match(login, /autocomplete="username"/);
  assert.match(login, /LEARN-CAP-72EA885A/);
  for (const dir of ['chat', 'metrics', 'users', 'sales', 'audit']) {
    assert.equal(fs.existsSync(path.join(root, dir, 'index.html')), false);
  }
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const redirect = config.redirects.find(row => row.source === url.pathname);
    if (redirect) {
      const dest = new URL(redirect.destination, url);
      for (const [key, value] of url.searchParams) {
        if (key !== 'returnTo') dest.searchParams.append(key, value);
      }
      res.writeHead(307, { Location: dest.pathname + dest.search }); res.end(); return;
    }
    const rewrite = config.rewrites.find(row => row.source === url.pathname);
    let name = path.join(root, rewrite?.destination ?? url.pathname);
    if (!name.startsWith(root + path.sep)) { res.writeHead(404); res.end(); return; }
    if (!fs.existsSync(name) || !fs.statSync(name).isFile()) {
      res.writeHead(404, {'Content-Type':'text/html'});res.end(fs.readFileSync(path.join(root,'404.html')));return;
    }
    const type = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.webp': 'image/webp' }[path.extname(name)];
    res.writeHead(200, { 'Content-Type': type ?? 'application/octet-stream' });
    res.end(fs.readFileSync(name));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const missing=await fetch(base+'/esta-pagina-no-existe');assert.equal(missing.status,404);assert.match(await missing.text(),/No encontramos esta página/);
  for (const route of ['/chat', '/metrics', '/sales/receipts', '/users', '/audit']) {
    const response = await fetch(base + route, { redirect: 'manual' });
    assert.equal(response.status, 307);
    assert.match(response.headers.get('location'), /^\/login\?returnTo=/);
  }
  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  const context = await browser.newContext({ serviceWorkers: 'block' });
  // Bloquea toda conexión fuera del servidor local, salvo la API simulada.
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === base) return route.continue();
    if (url.hostname === 'chatbotbackendlocal-1.onrender.com') {
      const body = url.pathname === '/auth/login'
        ? { accessToken: 'token-sintetico-solo-prueba', user: { id: 2, roleId: 2, nombre: 'Vendedor de prueba' } }
        : url.pathname === '/chat/message' ? { reply: 'Menú de prueba' } : {};
      return route.fulfill({ json: body });
    }
    return route.abort();
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + '/chat');
  await page.getByRole('heading', { name: 'Iniciar sesión' }).waitFor();
  assert.equal(new URL(page.url()).pathname, '/login');
  assert.equal(new URL(page.url()).searchParams.get('returnTo'), '/chat');
  await page.goto(base + '/chat?month=2026-12&sale=623');
  await page.getByRole('textbox', { name: 'Usuario o correo' }).fill('vendedor.sintetico');
  await page.getByLabel('Contraseña', { exact: true }).fill('SoloPrueba-NoReal-2026');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page.waitForURL(base + '/chat?month=2026-12&sale=623');
  await page.getByText('Menú de prueba', { exact: true }).waitFor();
  await page.evaluate(() => {
    localStorage.setItem('manda_token', 'token-sintetico-solo-prueba');
    localStorage.setItem('manda_user', JSON.stringify({ id: 2, roleId: 2, nombre: 'Vendedor de prueba' }));
  });
  await page.goto(base + '/chat');
  await page.waitForURL(base + '/chat');
  await page.getByText('Menú de prueba', { exact: true }).waitFor();
  await page.reload();
  await page.waitForURL(base + '/chat');
  await page.getByText('Menú de prueba', { exact: true }).waitFor();
  // Un destino externo o codificado no se convierte en navegación autenticada.
  await page.goto(base + '/login?returnTo=https://example.com');
  await page.getByRole('heading', { name: 'Iniciar sesión' }).waitFor();
  assert.equal(new URL(page.url()).pathname, '/login');
  assert.deepEqual(errors, []);
});
