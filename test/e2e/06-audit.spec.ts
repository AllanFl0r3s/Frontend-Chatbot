import { test, expect } from '@playwright/test';
import { loginScreen, logoutScreen, receiptFixture } from './support/receipt-fixture';
import { logoutMenu, navigateMenu, openMenu } from './support/navigation';

test('administrador consulta y filtra la auditoria de una venta y su comprobante', async ({ page, request }) => {
  const fixture = await receiptFixture(request);
  try {
    expect((await request.post(`${fixture.api}/sales/${fixture.sale.id}/receipt`, {
      headers: { Authorization: `Bearer ${fixture.seller.accessToken}` },
      multipart: { file: { name: 'prueba.png', mimeType: 'image/png', buffer: fixture.png } },
    })).status()).toBe(201);
    await loginScreen(page, 'ci.admin');
    await navigateMenu(page, 'Auditoría');
    await page.getByLabel('Acción', { exact: true }).selectOption('VENTA_REGISTRADA');
    await page.getByLabel('Ruta', { exact: true }).selectOption('S01');
    await page.getByRole('button', { name: 'Consultar', exact: true }).click();
    const row = page.getByRole('row').filter({ has: page.getByRole('cell', { name: '#' + fixture.sale.id, exact: true }) });
    await expect(row).toContainText('Venta registrada');
    await expect(row).toContainText('#' + fixture.seller.user.id);
    await page.getByLabel('Acción', { exact: true }).selectOption('COMPROBANTE_ADJUNTADO');
    await page.getByRole('button', { name: 'Consultar', exact: true }).click();
    await expect(row).toContainText('Comprobante adjuntado');
    await page.screenshot({ path: 'test-results/auditoria-desktop.png', fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await page.screenshot({ path: 'test-results/auditoria-mobile.png', fullPage: true });
    await logoutScreen(page);
    await loginScreen(page, 'ci.supervisor');
    await openMenu(page);
    await expect(page.getByRole('link', { name: 'Registrar venta', exact: true })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.goto('/audit'); await expect(page).toHaveURL(/\/chat$/);
    await logoutMenu(page);
    await expect(page).toHaveURL(/\/login$/);
  } finally { await fixture.cleanup(); }
});
