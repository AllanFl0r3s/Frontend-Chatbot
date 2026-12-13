import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { navigateMenu } from './support/navigation';
import { restoreSaleInventorySql } from './support/restore-sale-inventory';

test('ubicación opcional del cliente: permiso, SQL, venta y mapa privado en métricas', async ({ page, context, request }) => {
  const api = 'http://127.0.0.1:3023';
  const login = async (identifier: string) => {
    const r = await request.post(api + '/auth/login', { data: { identifier, password: 'SoloPruebaCI-2026!' } });
    expect(r.status()).toBe(201); return r.json();
  };
  const admin = await login('ci.admin'), seller = await login('ci.vendedor'), supervisor = await login('ci.supervisor');
  const headers = { Authorization: `Bearer ${seller.accessToken}` }, adminHeaders = { Authorization: `Bearer ${admin.accessToken}` };
  const config = require('../../scripts/ci/environment.cjs');
  const sql = createRequire(path.join(config.backend, 'package.json'))('mssql');
  const db = await new sql.ConnectionPool({ ...config.sql, database: config.databases.business }).connect();
  const clients: string[] = [], saleRequest = randomUUID();
  let otherAccount: {id: number; rutaCodigo: string | null} | undefined;
  try {
    const marker = await db.request().query("SELECT CONVERT(nvarchar(80),value) AS Owner FROM sys.extended_properties WHERE class=0 AND name='Week7CIOwner'");
    expect(marker.recordset[0]?.Owner).toBe('Frontend-Chatbot semana-7');
    // Repetir la migración no cambia posiciones ni datos existentes.
    const fs = require('node:fs');
    await db.request().batch(fs.readFileSync(path.join(config.backend, 'database/academic/023_ubicacion_clientes.sql'), 'utf8'));
    expect((await request.patch(api + '/users/' + seller.user.id, { headers: adminHeaders, data: { rutaCodigo: 'S01' } })).status()).toBe(200);
    expect((await request.post(api + '/clients', { headers: { Authorization: `Bearer ${supervisor.accessToken}` }, data: {} })).status()).toBe(403);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 15.500123, longitude: -88.030123, accuracy: 12 });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/login');
    await page.getByLabel('Usuario o correo', { exact: true }).fill('ci.vendedor');
    await page.locator('input[type=password]').fill('SoloPruebaCI-2026!');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await navigateMenu(page, 'Crear cliente');
    const clientName = 'Pulpería GPS ' + randomUUID().slice(0, 8);
    await page.getByLabel('Nombre de la pulpería').fill(clientName);
    await page.getByLabel('Zona o colonia').fill('Colonia de prueba GPS');
    await page.getByRole('button', { name: 'Tomar ubicación actual' }).click();
    await expect(page.getByLabel('Latitud', { exact: true })).toHaveValue('15.500123');
    await expect(page.getByLabel('Longitud', { exact: true })).toHaveValue('-88.030123');
    await expect(page.getByRole('link', { name: 'Revisar punto en Google Maps' })).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=15.500123%2C-88.030123');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({path: 'test-results/cliente-ubicacion-mobile.png', fullPage: true});
    const response = page.waitForResponse(r => r.url() === api + '/clients' && r.request().method() === 'POST');
    await page.getByRole('button', {name: 'Guardar cliente', exact: true}).click();
    const creation = await response, input = creation.request().postDataJSON(); clients.push(input.requestId);
    expect(creation.status()).toBe(201);
    const saved = await creation.json();
    expect(saved.location).toMatchObject({latitude: 15.500123, longitude: -88.030123, accuracy: 12});
    expect((await request.post(api + '/clients', {headers, data: input})).status()).toBe(201);
    expect((await request.post(api + '/clients', {headers, data: {...input, location: {...input.location, latitude: 15.6}}})).status()).toBe(409);
    const stored = await db.request().input('request', sql.UniqueIdentifier, input.requestId).query('SELECT Latitud,Longitud,PrecisionMetros,UbicacionGuardadaEn FROM academico.ClienteAlta WHERE Solicitud=@request');
    expect(stored.recordset).toHaveLength(1); expect(stored.recordset[0].Latitud).toBe(15.500123);
    expect(stored.recordset[0].Longitud).toBe(-88.030123); expect(stored.recordset[0].UbicacionGuardadaEn).toBeTruthy();
    await expect(db.request().input('request', sql.UniqueIdentifier, input.requestId).query('UPDATE academico.ClienteAlta SET Latitud=91 WHERE Solicitud=@request')).rejects.toThrow();
    // El servidor E2E fija el negocio en noviembre; el alta SQL usa el reloj real.
    // Ajusta solo las asignaciones de este cliente propio al período de la fixture.
    await db.request().input('request', sql.UniqueIdentifier, input.requestId).query(`
      UPDATE r SET Desde=CONVERT(date,'20261101',112) FROM academico.ClienteRuta r
      JOIN academico.ClienteAlta a ON a.ClienteId=r.ClienteId WHERE a.Solicitud=@request;
      UPDATE r SET Desde=CONVERT(date,'20261101',112) FROM academico.VendedorClientes r
      JOIN academico.ClienteAlta a ON a.ClienteId=r.ClienteId WHERE a.Solicitud=@request;`);
    const sale = await request.post(api + '/sales', {headers, data: {clientCode: saved.code, productCode: 'PT990000006', quantity: 2, unitPrice: '27.99', requestId: saleRequest}});
    expect(sale.status()).toBe(201);
    const saleData = await sale.json();
    await navigateMenu(page, 'Métricas');
    await page.getByLabel('Mes de compra').fill(saleData.date.slice(0, 7));
    await page.getByRole('button', {name: 'Consultar', exact: true}).click();
    const card = page.locator('.client-cards > li').filter({has: page.getByText(saved.code, {exact: true})});
    await expect(card).toBeVisible();
    await expect(card).toContainText('Colonia de prueba GPS');
    await expect(card.getByRole('heading')).toHaveText(clientName);
    await expect(card.getByRole('link')).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=15.500123%2C-88.030123');
    // El mismo cliente conserva su ubicación en la tabla de PC.
    await page.setViewportSize({width: 1280, height: 900});
    const row = page.getByRole('row').filter({has: page.getByRole('cell', {name: saved.code, exact: true})});
    await expect(row).toBeVisible();
    await expect(row).toContainText('Colonia de prueba GPS');
    await expect(row.getByRole('link')).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=15.500123%2C-88.030123');
    await page.setViewportSize({width: 390, height: 844});
    expect((await request.get(api + '/metrics/purchases?route=S02', {headers})).status()).toBe(403);
    const other = await login('ci.otro');
    const accounts = await (await request.get(api + '/users', {headers: adminHeaders})).json();
    otherAccount = accounts.find((u: {usuario: string}) => u.usuario === 'ci.otro');
    expect((await request.patch(api + '/users/' + other.user.id, {headers: adminHeaders, data: {rutaCodigo: 'S02'}})).status()).toBe(200);
    const otherReport = await request.get(api + '/metrics/purchases?month=' + saleData.date.slice(0,7), {headers: {Authorization: `Bearer ${other.accessToken}`}});
    expect(otherReport.status()).toBe(200);
    expect((await otherReport.json()).rows.some((r: {code: string}) => r.code === saved.code)).toBe(false);

    // Permiso denegado: el formulario sigue permitiendo crear sin ubicación.
    await navigateMenu(page, 'Crear cliente');
    await page.evaluate(() => { navigator.geolocation.getCurrentPosition = (_ok, fail) => fail?.({code: 1, message: 'Prueba', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3}); });
    await page.getByRole('button', {name: 'Tomar ubicación actual'}).click();
    await expect(page.getByRole('alert')).toContainText('No diste permiso');
    await page.getByLabel('Nombre de la pulpería').fill('Pulpería sin GPS ' + randomUUID().slice(0,8));
    await page.getByLabel('Zona o colonia').fill('Colonia de prueba sin GPS');
    const without = page.waitForResponse(r => r.url() === api + '/clients' && r.request().method() === 'POST');
    await page.getByRole('button', {name: 'Guardar cliente', exact: true}).click();
    const noGps = await without; clients.push(noGps.request().postDataJSON().requestId);
    expect(noGps.status()).toBe(201); expect((await noGps.json()).location).toBeNull();
    await expect(page.getByText('Cliente guardado sin ubicación.')).toBeVisible();
  } finally {
    if (otherAccount) await request.patch(api + '/users/' + otherAccount.id, {headers: adminHeaders, data: {rutaCodigo: otherAccount.rutaCodigo}});
    // Solo registros de solicitudes creadas por esta prueba, en la base CI marcada.
    await db.request().input('request', sql.UniqueIdentifier, saleRequest).query(`SET XACT_ABORT ON; BEGIN TRANSACTION;
      DECLARE @id int=(SELECT VentaId FROM academico.VentaRegistro WHERE Solicitud=@request);
      ${restoreSaleInventorySql}
      DELETE academico.AuditoriaComercial WHERE Registro=CONVERT(nvarchar(64),@id) AND Accion=N'VENTA_REGISTRADA';
      DELETE academico.VentaRegistro WHERE VentaId=@id; DELETE academico.Ventas WHERE Id=@id; COMMIT;`);
    for (const id of clients) await db.request().input('request', sql.UniqueIdentifier, id).query(`SET XACT_ABORT ON; BEGIN TRANSACTION;
      DECLARE @id int=(SELECT ClienteId FROM academico.ClienteAlta WHERE Solicitud=@request);
      DELETE academico.AuditoriaComercial WHERE Registro=CONVERT(nvarchar(64),@id) AND Accion=N'CLIENTE_CREADO';
      DELETE academico.ClienteAlta WHERE ClienteId=@id; DELETE academico.VendedorClientes WHERE ClienteId=@id;
      DELETE academico.ClienteRuta WHERE ClienteId=@id; DELETE academico.Clientes WHERE Id=@id; COMMIT;`);
    await db.close();
  }
});
