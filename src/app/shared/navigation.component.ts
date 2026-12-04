import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, OnDestroy, PLATFORM_ID, ViewChild, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { navigationItems, navigationRole } from './navigation-items';

/** Menu lateral compartido; dialog mantiene el foco y bloquea la interaccion con el fondo. */
@Component({ selector: 'app-navigation', standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navigation.component.html', styleUrl: './navigation.component.scss' })
export class NavigationComponent implements OnDestroy {
  @ViewChild('drawer', { static: true }) private drawer!: ElementRef<HTMLDialogElement>;
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platform = inject(PLATFORM_ID);
  private previousOverflow?: string;
  readonly expanded = signal(false);
  readonly items = computed(() => navigationItems(this.auth.user()?.roleId));
  readonly role = computed(() => navigationRole(this.auth.user()?.roleId));
  readonly initials = computed(() => (this.auth.user()?.nombre || 'Usuario').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase());

  /** Solo el navegador abre el panel; al cerrar se restaura el desplazamiento anterior. */
  open() {
    if (!isPlatformBrowser(this.platform) || this.expanded()) return;
    this.drawer.nativeElement.showModal();
    this.previousOverflow = this.document.documentElement.style.overflow;
    this.document.documentElement.style.overflow = 'hidden';
    this.expanded.set(true);
  }

  /** Cierra el dialogo y devuelve el estado visual a la cabecera. */
  close() {
    if (this.drawer.nativeElement.open) this.drawer.nativeElement.close();
    this.closed();
  }

  /** Restaura el scroll una sola vez, tambien al salir de la pantalla. */
  closed() {
    this.expanded.set(false);
    if (this.previousOverflow !== undefined) {
      this.document.documentElement.style.overflow = this.previousOverflow;
      this.previousOverflow = undefined;
    }
  }

  /** Distingue el fondo exterior del espacio vacio dentro del panel. */
  backdrop(event: MouseEvent) {
    if (event.target !== this.drawer.nativeElement) return;
    const bounds = this.drawer.nativeElement.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) this.close();
  }

  /** Mantiene Tab y Shift+Tab entre las opciones visibles, incluso con botones deshabilitados. */
  trapFocus(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const controls = Array.from(this.drawer.nativeElement.querySelectorAll<HTMLElement>('a[href],button:not([disabled])'))
      .filter(control => control.getClientRects().length > 0);
    const first = controls[0], last = controls.at(-1);
    const target = event.shiftKey && this.document.activeElement === first ? last
      : !event.shiftKey && this.document.activeElement === last ? first : undefined;
    if (target) { event.preventDefault(); target.focus(); }
  }

  /** Conserva el panel y el mensaje si el servidor no confirma el cierre de sesion. */
  logout() {
    this.auth.logout().subscribe({
      next: () => { if (!this.auth.token) { this.close(); void this.router.navigateByUrl('/login'); } },
      error: () => { /* AuthService conserva la sesion y expone el error para reintentar. */ },
    });
  }

  /** Evita dejar la pagina bloqueada si se destruye la cabecera con el menu abierto. */
  ngOnDestroy() { this.closed(); }
}
