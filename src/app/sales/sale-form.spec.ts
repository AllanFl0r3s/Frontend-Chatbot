import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SaleFormComponent } from './sale-form.component';

describe('Formulario de venta',()=>{
  let form:SaleFormComponent,http:HttpTestingController;
  const options={route:'S01',date:'2026-12-01',clients:[{code:'CLI-001',name:'Pulpería'}],products:[{code:'PT990000006',name:'220 Energy',unitPrice:'27.99'}]};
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
});
