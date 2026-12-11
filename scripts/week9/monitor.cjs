// Monitor externo sin cuentas de vendedores ni datos de clientes.
const fs = require('node:fs');
async function probe(url, json = false) {
  const started = Date.now();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(65000), redirect: 'follow' });
    const data = json ? await response.json() : await response.text();
    return {
      ok: response.ok && (json ? data.status === 'ok' : data.includes('type="password"')),
      status: response.status,
      milliseconds: Date.now() - started,
    };
  } catch {
    return { ok: false, status: 0, milliseconds: Date.now() - started };
  }
}
(async () => {
  const login = await probe('https://frontend-chatbot-alpha-six.vercel.app/login');
  const health = await probe('https://chatbotbackendlocal-1.onrender.com/health', true);
  let groups = [],
    monitorConfigured = !!process.env.MONITOR_KEY,
    monitorOk = !monitorConfigured;
  if (monitorConfigured) {
    try {
      const r = await fetch('https://chatbotbackendlocal-1.onrender.com/operations/monitor', {
        headers: { 'x-monitor-key': process.env.MONITOR_KEY },
        signal: AbortSignal.timeout(65000),
      });
      if (r.ok) {
        const data = await r.json();
        groups = data.groups.map((g) => ({ source: g.source, route: g.route, count: g.count }));
        monitorOk = true;
      }
    } catch {}
  }
  const ok = login.ok && health.ok && monitorOk && groups.length === 0;
  const result = {
    dateUTC: new Date().toISOString(),
    ok,
    login,
    health,
    monitorConfigured,
    monitorOk,
    groups,
  };
  fs.mkdirSync('test-results', { recursive: true });
  fs.writeFileSync('test-results/monitor.json', JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
  if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY) {
    const endpoint = `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/issues`;
    const headers = {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
      Accept: 'application/vnd.github+json',
    };
    const response = await fetch(endpoint + '?state=open&per_page=100', { headers });
    if (!response.ok) throw Error('No fue posible consultar las alertas');
    const issue = (await response.json()).find(
      (i) => i.title === '[Operación] Revisar disponibilidad o errores',
    );
    if (!ok && !issue) {
      const created = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: '[Operación] Revisar disponibilidad o errores',
          body: 'El monitor externo detectó un fallo. Revisar el artefacto monitor.json de GitHub Actions y los logs de Render. No se incluyen datos de clientes ni credenciales.',
        }),
      });
      if (!created.ok) throw Error('No fue posible abrir la alerta');
    }
    if (ok && issue) {
      const closed = await fetch(endpoint + '/' + issue.number, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ state: 'closed', state_reason: 'completed' }),
      });
      if (!closed.ok) throw Error('No fue posible cerrar la alerta');
    }
  }
  if (!ok) process.exitCode = 1;
})().catch(() => {
  console.error('El monitor no pudo completar la comprobación.');
  process.exitCode = 1;
});
