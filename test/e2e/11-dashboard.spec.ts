import { test, expect } from '@playwright/test';
import { loginScreen } from './support/receipt-fixture';
import { navigateMenu, logoutMenu } from './support/navigation';

test('panel de administración filtra, exporta el resultado visible y protege los otros roles', async ({
  page,
}) => {
  await loginScreen(page, 'ci.admin');
  await navigateMenu(page, 'Panel de administración');
  await expect(page.getByRole('heading', { name: 'Así va el negocio' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Consultar', exact: true })).toBeEnabled();
  await page.getByLabel('Mes del reporte').fill('2026-11');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Del cliente al comprobante' })).toBeVisible();
  await page.getByLabel('Ruta del reporte').selectOption('S01');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Descargar CSV' })).toBeVisible();
  await page.getByLabel('Ruta del reporte').selectOption('ALL');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar CSV' }).click();
  expect((await download).suggestedFilename()).toBe('panel-S01-2026-11.csv');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await page.screenshot({ path: 'test-results/panel-movil.png', fullPage: true });
  await logoutMenu(page);
  for (const account of ['ci.vendedor', 'ci.supervisor']) {
    await loginScreen(page, account);
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/(chat|login)$/);
    await expect(page.getByRole('heading', { name: 'Así va el negocio' })).toHaveCount(0);
    if (page.url().endsWith('/chat')) await logoutMenu(page);
  }
});
