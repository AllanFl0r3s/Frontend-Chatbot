import { RenderMode, ServerRoute } from '@angular/ssr';

// Solo páginas públicas: ningún dato autenticado se genera durante el build.
export const serverRoutes: ServerRoute[] = [
  { path: 'login', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
