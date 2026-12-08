import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ClientRoute, ClientsService, CreatedClient, NewClient } from './clients.service';
import { ClientLocation, clientMapUrl, validClientPoint } from '../core/client-location';
import { PlatformHeaderComponent } from '../shared/platform-header.component';

@Component({standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink, PlatformHeaderComponent],
  templateUrl: './client-form.component.html', styleUrl: './client-form.component.scss'})
export class ClientFormComponent implements OnInit {
  private readonly api = inject(ClientsService);
  private readonly destroyRef = inject(DestroyRef);
  private pending?: NewClient;
  private locationRequest = 0;
  private readonly fb = inject(FormBuilder);
  readonly mapUrl = clientMapUrl;
  readonly locating = signal(false);
  readonly locationError = signal('');
  readonly accuracy = signal<number | undefined>(undefined);
  readonly locationForm = this.fb.nonNullable.group({ latitude: [''], longitude: [''] });
  readonly route = signal<ClientRoute | null>(null);
  readonly saved = signal<CreatedClient | null>(null);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150), Validators.pattern(/^[^\x00-\x1f\x7f]+$/)]],
    zona: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80), Validators.pattern(/^[^\x00-\x1f\x7f]+$/)]],
  });

  ngOnInit() { this.loadRoute(); }

  /** Una sola lectura iniciada por el usuario, sin seguimiento en segundo plano. */
  captureLocation() {
    if (this.submitting() || this.locating() || this.saved()) return;
    this.locationError.set('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.locationError.set('Este navegador no permite tomar la ubicación. Puedes ingresar las coordenadas o guardar sin ubicación.'); return;
    }
    const request = ++this.locationRequest;
    this.locating.set(true);
    const current = () => request === this.locationRequest && !this.destroyRef.destroyed;
    navigator.geolocation.getCurrentPosition(position => {
      if (!current()) return;
      this.locating.set(false);
      const { latitude, longitude, accuracy } = position.coords;
      if (!validClientPoint(latitude, longitude) || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 10000000) {
        this.locationError.set('No se recibió una ubicación válida. Intenta de nuevo.'); return;
      }
      this.locationForm.setValue({ latitude: latitude.toFixed(6), longitude: longitude.toFixed(6) });
      this.accuracy.set(Number(accuracy.toFixed(2)));
    }, error => {
      if (!current()) return;
      this.locating.set(false);
      this.locationError.set(error.code === 1 ? 'No diste permiso para la ubicación. Puedes habilitarlo en el navegador o guardar sin ubicación.'
        : error.code === 3 ? 'La ubicación tardó demasiado. Intenta de nuevo o ingresa las coordenadas.'
        : 'No fue posible obtener la ubicación. Revisa la señal o ingresa las coordenadas.');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }

  location(): ClientLocation | null {
    const { latitude, longitude } = this.locationForm.getRawValue();
    if (!latitude.trim() || !longitude.trim()) return null;
    if (![latitude, longitude].every(value => /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()))) return null;
    const lat = Number(latitude), lon = Number(longitude);
    return validClientPoint(lat, lon) ? { latitude: Number(lat.toFixed(6)), longitude: Number(lon.toFixed(6)),
      ...(this.accuracy() !== undefined ? { accuracy: this.accuracy() } : {}) } : null;
  }

  adjustLocation() { this.accuracy.set(undefined); this.locationError.set(''); }
  clearLocation() {
    if (this.submitting()) return;
    ++this.locationRequest; this.locating.set(false); this.locationForm.reset();
    this.accuracy.set(undefined); this.locationError.set('');
  }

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
    if (this.submitting() || this.locating() || !this.route() || this.saved()) return;
    for (const control of Object.values(this.form.controls)) control.setValue(control.value.trim());
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { nombre, zona } = this.form.getRawValue();
    const location = this.location();
    if (Object.values(this.locationForm.getRawValue()).some(value => value.trim()) && !location) {
      this.locationError.set('Completa una latitud entre -90 y 90 y una longitud entre -180 y 180, o quita la ubicación.'); return;
    }
    if (!this.pending || this.pending.nombre !== nombre || this.pending.zona !== zona ||
      JSON.stringify(this.pending.location ?? null) !== JSON.stringify(location))
      this.pending = { nombre, zona, requestId: crypto.randomUUID(), ...(location ? { location } : {}) };
    this.error.set('');
    this.submitting.set(true);
    this.api.create(this.pending).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.submitting.set(false))).subscribe({
      next: client => { this.saved.set(client); this.pending = undefined; },
      error: response => {
        if (response.status === 403) this.route.set(null);
        this.error.set(response.status === 403 ? 'Ya no tienes acceso a esta ruta. Solicita la asignación al administrador.'
          : response.status === 409 ? 'Ya existe un cliente con ese nombre y zona, o cambió la ruta de esta solicitud. Revisa los datos.'
          : response.status === 400 ? 'Revisa el nombre, la zona y las coordenadas antes de guardar.'
          : 'No se pudo confirmar el guardado. Reintenta con los mismos datos para evitar duplicados.');
      },
    });
  }

  /** Limpia únicamente después de mostrar el código confirmado por la base de datos. */
  createAnother() { this.saved.set(null); this.form.reset(); this.clearLocation(); this.loadRoute(); }
}
