import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { loginScreen, logoutScreen, receiptFixture } from './support/receipt-fixture';
import { navigateMenu } from './support/navigation';

test('vendedor adjunta un comprobante privado, lo recupera y cierra sesion', async ({ page, request }) => {
  const fixture = await receiptFixture(request);
  try {
    await loginScreen(page, 'ci.vendedor');
    await navigateMenu(page, 'Mis ventas');
    await page.getByLabel('Mes de venta', { exact: true }).fill(fixture.sale.date.slice(0, 7));
    await page.getByRole('button', { name: 'Consultar', exact: true }).click();
    await page.getByRole('button', { name: `Adjuntar comprobante de venta ${fixture.sale.id}`, exact: true }).click();
    await page.getByLabel('Imagen del comprobante', { exact: true }).setInputFiles({ name: 'comprobante-prueba.png', mimeType: 'image/png', buffer: fixture.png });
    await page.getByRole('button', { name: 'Guardar comprobante', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Comprobante guardado correctamente');
    await page.screenshot({ path: 'test-results/comprobantes-desktop.png', fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await page.screenshot({ path: 'test-results/comprobantes-mobile.png', fullPage: true });
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: `Descargar comprobante de venta ${fixture.sale.id}`, exact: true }).click();
    const file = await download; expect(await file.failure()).toBeNull();
    expect(readFileSync((await file.path())!).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    await page.reload();
    await page.getByLabel('Mes de venta', { exact: true }).fill(fixture.sale.date.slice(0, 7));
    await page.getByRole('button', { name: 'Consultar', exact: true }).click();
    await expect(page.getByRole('button', { name: `Descargar comprobante de venta ${fixture.sale.id}`, exact: true })).toBeVisible();
    await logoutScreen(page);
  } finally { await fixture.cleanup(); }
});
