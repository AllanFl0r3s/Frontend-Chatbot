import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PlatformHeaderComponent } from '../shared/platform-header.component';
import { routeLabel } from '../core/cortes-routes';
import { SaleInput, SaleOptions, SalesService, SavedSale } from './sales.service';
import { saleReceipt } from './sale-receipt';
import { downloadBlob } from '../shared/download-blob';

@Component({standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink, PlatformHeaderComponent],
  templateUrl: './sale-form.component.html', styleUrl: './sale-form.component.scss'})
export class SaleFormComponent implements OnInit {
  private readonly api = inject(SalesService);
  private readonly destroyRef = inject(DestroyRef);
  private pending?: SaleInput;
  readonly options = signal<SaleOptions|null>(null);
  readonly saved = signal<SavedSale|null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly generatingReceipt = signal(false);
  readonly receiptError = signal('');
  readonly routeLabel = routeLabel;
  readonly form = inject(FormBuilder).nonNullable.group({
    clientCode: ['', Validators.required], productCode: ['', Validators.required],
    quantity: [1, [Validators.required, Validators.min(1), Validators.max(100000), Validators.pattern(/^\d+$/)]],
    unitPrice: ['', [Validators.required, Validators.pattern(/^(0|[1-9]\d{0,6})([.,]\d{1,2})?$/)]],
  });

  ngOnInit() {
    this.form.controls.productCode.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(code => {
      const product = this.options()?.products.find(item => item.code === code);
      this.form.controls.unitPrice.setValue(product?.unitPrice ?? '');
    });
    this.loadOptions();
  }

  /** Recarga el catálogo y la asignación sin inventar opciones cuando falla el servidor. */
  loadOptions() {
    if (this.loading()) return;
    this.options.set(null); this.error.set(''); this.loading.set(true);
    this.api.options().pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false))).subscribe({
      next: options => this.options.set(options),
      error: response => this.error.set(response.status === 403
        ? 'Tu cuenta no tiene una ruta disponible. Solicita la asignación al administrador.'
        : 'No fue posible cargar las pulperías y productos. Intenta de nuevo.'),
    });
  }

  /** Calcula la vista previa en centavos para evitar sumar errores decimales. */
  total(): number|null {
    const { quantity, unitPrice } = this.form.getRawValue();
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000 || this.form.controls.unitPrice.invalid) return null;
    const [whole, decimals = ''] = String(unitPrice).replace(',', '.').split('.');
    const cents = Number(whole) * 100 + Number(decimals.padEnd(2, '0'));
    return cents > 0 ? cents * quantity / 100 : null;
  }

  /** Guarda una venta; al reintentar los mismos datos conserva la solicitud única. */
  submit() {
    if (this.saving() || !this.options() || this.saved()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid || this.total() === null) return;
    const raw = this.form.getRawValue();
    const data = { ...raw, unitPrice: Number(raw.unitPrice.replace(',', '.')).toFixed(2) };
    if (!this.pending || Object.entries(data).some(([key,value]) => this.pending![key as keyof SaleInput] !== value))
      this.pending = { ...data, requestId: crypto.randomUUID() };
    this.error.set(''); this.saving.set(true);
    this.api.create(this.pending).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.saving.set(false))).subscribe({
      next: sale => { this.saved.set(sale); this.pending = undefined; },
      error: response => {
        if (response.status === 403) this.options.set(null);
        this.error.set(response.status === 403 ? 'La ruta o la pulpería ya no está disponible. Recarga los datos.'
          : response.status === 409 ? 'Cambió el catálogo o esta solicitud ya se usó con otros datos. Recarga la página.'
          : response.status === 400 ? 'Revisa el producto, las unidades y el precio.'
          : 'No se pudo confirmar la venta. Reintenta con los mismos datos para evitar duplicados.');
      },
    });
  }

  /** Solo limpia el formulario después de mostrar la confirmación de SQL. */
  anotherSale() { if (this.generatingReceipt()) return; this.saved.set(null); this.receiptError.set(''); this.form.reset(); this.loadOptions(); }

  async downloadReceipt() {
    const sale = this.saved();
    if (!sale || this.generatingReceipt()) return;
    this.generatingReceipt.set(true); this.receiptError.set('');
    try { downloadBlob(await saleReceipt(sale), `recibo-venta-${sale.id}.png`); }
    catch { this.receiptError.set('La venta está guardada. No se pudo generar el recibo; pulsa Descargar recibo para reintentar.'); }
    finally { this.generatingReceipt.set(false); }
  }
}
