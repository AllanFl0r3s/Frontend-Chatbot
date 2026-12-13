import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MetricsComponent } from './metrics.component';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { AuthService } from '../core/auth.service';

describe('Filtros y estados de las métricas',()=>{
  let metrics:MetricsComponent, http:HttpTestingController;
  const auth = { user: signal<{roleId:number}|null>({roleId:2}) };
  let route = {snapshot:{queryParamMap:convertToParamMap({})}};
  const ranking={route:'S08',month:'2026-11',from:'2026-11-01',to:'2026-11-30',sort:'amount',
    rows:[{code:'CLI-038',name:'Pulpería',amount:100.05,quantity:2,records:1,lastPurchase:'2026-11-29'}],
    totals:{amount:100.05,quantity:2,clients:1,records:1}};
  beforeEach(()=>{
    auth.user.set({roleId:2});
    route = {snapshot:{queryParamMap:convertToParamMap({})}};
    TestBed.configureTestingModule({providers:[provideZonelessChangeDetection(),provideHttpClient(),provideHttpClientTesting(),
      {provide:ActivatedRoute,useValue:route},{provide:AuthService,useValue:auth}]});
    metrics=TestBed.runInInjectionContext(()=>new MetricsComponent());
    metrics.month='2026-11';
    http=TestBed.inject(HttpTestingController);
  });
  afterEach(()=>{metrics.ngOnDestroy();http.verify();TestBed.resetTestingModule();});
  const request=()=>http.expectOne(req=>req.url.endsWith('/metrics/purchases'));

  it('deja de cargar y permite reintentar si el reporte no responde',()=>{
    jasmine.clock().install();
    try{
      metrics.load();const pending=request();expect(metrics.loading()).toBeTrue();
      jasmine.clock().tick(20001);
      expect(pending.cancelled).toBeTrue();expect(metrics.loading()).toBeFalse();expect(metrics.error()).toContain('tardando');
      metrics.load();request().flush(ranking);expect(metrics.data()?.rows[0].code).toBe('CLI-038');expect(metrics.error()).toBe('');
    }finally{jasmine.clock().uninstall();}
  });

  it('abre el mes y el ranking de productos al volver de una venta',()=>{
    route.snapshot.queryParamMap=convertToParamMap({view:'products',month:'2026-11'});
    metrics.ngOnInit();const pending=http.expectOne(req=>req.url.endsWith('/metrics/products'));
    expect(pending.request.params.get('month')).toBe('2026-11');
    pending.flush({...ranking,totals:{amount:0,quantity:0,products:0,records:0},rows:[]});
  });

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

  it('cambia al top de productos conservando el mes y limpia el ranking anterior',()=>{
    metrics.load(); request().flush(ranking);
    metrics.selectView('products');
    expect(metrics.data()).toBeNull();
    const pending=http.expectOne(req=>req.url.endsWith('/metrics/products'));
    expect(pending.request.params.get('month')).toBe('2026-11');
    expect(pending.request.params.has('sort')).toBeFalse();
    pending.flush({...ranking,sort:'quantity',totals:{amount:100.05,quantity:2,products:1,records:1},
      rows:[{code:'PT990000001',name:'Agua Quartz',amount:100.05,quantity:2,records:1,lastSale:'2026-11-29'}]});
    expect(metrics.products()?.rows[0].name).toBe('Agua Quartz');
    metrics.selectView('products'); http.expectNone(req=>req.url.endsWith('/metrics/products'));
    metrics.selectView('clients'); request().flush(ranking);
    expect(metrics.products()).toBeNull(); expect(metrics.data()?.rows[0].code).toBe('CLI-038');
  });

  it('cancela solicitudes al cambiar de vista y no deja resultados viejos tras un error',()=>{
    metrics.load(); const clients=request();
    metrics.selectView('products'); expect(clients.cancelled).toBeTrue();
    const products=http.expectOne(req=>req.url.endsWith('/metrics/products'));
    products.flush({}, {status:503,statusText:'Unavailable'});
    expect(metrics.products()).toBeNull(); expect(metrics.loading()).toBeFalse();
    expect(metrics.error()).toContain('No se pudieron');
  });

  it('exporta el mes consultado y bloquea descargas duplicadas',()=>{
    metrics.load();request().flush(ranking); metrics.month='2026-10';
    metrics.downloadPdf();
    const pdf=http.expectOne(req=>req.url.endsWith('/metrics/sales.pdf'));
    expect(pdf.request.params.get('month')).toBe('2026-11');
    expect(pdf.request.params.get('view')).toBe('clients');
    expect(pdf.request.responseType).toBe('blob');
    expect(pdf.request.params.has('userId')).toBeFalse();
    metrics.downloadPdf();http.expectNone(req=>req.url.endsWith('/metrics/sales.pdf'));
    pdf.flush(new Blob(['No autorizado']),{status:403,statusText:'Forbidden'});
    expect(metrics.downloading()).toBeFalse();expect(metrics.downloadError()).toContain('ruta disponible');
    expect(metrics.data()?.rows[0].code).toBe('CLI-038');
  });
  it('no exporta sin datos y cancela la descarga al cambiar de vista',()=>{
    metrics.downloadPdf();http.expectNone(req=>req.url.endsWith('/metrics/sales.pdf'));
    metrics.load();request().flush(ranking); metrics.downloadPdf();
    const pdf=http.expectOne(req=>req.url.endsWith('/metrics/sales.pdf'));
    metrics.selectView('products'); expect(pdf.cancelled).toBeTrue();
    expect(metrics.downloading()).toBeFalse();
    http.expectOne(req=>req.url.endsWith('/metrics/products')).flush({...ranking,totals:{amount:0,quantity:0,products:0,records:0},rows:[]});
  });
  it('administrador consulta todas o una ruta y descarga el alcance del resultado visible',()=>{
    auth.user.set({roleId:1});
    metrics.load(); const all=request();
    expect(all.request.params.get('route')).toBe('ALL');
    all.flush({...ranking,route:'ALL'});
    metrics.selectedRoute='S02'; metrics.downloadPdf();
    const pdf=http.expectOne(req=>req.url.endsWith('/metrics/sales.pdf'));
    expect(pdf.request.params.get('route')).toBe('ALL');
    pdf.flush(new Blob(['No disponible']), {status:503,statusText:'Unavailable'});
    metrics.load(); const selected=request();
    expect(selected.request.params.get('route')).toBe('S02');
    selected.flush({...ranking,route:'S02'});
  });
  it('no envia el selector de rutas desde una cuenta de vendedor o supervisor',()=>{
    for (const roleId of [2,3]) {
      auth.user.set({roleId}); metrics.selectedRoute='ALL'; metrics.load();
      const pending=request(); expect(pending.request.params.has('route')).toBeFalse();
      pending.flush(ranking);
    }
  });
});
