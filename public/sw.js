// Angular conserva el shell, sus actualizaciones y los avisos de SwPush.
importScripts('./ngsw-worker.js');

(() => {
  'use strict';

  const CACHE_NAME = 'istmania-ayuda-v1';
  const HELP_PATH = '/offline.html';

  async function helpCache() {
    return caches.open(CACHE_NAME);
  }

  async function downloadHelp(cache) {
    const response = await fetch(HELP_PATH, {
      cache: 'reload',
      credentials: 'omit',
      redirect: 'error',
    });
    if (!response.ok || !response.headers.get('Content-Type')?.includes('text/html')) {
      throw new Error('No se pudo preparar la ayuda sin conexión.');
    }
    await cache.put(HELP_PATH, response.clone());
    return response;
  }

  self.addEventListener('install', (event) => {
    // Una falla al descargar la ayuda no debe impedir instalar el worker de Angular.
    event.waitUntil(helpCache().then(downloadHelp).catch(() => undefined));
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil(
      caches.keys().then((names) => Promise.all(
        names
          .filter((name) => name.startsWith('istmania-ayuda-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      )).catch(() => undefined),
    );
  });

  self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);
    // ngsw-bypass deja esta única página pública a cargo de este manejador.
    // Angular sigue atendiendo el resto; nunca se cachean API, POST ni respuestas privadas aquí.
    if (
      request.method !== 'GET' ||
      request.headers.has('Authorization') ||
      url.origin !== self.location.origin ||
      url.pathname !== HELP_PATH ||
      !url.searchParams.has('ngsw-bypass')
    ) return;

    // Cache First: la ayuda ya guardada abre aunque no haya red.
    event.respondWith(helpCache().then(async (cache) =>
      (await cache.match(HELP_PATH)) || downloadHelp(cache),
    ));
  });
})();
