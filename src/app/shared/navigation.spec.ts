import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { navigationItems } from './navigation-items';
import { NavigationComponent } from './navigation.component';

describe('Menu lateral por perfil', () => {
  let menu: NavigationComponent, auth: any, document: any, dialog: any, router: any;
  beforeEach(() => {
    auth = { user: signal({ roleId: 2, nombre: 'Luna Flores' }), token: 'sesion-prueba', logout: jasmine.createSpy(), loggingOut: signal(false), logoutError: signal('') };
    document = { documentElement: { style: { overflow: 'auto' } } };
    dialog = { open: false, showModal() { this.open = true; }, close() { this.open = false; } };
    router = { navigateByUrl: jasmine.createSpy().and.resolveTo(true) };
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(),
      { provide: PLATFORM_ID, useValue: 'browser' }, { provide: AuthService, useValue: auth },
      { provide: DOCUMENT, useValue: document }, { provide: Router, useValue: router },
    ] });
    menu = TestBed.runInInjectionContext(() => new NavigationComponent());
    (menu as any).drawer = { nativeElement: dialog };
  });
  it('ofrece administracion solo al administrador', () => {
    expect(navigationItems(1).map(item => item.path)).toContain('/audit');
    expect(navigationItems(1).map(item => item.path)).toContain('/users');
    expect(navigationItems(2).map(item => item.path)).not.toContain('/audit');
    expect(navigationItems(2).map(item => item.path)).not.toContain('/users');
  });
  it('supervisor solo recibe chat y metricas; un rol desconocido no obtiene accesos', () => {
    expect(navigationItems(3).map(item => item.path)).toEqual(['/chat', '/metrics']);
    expect(navigationItems(99)).toEqual([]); expect(navigationItems()).toEqual([]);
  });
  it('actualiza las opciones si cambia el usuario de la sesion', () => {
    expect(menu.items().some(item => item.path === '/sales/new')).toBeTrue();
    auth.user.set({ roleId: 3, nombre: 'Ana Pérez' });
    expect(menu.items().some(item => item.path === '/sales/new')).toBeFalse();
    expect(menu.role()).toBe('Supervisor'); expect(menu.initials()).toBe('AP');
  });
  it('restaura el desplazamiento al cerrar o destruir el menu', () => {
    menu.open(); expect(menu.expanded()).toBeTrue(); expect(document.documentElement.style.overflow).toBe('hidden');
    menu.open(); menu.close(); expect(menu.expanded()).toBeFalse(); expect(document.documentElement.style.overflow).toBe('auto');
    menu.open(); menu.ngOnDestroy(); expect(document.documentElement.style.overflow).toBe('auto');
  });
  it('un cierre fallido conserva el panel y la sesion para reintentar', () => {
    menu.open(); auth.logout.and.returnValue(throwError(() => ({ status: 503 })));
    menu.logout(); expect(menu.expanded()).toBeTrue(); expect(auth.token).toBe('sesion-prueba');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
  it('espera la confirmacion del servidor antes de cerrar y redirigir', () => {
    const response = new Subject<void>(); auth.logout.and.returnValue(response);
    menu.open(); menu.logout(); expect(menu.expanded()).toBeTrue(); expect(router.navigateByUrl).not.toHaveBeenCalled();
    auth.token = null; response.next(); response.complete();
    expect(menu.expanded()).toBeFalse(); expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });
});
