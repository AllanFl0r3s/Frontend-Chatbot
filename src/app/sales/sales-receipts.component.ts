import { CommonModule, isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, Injector, OnInit, PLATFORM_ID, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { PlatformHeaderComponent } from '../shared/platform-header.component';
import { downloadBlob } from '../shared/download-blob';
import { routeLabel } from '../core/cortes-routes';
import { ReceiptHistory, ReceiptSale, SalesReceiptsService } from './sales-receipts.service';

@Component({ standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PlatformHeaderComponent],
  templateUrl: './sales-receipts.component.html', styleUrl: '../metrics/metrics.component.scss',
  styles: `fieldset { border: 0; padding: 0; margin: 0; } .upload-panel { margin-top: 1.5rem; background: white; padding: 1.5rem; border: 1px solid #c9dce8; border-radius: 12px; } .upload-panel h2 { margin-bottom: .8rem; } .upload-panel button { margin-top: 1rem; margin-right: .75rem; } input[type=file] { width: 100%; max-width: 100%; } .success-note { padding: 1rem; background: #e8f6ed; color: #166442; border-radius: 8px; } .receipt-status { white-space: nowrap; } td button { white-space: nowrap; }`,
})
export class SalesReceiptsComponent implements OnInit {
  private readonly api = inject(SalesReceiptsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly injector = inject(Injector);
  private requestedSaleOpened = false;
  @ViewChild('receiptFile') private fileInput?: ElementRef<HTMLInputElement>;
  readonly maxMonth = new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 7);
  month = this.maxMonth;
  readonly data = signal<ReceiptHistory|null>(null);
  readonly selected = signal<ReceiptSale|null>(null);
  readonly loading = signal(false);
  readonly uploading = signal(false);
  readonly downloading = signal<number|null>(null);
  readonly error = signal('');
  readonly uploadError = signal('');
  readonly message = signal('');
  readonly file = signal<File|null>(null);
  readonly routeLabel = routeLabel;

  ngOnInit() {
    // El JWT vive en el navegador; SSR no debe hacer consultas privadas sin esa sesion.
    if (!isPlatformBrowser(this.platformId)) return;
    const requested = this.route.snapshot.queryParamMap.get('month');
    if (requested && /^20\d{2}-(0[1-9]|1[0-2])$/.test(requested) && requested <= this.maxMonth) this.month = requested;
    this.load();
  }

  /** Carga ventas registradas desde la plataforma; las semillas historicas no tienen comprobantes. */
  load() {
    if (this.loading() || this.uploading()) return;
    this.data.set(null); this.selected.set(null); this.file.set(null); this.message.set(''); this.error.set(''); this.loading.set(true);
    this.api.history(this.month).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false))).subscribe({
      next: data => {
        this.data.set(data);
        const requested = this.route.snapshot.queryParamMap.get('sale');
        const sale = data.rows.find(row => String(row.id) === requested && !row.receiptId);
        if (sale && !this.requestedSaleOpened) { this.requestedSaleOpened = true; this.choose(sale); }
      },
      error: response => this.error.set(response.status === 403 ? 'Tu cuenta no tiene acceso a estas ventas.' : 'No fue posible cargar las ventas. Revisa el mes e intenta nuevamente.'),
    });
  }

  choose(sale: ReceiptSale) {
    if (this.uploading()) return;
    this.selected.set(sale); this.file.set(null); this.uploadError.set(''); this.message.set('');
    if (this.fileInput) this.fileInput.nativeElement.value = '';
    afterNextRender(() => {
      this.fileInput?.nativeElement.scrollIntoView({ block: 'center', behavior: 'instant' });
      this.fileInput?.nativeElement.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  /** Estas comprobaciones ayudan al usuario; el servidor valida tambien los bytes reales. */
  selectFile(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.file.set(null); this.uploadError.set('');
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2 * 1024 * 1024 || file.size === 0) {
      this.uploadError.set('Selecciona una imagen PNG o JPG de hasta 2 MB.'); return;
    }
    this.file.set(file);
  }

  /** La venta ya esta guardada; un fallo al adjuntar nunca la vuelve a registrar. */
  upload() {
    const sale = this.selected(), file = this.file();
    if (!sale || !file || this.uploading()) return;
    this.uploadError.set(''); this.uploading.set(true);
    this.api.upload(sale.id, file).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.uploading.set(false))).subscribe({
      next: receipt => {
        this.data.update(data => data && ({ ...data, rows: data.rows.map(row => row.id === sale.id ? { ...row, receiptId: receipt.id } : row) }));
        this.selected.set(null); this.file.set(null); this.message.set(`Comprobante guardado correctamente en la venta #${sale.id}.`);
      },
      error: response => this.uploadError.set(response.status === 409 ? 'La venta ya tiene otro comprobante. Consulta nuevamente para descargarlo.'
        : response.status === 413 ? 'El comprobante supera el tamaño permitido de 2 MB.'
        : response.status === 400 ? 'El archivo no es una imagen válida. Usa PNG o JPG de hasta 4096 × 4096 píxeles.'
        : response.status === 404 || response.status === 403 ? 'La venta ya no está disponible para tu cuenta.'
        : response.status === 429 ? 'Hay varios intentos en proceso. Espera un momento y vuelve a intentarlo.'
        : 'No se pudo confirmar el comprobante. Puedes reintentar con la misma imagen.'),
    });
  }

  download(sale: ReceiptSale) {
    if (this.downloading() !== null) return;
    this.error.set(''); this.downloading.set(sale.id);
    this.api.download(sale.id).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.downloading.set(null))).subscribe({
      next: blob => downloadBlob(blob, `comprobante-venta-${sale.id}.png`),
      error: () => this.error.set('No fue posible descargar el comprobante. Comprueba que conservas acceso a la venta.'),
    });
  }
}
