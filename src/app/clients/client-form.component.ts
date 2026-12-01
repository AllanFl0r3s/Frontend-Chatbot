import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ClientRoute, ClientsService, CreatedClient } from './clients.service';
import { PlatformHeaderComponent } from '../shared/platform-header.component';

@Component({standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink, PlatformHeaderComponent],
  templateUrl: './client-form.component.html', styleUrl: './client-form.component.scss'})
export class ClientFormComponent implements OnInit {
  private readonly api = inject(ClientsService);
  private readonly destroyRef = inject(DestroyRef);
  private pending?: { nombre: string; zona: string; requestId: string };
  readonly route = signal<ClientRoute | null>(null);
  readonly saved = signal<CreatedClient | null>(null);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150), Validators.pattern(/^[^\x00-\x1f\x7f]+$/)]],
    zona: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80), Validators.pattern(/^[^\x00-\x1f\x7f]+$/)]],
  });

  ngOnInit() { this.loadRoute(); }

  /** Bloquea el formulario hasta confirmar que la cuenta tiene una ruta asignada. */
  loadRoute() {
    if (this.loading()) return;
    this.error.set('');
    this.route.set(null);
    this.loading.set(true);
    this.api.context().pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false))).subscribe({
      next: route => this.route.set(route),
      error: response => this.error.set(response.status === 403
        ? 'Tu cuenta no tiene una ruta disponible. Solicita la asignación al administrador.'
        : 'No fue posible cargar tu ruta. Intenta de nuevo.'),
    });
  }

  /** Conserva la solicitud al reintentar un fallo de red para no crear dos clientes. */
  submit() {
    if (this.submitting() || !this.route() || this.saved()) return;
    for (const control of Object.values(this.form.controls)) control.setValue(control.value.trim());
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { nombre, zona } = this.form.getRawValue();
    if (!this.pending || this.pending.nombre !== nombre || this.pending.zona !== zona)
      this.pending = { nombre, zona, requestId: crypto.randomUUID() };
    this.error.set('');
    this.submitting.set(true);
    this.api.create(this.pending).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.submitting.set(false))).subscribe({
      next: client => { this.saved.set(client); this.pending = undefined; },
      error: response => {
        if (response.status === 403) this.route.set(null);
        this.error.set(response.status === 403 ? 'Ya no tienes acceso a esta ruta. Solicita la asignación al administrador.'
          : response.status === 409 ? 'Ya existe un cliente con ese nombre y zona, o cambió la ruta de esta solicitud. Revisa los datos.'
          : response.status === 400 ? 'Revisa el nombre y la zona antes de guardar.'
          : 'No se pudo confirmar el guardado. Reintenta con los mismos datos para evitar duplicados.');
      },
    });
  }

  /** Limpia únicamente después de mostrar el código confirmado por la base de datos. */
  createAnother() { this.saved.set(null); this.form.reset(); this.loadRoute(); }
}
