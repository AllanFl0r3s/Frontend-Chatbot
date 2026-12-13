// Publicacion manual, con CI verde y recorridos publicos confirmados por el autor.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const repo = 'AllanFl0r3s/Frontend-Chatbot';
const token = 'LEARN-CAP-72EA885A';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const read = (file) => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const requireCondition = (condition, message) => {
  if (!condition) throw Error(message);
};

async function api(endpoint, body) {
  const response = await fetch(`https://api.github.com/repos/${repo}/${endpoint}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'semana-9-release',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(30000),
  });
  requireCondition(response.ok, `GitHub ${endpoint}: HTTP ${response.status}`);
  return response.json();
}

async function publicChecks() {
  const app = 'https://frontend-chatbot-alpha-six.vercel.app';
  const backend = 'https://chatbotbackendlocal-1.onrender.com';
  const checks = [];
  for (const [url, status] of [
    [app + '/login', 200],
    [app + '/privacidad', 200],
    [app + '/verificacion.txt', 200],
    [backend + '/health', 200],
    [backend + '/audit?month=2026-12', 401],
    [backend + '/users', 401],
    [backend + '/sales/history?month=2026-12', 401],
  ]) {
    const start = performance.now();
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    const body = await response.text();
    const milliseconds = Math.round(performance.now() - start);
    requireCondition(
      response.status === status && response.url.startsWith('https:'),
      `Revisar HTTPS y estado de ${url}.`,
    );
    const secureHeaders =
      Number(response.headers.get('x-content-type-options') === 'nosniff') +
      Number(response.headers.get('x-frame-options') === 'DENY') +
      Number(Boolean(response.headers.get('strict-transport-security'))) +
      Number(Boolean(response.headers.get('content-security-policy')));
    requireCondition(secureHeaders >= 2, `Faltan cabeceras en ${url}.`);
    if (url.endsWith('/login')) {
      requireCondition(
        milliseconds < 4000,
        `Login tardo ${milliseconds} ms; el curso exige menos de 4 segundos.`,
      );
      requireCondition(
        /<html[^>]*lang="es"/.test(body) &&
          /<title>[^<]+<\/title>/.test(body) &&
          /name="viewport"/.test(body) &&
          body.includes(token),
        'Revisar idioma, titulo, viewport y token del login.',
      );
    }
    if (url.endsWith('/verificacion.txt'))
      requireCondition(body.trim() === token, 'Token publico distinto al README.');
    checks.push({ url, status, milliseconds, secureHeaders });
  }
  return checks;
}

async function main() {
  requireCondition(
    process.env.GITHUB_ACTIONS === 'true' &&
      process.env.GITHUB_REF === 'refs/heads/main' &&
      process.env.GITHUB_REPOSITORY === repo,
    'Ejecutar desde Actions en main del repositorio principal.',
  );
  requireCondition(
    process.env.PRODUCTION_VERIFIED === 'true',
    'Primero completar los seis recorridos HTTPS y comprobar los tres roles.',
  );
  requireCondition(
    process.env.EXPORT_FORMAT_VERIFIED === 'true',
    'Comparar el export con el formato del modulo 3 antes de publicar.',
  );
  for (const key of [
    'PHONES_VERIFIED',
    'NOTIFICATION_VERIFIED',
    'AZURE_RESTORE_VERIFIED',
    'MONITOR_VERIFIED',
  ])
    requireCondition(process.env[key] === 'true', 'Falta comprobación real: ' + key);
  const sha = git('rev-parse', 'HEAD');
  const branch = await api('branches/main');
  requireCondition(
    branch.protected && branch.commit.sha === sha,
    'main debe estar protegida y coincidir con este commit.',
  );
  const total = Number(git('rev-list', '--count', 'HEAD'));
  const distinctDays = new Set(
    git('log', '--format=%cd', '--date=format-local:%Y-%m-%d').split('\n'),
  ).size;
  const recent = git(
    'log',
    '--since=10 days ago',
    '--no-merges',
    '--numstat',
    '--format=COMMIT %H',
    '--',
    '.',
    ':(exclude)docs/**',
    ':(exclude)*lock*',
    ':(exclude)*.md',
  );
  const codeCommits = recent.split('\n').filter((line) => line.startsWith('COMMIT ')).length;
  const codeLines = recent
    .split('\n')
    .filter((line) => /^\d+\s+\d+\s/.test(line))
    .reduce((total, line) => total + Number(line.split(/\s+/)[0]), 0);
  requireCondition(
    total >= 45 && distinctDays >= 15 && codeCommits >= 3 && codeLines >= 300,
    `Historial insuficiente: ${total} commits, ${distinctDays} dias, ${codeCommits} commits y ${codeLines} lineas de codigo recientes.`,
  );
  for (const file of [
    'docs/operacion.md',
    'docs/seguridad.md',
    'docs/bitacora/semana-9.md',
    'docs/entrega-semana-9.md',
    'docs/db-export.json',
    'docs/releases/semana-9.md',
  ])
    requireCondition(fs.existsSync(file), 'Falta ' + file);
  const exported = JSON.parse(read('docs/db-export.json'));
  requireCondition(
    exported.source.serverControlUncommitted === false,
    'Publicar primero el backend y regenerar el export con su control de acceso ya confirmado en Git.',
  );
  requireCondition(
    exported.source.backendWorktreeUncommitted === false,
    'Regenerar el export después de confirmar todo el backend y la migración 025 en Git.',
  );
  requireCondition(
    Array.isArray(exported.tablas) &&
      exported.tablas.length >= 20 &&
      exported.tablas.every((table) => table.columnas.some((column) => column.pk === true)) &&
      exported.tablas.filter((table) => table.filas > 0).length >= 3 &&
      exported.tablas.some((table) => table.indices.length > 0) &&
      exported.tablas.reduce((sum, table) => sum + table.relaciones.length, 0) >= 7 &&
      fs.existsSync(exported.verificacion_path),
    'Revisar tablas de negocio, PK, filas, indices, relaciones y control del export del curso.',
  );
  requireCondition(
    read('README.md').includes(token) && read('public/verificacion.txt').trim() === token,
    'Falta token en el repositorio.',
  );
  const backendRef = read('scripts/ci/backend-ref').trim();
  requireCondition(
    /^[a-f0-9]{40}$/.test(backendRef),
    'Falta referencia completa del backend publicado.',
  );
  requireCondition(
    exported.source.backendCommit === backendRef,
    'Regenerar el export desde el mismo commit de backend que figura en backend-ref.',
  );
  const backendResponse = await fetch(
    'https://api.github.com/repos/AllanFl0r3s/ChatbotBackendLocal/commits/' + backendRef,
    {
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        'User-Agent': 'semana-9-release',
      },
    },
  );
  requireCondition(backendResponse.ok, 'El commit del backend no esta accesible en GitHub.');
  const runs = await api(
    'actions/workflows/ci.yml/runs?branch=main&event=push&status=success&per_page=30',
  );
  const run = runs.workflow_runs.find(
    (item) => item.head_sha === sha && item.conclusion === 'success',
  );
  requireCondition(run, 'Espera CI aprobada para este commit exacto de main.');
  const jobs = await api(`actions/runs/${run.id}/jobs`);
  for (const name of ['Frontend: pruebas y build', 'E2E: cartera con SQL'])
    requireCondition(
      jobs.jobs.some((job) => job.name === name && job.conclusion === 'success'),
      'Falta check aprobado: ' + name,
    );
  const secretRuns = await api(
    'actions/workflows/secret-scan.yml/runs?branch=main&event=push&status=success&per_page=30',
  );
  requireCondition(
    secretRuns.workflow_runs.some((item) => item.head_sha === sha && item.conclusion === 'success'),
    'Espera la revision de secretos aprobada para este commit exacto.',
  );
  const prs = await api(`commits/${sha}/pulls`);
  const pr = prs.find((item) => item.base.ref === 'main' && item.merged_at);
  requireCondition(pr, 'El commit debe proceder de un PR mezclado en main.');
  const checks = await publicChecks();
  const app = 'https://frontend-chatbot-alpha-six.vercel.app';
  const manifestResponse = await fetch(app + '/manifest.webmanifest');
  const manifest = await manifestResponse.json();
  requireCondition(
    manifestResponse.ok &&
      manifest.display === 'standalone' &&
      manifest.icons.some((icon) => icon.sizes === '512x512'),
    'Falta manifest de producción.',
  );
  requireCondition(
    (await fetch(app + '/ngsw.json')).ok && (await fetch(app + '/offline.html')).ok,
    'Falta la PWA pública.',
  );
  const health = await fetch(app + '/health');
  requireCondition(
    health.ok && (await health.json()).status === 'ok',
    'La URL de salud del frontend debe responder JSON.',
  );
  for (const table of ['NotificacionesVenta', 'ErroresOperacion'])
    requireCondition(
      exported.tablas.some((t) => t.nombre === table),
      'Regenerar export: falta ' + table,
    );
  const monitorRuns = await api(
    'actions/workflows/operacion.yml/runs?branch=main&status=success&per_page=10',
  );
  requireCondition(
    monitorRuns.workflow_runs.some((r) => r.head_sha === sha),
    'Ejecutar el monitor para este commit antes del release.',
  );
  const body =
    read('docs/releases/semana-9.md') +
    `\n\n## Evidencia al publicar\n\n- Commit: ${sha}\n- Backend CI: ${backendRef}\n- PR: ${pr.html_url}\n- CI: ${run.html_url}\n- Historial: ${total} commits en ${distinctDays} dias; ${codeCommits} commits y ${codeLines} lineas recientes fuera de docs/lockfiles.\n- Tablas del negocio exportadas: ${exported.tablas.length}.\n- Comprobaciones HTTPS: ${JSON.stringify(checks)}\n- @${process.env.GITHUB_ACTOR} confirmo los seis recorridos publicos, los tres roles y la comparacion del export con el modulo 3.\n`;
  const release = await api('releases', {
    tag_name: 'semana-9',
    target_commitish: sha,
    name: 'Semana 9 · App lista para el mercado',
    body,
    draft: false,
    prerelease: false,
  });
  console.log('Release creado: ' + release.html_url);
}
if (require.main === module)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
module.exports = { publicChecks };
