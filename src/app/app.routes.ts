import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';
import { commercialWriterGuard } from './core/commercial-writer.guard';

export const routes: Routes = [
  // Redirección inicial
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  // Ruta Pública
  {
    path: 'privacidad', title: 'Privacidad | Istmania',
    loadComponent: () => import('./privacy/privacy.component').then(m => m.PrivacyComponent),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login.component').then((m) => m.LoginComponent),
  },

  // Registro público: el backend fija el rol y valida todos los datos.
  {
    path: 'register',
    title: 'Crear cuenta | Chatbot',
    loadComponent: () => import('./auth/register.component').then(m => m.RegisterComponent),
  },
  { path: 'forgot-password', title: 'Recuperar contraseña | Chatbot',
    loadComponent: () => import('./auth/password-recovery.component').then(m => m.PasswordRecoveryComponent) },
  { path: 'reset-password', title: 'Nueva contraseña | Chatbot', data: { reset: true },
    loadComponent: () => import('./auth/password-recovery.component').then(m => m.PasswordRecoveryComponent) },
  // Usuarios autenticados
  {
    path: 'chat',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./chat/chat.component').then((m) => m.ChatComponent),
  },

  // Consulta estructurada: usa el mismo JWT que el chat; el backend valida el acceso a rutas.
  { path: 'dashboard', canActivate: [adminGuard], title: 'Panel de administración | Istmania',
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent) },
  {
    path: 'sales/receipts', canActivate: [authGuard, commercialWriterGuard], title: 'Ventas y comprobantes | Istmania',
    loadComponent: () => import('./sales/sales-receipts.component').then(m => m.SalesReceiptsComponent),
  },
  {
    path: 'audit', canActivate: [adminGuard], title: 'Auditoría comercial | Istmania',
    loadComponent: () => import('./audit/audit.component').then(m => m.AuditComponent),
  },
  {
    path: 'sales/new', canActivate: [authGuard, commercialWriterGuard], title: 'Registrar venta | Istmania',
    loadComponent: () => import('./sales/sale-form.component').then(m => m.SaleFormComponent),
  },
  {
    path: 'clients/new', canActivate: [authGuard, commercialWriterGuard], title: 'Crear cliente | Istmania',
    loadComponent: () => import('./clients/client-form.component').then(m => m.ClientFormComponent),
  },
  {
    path: 'metrics', canActivate: [authGuard], title: 'Métricas de compras | Istmania',
    loadComponent: () => import('./metrics/metrics.component').then(m => m.MetricsComponent),
  },
  {
    path: 'visits',
    canActivate: [authGuard],
    title: 'Consulta de visitas | Chatbot',
    loadComponent: () => import('./visits/visits.component').then((m) => m.VisitsComponent),
  },

  // Administración de usuarios
  {
    path: 'users',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./users/users-layout.component').then(
        (m) => m.UsersLayoutComponent,
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./users/users-list.component').then(
            (m) => m.UsersListComponent,
          ),
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./users/user-form.component').then(
            (m) => m.UserFormComponent,
          ),
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./users/user-form.component').then(
            (m) => m.UserFormComponent,
          ),
      },
    ],
  },

  // RUTA ROLES

  // Siempre al final: solo captura direcciones que no coinciden con las rutas anteriores.
  {
    path: '**',
    title: 'Página no encontrada | Chatbot',
    loadComponent: () =>
      import('./not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
