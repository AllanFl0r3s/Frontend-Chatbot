import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ClientFormComponent } from './client-form.component';

describe('Crear cliente desde el formulario', () => {
  let form: ClientFormComponent, http: HttpTestingController;
  const territory = { route: 'S01', municipality: 'San Pedro Sula', department: 'Cortés' };
  const pending = () => http.expectOne(req => req.url.endsWith('/clients'));
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()] });
    form = TestBed.runInInjectionContext(() => new ClientFormComponent());
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { http.verify(); TestBed.resetTestingModule(); });

  it('bloquea altas sin ruta y formularios vacíos', () => {
    form.form.setValue({ nombre: 'Pulpería Prueba', zona: 'Colonia Prueba' });
    form.submit(); http.expectNone(req => req.method === 'POST');
    form.route.set(territory); form.form.reset(); form.submit();
    http.expectNone(req => req.method === 'POST');
  });
  it('no permite escribir si la ruta fue revocada', () => {
    form.loadRoute(); http.expectOne(req => req.url.endsWith('/clients/context')).flush({}, { status: 403, statusText: 'Forbidden' });
    expect(form.route()).toBeNull(); expect(form.error()).toContain('administrador');
  });
  it('solo envía nombre, zona y solicitud, y conserva la solicitud al reintentar', () => {
    form.route.set(territory);
    form.form.setValue({ nombre: ' Pulpería Prueba ', zona: ' Colonia Prueba ' });
    form.submit(); const first = pending(); const input = first.request.body;
    expect(Object.keys(input).sort()).toEqual(['nombre', 'requestId', 'zona']);
    expect(input.nombre).toBe('Pulpería Prueba');
    form.submit(); http.expectNone(req => req.method === 'POST');
    first.flush({}, { status: 503, statusText: 'Unavailable' });
    expect(form.saved()).toBeNull();
    form.submit(); const retry = pending(); expect(retry.request.body.requestId).toBe(input.requestId);
    retry.flush({ ...territory, code: 'CLI-051', name: input.nombre, zone: input.zona });
    expect(form.saved()?.code).toBe('CLI-051'); expect(form.submitting()).toBeFalse();
    form.submit(); http.expectNone(req => req.method === 'POST');
  });
});
