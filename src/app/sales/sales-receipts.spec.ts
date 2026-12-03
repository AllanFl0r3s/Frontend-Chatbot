import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { SalesReceiptsComponent } from './sales-receipts.component';
import { SalesReceiptsService } from './sales-receipts.service';

describe('Comprobantes desde la pantalla de ventas', () => {
  const sale = { id: 71, date: '2026-11-27', clientCode: 'CLI-001', clientName: 'Pulpería prueba', productName: '220 Energy', total: '55.98', receiptId: null };
  let page: SalesReceiptsComponent, api: { history: jasmine.Spy; upload: jasmine.Spy };
  beforeEach(() => {
    api = { history: jasmine.createSpy().and.returnValue(of({ route: 'S01', month: '2026-11', limit: 50, rows: [sale] })), upload: jasmine.createSpy() };
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(),
      { provide: SalesReceiptsService, useValue: api },
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ month: '2026-11' }) } } },
    ] });
    page = TestBed.runInInjectionContext(() => new SalesReceiptsComponent()); page.ngOnInit();
  });
  const select = (file: File) => ({ target: { files: [file] } }) as unknown as Event;
  it('conserva el mes de la venta y no inventa comprobantes', () => {
    expect(api.history).toHaveBeenCalledWith('2026-11');
    expect(page.data()?.rows[0].receiptId).toBeNull();
  });
  it('rechaza tipo y tamano antes de intentar la carga', () => {
    page.choose(sale);
    page.selectFile(select(new File(['<svg/>'], 'imagen.svg', { type: 'image/svg+xml' }))); page.upload();
    expect(api.upload).not.toHaveBeenCalled(); expect(page.uploadError()).toContain('PNG o JPG');
    page.selectFile(select(new File([new Uint8Array(2097153)], 'grande.png', { type: 'image/png' })));
    expect(page.file()).toBeNull();
  });
  it('bloquea doble clic y confirma solo despues de recibir el ID del servidor', () => {
    const pending = new Subject<any>(); api.upload.and.returnValue(pending);
    page.choose(sale); page.selectFile(select(new File(['bytes de prueba'], 'prueba.png', { type: 'image/png' })));
    page.upload(); page.upload();
    expect(api.upload).toHaveBeenCalledTimes(1); expect(page.uploading()).toBeTrue(); expect(page.message()).toBe('');
    pending.next({ id: 'comprobante-confirmado', saleId: 71 }); pending.complete();
    expect(page.data()?.rows[0].receiptId).toBe('comprobante-confirmado'); expect(page.uploading()).toBeFalse();
    expect(page.message()).toContain('guardado correctamente');
  });
  it('un fallo no borra la venta ni afirma que se guardo la imagen', () => {
    api.upload.and.returnValue(throwError(() => ({ status: 503 })));
    page.choose(sale); page.selectFile(select(new File(['bytes'], 'prueba.png', { type: 'image/png' }))); page.upload();
    expect(page.data()?.rows[0].id).toBe(71); expect(page.data()?.rows[0].receiptId).toBeNull();
    expect(page.message()).toBe(''); expect(page.uploadError()).toContain('reintentar'); expect(page.file()).not.toBeNull();
  });
});
