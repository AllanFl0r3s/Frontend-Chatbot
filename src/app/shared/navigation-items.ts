export interface NavigationItem { path: string; label: string; icon: string; }

const chat: NavigationItem = { path: '/chat', label: 'Volver al chat', icon: 'M4 4h16v12H8l-4 4V4Z' };
const metrics: NavigationItem = { path: '/metrics', label: 'Métricas', icon: 'M5 20V10m7 10V4m7 16v-7M3 20h18' };
const commercial: NavigationItem[] = [
  { path: '/sales/new', label: 'Registrar venta', icon: 'M4 7h16v13H4V7Zm4 0V4h8v3m-4 4v6m-3-3h6' },
  { path: '/sales/receipts', label: 'Mis ventas', icon: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6' },
  { path: '/clients/new', label: 'Crear cliente', icon: 'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 9v-2a6 6 0 0 1 12 0v2m4-11v8m-4-4h8' },
];
const administration: NavigationItem[] = [
  { path: '/dashboard', label: 'Panel de administración', icon: 'M3 20h18M6 16v-5m6 5V4m6 12V8' },
  { path: '/users', label: 'Usuarios', icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9v-2a7 7 0 0 1 14 0v2m0-16a4 4 0 0 1 0 7m3 4a5 5 0 0 1 3 5' },
  { path: '/audit', label: 'Auditoría', icon: 'M9 5H5v16h14V5h-4M9 3h6v4H9V3Zm0 9h6m-6 4h6' },
];

/** El menu refleja el rol; la API conserva la autoridad sobre los permisos. */
export function navigationItems(roleId?: number): NavigationItem[] {
  if (![1, 2, 3].includes(roleId ?? 0)) return [];
  return [chat, ...(roleId === 3 ? [] : commercial), metrics, ...(roleId === 1 ? administration : [])];
}

/** Traduce el ID del rol a su etiqueta visible, sin modificar permisos. */
export function navigationRole(roleId?: number): string {
  return ({ 1: 'Administrador', 2: 'Vendedor', 3: 'Supervisor' } as Record<number, string>)[roleId ?? 0] ?? 'Usuario';
}
