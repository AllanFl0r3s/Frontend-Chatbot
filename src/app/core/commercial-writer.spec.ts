import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { commercialWriterGuard } from './commercial-writer.guard';

describe('Navegacion comercial por rol', () => {
  const router = { createUrlTree: (commands: string[]) => commands.join('') };
  beforeEach(() => TestBed.configureTestingModule({ providers: [
    provideZonelessChangeDetection(), provideHttpClient(), { provide: Router, useValue: router },
  ] }));
  afterEach(() => localStorage.clear());
  const navigate = () => TestBed.runInInjectionContext(() => commercialWriterGuard({} as any, {} as any));
  it('sin sesion vuelve al login', () => {
    localStorage.clear();
    expect(navigate() as unknown).toBe('/login');
  });
  for (const roleId of [1, 2]) it(`permite al rol ${roleId}`, () => {
    localStorage.setItem('manda_token', 'token-sintetico');
    localStorage.setItem('manda_user', JSON.stringify({ roleId }));
    expect(navigate()).toBeTrue();
  });
  it('supervisor queda dirigido a metricas y no ofrece escritura', () => {
    localStorage.setItem('manda_token', 'token-sintetico');
    localStorage.setItem('manda_user', JSON.stringify({ roleId: 3 }));
    expect(navigate() as unknown).toBe('/metrics');
    expect(TestBed.inject(AuthService).canWriteCommercial()).toBeFalse();
  });
});
