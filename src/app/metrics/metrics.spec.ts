import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MetricsComponent } from './metrics.component';

describe('Filtros y estados de las métricas',()=>{
  let metrics:MetricsComponent, http:HttpTestingController;
  const ranking={route:'S08',month:'2026-11',from:'2026-11-01',to:'2026-11-30',sort:'amount',
    rows:[{code:'CLI-038',name:'Pulpería',amount:100.05,quantity:2,records:1,lastPurchase:'2026-11-29'}],
    totals:{amount:100.05,quantity:2,clients:1,records:1}};
  beforeEach(()=>{
    TestBed.configureTestingModule({providers:[provideZonelessChangeDetection(),provideHttpClient(),provideHttpClientTesting()]});
    metrics=TestBed.runInInjectionContext(()=>new MetricsComponent());
    metrics.month='2026-11';
    http=TestBed.inject(HttpTestingController);
  });
  afterEach(()=>{metrics.ngOnDestroy();http.verify();TestBed.resetTestingModule();});
  const request=()=>http.expectOne(req=>req.url.endsWith('/metrics/purchases'));

  it('consulta por mes y criterio y conserva ambas medidas del servidor',()=>{
    metrics.sort='quantity';metrics.load();
    const pending=request();
    expect(pending.request.params.get('month')).toBe('2026-11');
    expect(pending.request.params.get('sort')).toBe('quantity');
    pending.flush({...ranking,sort:'quantity'});
    expect(metrics.data()?.rows[0].amount).toBe(100.05);
    expect(metrics.data()?.rows[0].quantity).toBe(2);
    expect(metrics.data()?.rows[0].lastPurchase).toBe('2026-11-29');
    expect(metrics.loading()).toBeFalse();
  });
  it('una cuenta sin ruta muestra denegación en lugar de un saldo de cero',()=>{
    metrics.load();request().flush({}, {status:403,statusText:'Forbidden'});
    expect(metrics.data()).toBeNull();
    expect(metrics.error()).toContain('ruta asignada');
  });
  it('distingue un mes sin compras de un servidor indisponible',()=>{
    metrics.load();request().flush({...ranking,rows:[],totals:{amount:0,quantity:0,clients:0,records:0}});
    expect(metrics.data()?.rows).toEqual([]);
    expect(metrics.error()).toBe('');
    metrics.load();request().flush({}, {status:503,statusText:'Unavailable'});
    expect(metrics.data()).toBeNull();expect(metrics.error()).toContain('No se pudieron');
  });
  it('cancela la consulta anterior al cambiar filtros y al salir',()=>{
    metrics.load();const first=request();
    metrics.month='2026-10';metrics.load();const second=request();
    expect(first.cancelled).toBeTrue();
    expect(second.request.params.get('month')).toBe('2026-10');
    metrics.ngOnDestroy();expect(second.cancelled).toBeTrue();
  });
  it('no consulta sin elegir un mes',()=>{
    metrics.month='';metrics.load();
    http.expectNone(req=>req.url.endsWith('/metrics/purchases'));
    expect(metrics.error()).toContain('Selecciona un mes');
  });
});
