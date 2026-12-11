const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('Vercel protege todas las rutas y conserva la navegacion Angular', () => {
  const config = JSON.parse(read('vercel.json'));
  const headers = Object.fromEntries(config.headers.find(row => row.source === '/(.*)').headers.map(h => [h.key, h.value]));
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.match(headers['Strict-Transport-Security'], /^max-age=\d+$/);
  assert.equal(config.rewrites.find(row => row.source === '/login').destination, '/login/index.html');
  assert.equal(config.rewrites.at(-1).destination, '/index.csr.html');
  assert.ok(!config.rewrites.some(row=>row.source==='/(.*)'));
  for (const source of ['/chat', '/users', '/users/:id/edit', '/metrics', '/sales/new', '/sales/receipts', '/clients/new', '/audit', '/visits']) {
    const redirect = config.redirects.find(row => row.source === source);
    assert.equal(redirect?.destination, `/login?returnTo=${source}`);
    assert.equal(redirect?.permanent, false);
  }
});
test('el identificador publico coincide con README, meta y archivo estatico', () => {
  const token = read('README.md').trimStart().match(/^LEARN-CAP-[A-Z0-9]+/)[0];
  assert.equal(read('public/verificacion.txt').trim(), token);
  assert.ok(read('src/index.html').includes(`content="${token}"`));
  assert.match(read('src/index.html'), /<html lang="es">/);
});
