import { expect, APIRequestContext, Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { logoutMenu, navigateMenu } from './navigation';
import { restoreSaleInventorySql } from './restore-sale-inventory';

const api = 'http://127.0.0.1:3023';

/** Crea una venta propia en fixture; nunca admite una base o URL de produccion. */
export async function receiptFixture(request: APIRequestContext) {
  const login = async (identifier: string) => {
    const response = await request.post(api + '/auth/login', { data: { identifier, password: 'SoloPruebaCI-2026!' } });
    expect(response.status()).toBe(201); return response.json();
  };
  const admin = await login('ci.admin'), seller = await login('ci.vendedor');
  const headers = { Authorization: `Bearer ${admin.accessToken}` };
  expect((await request.patch(api + '/users/' + seller.user.id, { headers, data: { rutaCodigo: 'S01' } })).status()).toBe(200);
  const requestId = randomUUID();
  const response = await request.post(api + '/sales', { headers: { Authorization: `Bearer ${seller.accessToken}` },
    data: { clientCode: 'CLI-001', productCode: 'PT990000006', quantity: 2, unitPrice: '27.99', requestId } });
  expect(response.status()).toBe(201); const sale = await response.json();
  const config = require('../../../scripts/ci/environment.cjs');
  const load = createRequire(path.join(config.backend, 'package.json'));
  const png = await load('sharp')({ create: { width: 32, height: 32, channels: 3, background: '#08496c' } }).png().toBuffer();
  return { sale, seller, png, api, async cleanup() {
    const sql = load('mssql');
    const db = await new sql.ConnectionPool({ ...config.sql, database: config.databases.business }).connect();
    try {
      expect((await db.request().query("SELECT CONVERT(nvarchar(80),value) AS Owner FROM sys.extended_properties WHERE class=0 AND name=N'Week7CIOwner'")).recordset[0]?.Owner).toBe('Frontend-Chatbot semana-7');
      await db.request().input('request', sql.UniqueIdentifier, requestId).query(`SET XACT_ABORT ON; BEGIN TRANSACTION;
        DECLARE @id int=(SELECT VentaId FROM academico.VentaRegistro WHERE Solicitud=@request);
        ${restoreSaleInventorySql}
        DELETE academico.ComprobantesVenta WHERE VentaId=@id;
        DELETE academico.AuditoriaComercial WHERE Registro=CONVERT(nvarchar(64),@id) AND Accion IN(N'VENTA_REGISTRADA',N'COMPROBANTE_ADJUNTADO');
        DELETE academico.VentaRegistro WHERE VentaId=@id; DELETE academico.Ventas WHERE Id=@id; COMMIT;`);
    } finally { await db.close(); }
    await Promise.allSettled([admin, seller].map(account => request.post(api + '/auth/logout', { headers: { Authorization: `Bearer ${account.accessToken}` } })));
  } };
}

export async function loginScreen(page: Page, identifier: string) {
  await page.goto('/login');
  await page.getByLabel('Usuario o correo', { exact: true }).fill(identifier);
  await page.locator('input[type=password]').fill('SoloPruebaCI-2026!');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).toHaveURL(/\/(chat|users)$/);
  if (page.url().endsWith('/users')) await navigateMenu(page, 'Volver al chat');
  await expect(page).toHaveURL(/\/chat$/);
}

export async function logoutScreen(page: Page) {
  await navigateMenu(page, 'Volver al chat');
  await logoutMenu(page);
  await expect(page).toHaveURL(/\/login$/);
}
