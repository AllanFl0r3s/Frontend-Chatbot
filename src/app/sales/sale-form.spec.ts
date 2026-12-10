import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SaleFormComponent } from './sale-form.component';

describe('Formulario de venta',()=>{
  let form:SaleFormComponent,http:HttpTestingController;
  const options={route:'S01',date:'2026-12-01',warehouse:{code:'DEMO-CENTRAL',name:'Central'},clients:[{code:'CLI-001',name:'Pulpería'}],products:[{code:'PT990000006',name:'220 Energy',unitPrice:'27.99',available:20,minimum:10}]};
  beforeEach(()=>{TestBed.configureTestingModule({providers:[provideZonelessChangeDetection(),provideHttpClient(),provideHttpClientTesting()]});
    form=TestBed.runInInjectionContext(()=>new SaleFormComponent());http=TestBed.inject(HttpTestingController);form.ngOnInit();
    http.expectOne(req=>req.url.endsWith('/sales/options')).flush(options);});
  afterEach(()=>{http.verify();TestBed.resetTestingModule();});
  const valid=()=>{form.form.controls.clientCode.setValue('CLI-001');form.form.controls.productCode.setValue('PT990000006');form.form.controls.quantity.setValue(3);};
  const request=()=>http.expectOne(req=>req.url.endsWith('/sales'));
  it('sugiere el precio del catálogo y calcula los centavos sin redondeos intermedios',()=>{
    valid();expect(form.form.controls.unitPrice.value).toBe('27.99');expect(form.total()).toBe(83.97);
    form.form.controls.unitPrice.setValue('0,10');expect(form.total()).toBe(.3);
  });
  it('no guarda cantidades fraccionarias ni precios cero',()=>{
    valid();form.form.controls.quantity.setValue(1.5);form.submit();http.expectNone(req=>req.method==='POST');
    form.form.controls.quantity.setValue(1);form.form.controls.unitPrice.setValue('0');form.submit();http.expectNone(req=>req.method==='POST');
  });
  it('evita doble clic y repite la misma solicitud tras un fallo de red',()=>{
    valid();form.submit();const first=request(),body=first.request.body;
    expect(Object.keys(body).sort()).toEqual(['clientCode','productCode','quantity','requestId','unitPrice']);
    form.submit();http.expectNone(req=>req.method==='POST');
    first.flush({}, {status:503,statusText:'Unavailable'});form.submit();const retry=request();
    expect(retry.request.body.requestId).toBe(body.requestId);
    retry.flush({id:1,total:'83.97'});expect(form.saved()?.id).toBe(1);form.submit();http.expectNone(req=>req.method==='POST');
  });
  it('bloquea el formulario si la asignación se revoca',()=>{
    valid();form.submit();request().flush({}, {status:403,statusText:'Forbidden'});
    expect(form.options()).toBeNull();expect(form.error()).toContain('ruta');
  });
  it('rechaza cantidades mayores al saldo, avisa el mínimo y permite vender el saldo exacto',()=>{
    valid(); form.form.controls.quantity.setValue(21); form.submit();
    http.expectNone(req=>req.method==='POST'); expect(form.stockProblem()).toContain('20 unidades');
    form.form.controls.quantity.setValue(15); expect(form.remainingPreview()).toBe(5);
    form.form.controls.quantity.setValue(20); expect(form.stockProblem()).toBe(''); form.submit();
    request().flush({id:2,total:'559.80',stockRemaining:0,stockMinimum:10}); expect(form.saved()?.stockRemaining).toBe(0);
  });
  it('recarga el saldo si otra venta consumió las unidades mientras el formulario estaba abierto',()=>{
    valid(); form.submit(); request().flush({code:'INSUFFICIENT_STOCK',message:'Inventario insuficiente'}, {status:409,statusText:'Conflict'});
    http.expectOne(req=>req.url.endsWith('/sales/options')).flush({...options,products:[{...options.products[0],available:1}]});
    expect(form.saved()).toBeNull(); expect(form.product()?.available).toBe(1); expect(form.error()).toContain('Inventario insuficiente');
  });
  it('confirma un guardado incierto con la misma solicitud aunque el saldo refrescado sea cero',()=>{
    valid(); form.submit(); const first=request(), id=first.request.body.requestId;
    first.flush({}, {status:503,statusText:'Unavailable'});
    form.loadOptions(); http.expectOne(req=>req.url.endsWith('/sales/options')).flush({...options,products:[{...options.products[0],available:0}]});
    expect(form.canRetryPending()).toBeTrue(); form.submit(); const retry=request(); expect(retry.request.body.requestId).toBe(id);
    retry.flush({id:3,total:'83.97',stockRemaining:0}); expect(form.saved()?.id).toBe(3);
  });
});
