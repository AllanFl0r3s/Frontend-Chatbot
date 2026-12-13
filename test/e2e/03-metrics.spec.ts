import { test, expect } from '@playwright/test';
import { logoutMenu, navigateMenu } from './support/navigation';

test('vendedor consulta métricas reales por monto y cantidad de su ruta', async ({
  page,
  request,
}) => {
  const api = 'http://127.0.0.1:3023';
  const adminResponse = await request.post(api + '/auth/login', {
    data: { identifier: 'ci.admin', password: 'SoloPruebaCI-2026!' },
  });
  expect(adminResponse.status()).toBe(201);
  const admin = (await adminResponse.json()).accessToken;
  const headers = { Authorization: `Bearer ${admin}` };
  const users = await (await request.get(api + '/users', { headers })).json();
  const id = users.find((user: { usuario: string }) => user.usuario === 'ci.vendedor').id;
  const assign = async (rutaCodigo: string) =>
    expect(
      (await request.patch(api + '/users/' + id, { headers, data: { rutaCodigo } })).status(),
    ).toBe(200);
  try {
    await assign('S08');
    await page.goto('/login');
    await page.getByLabel('Usuario o correo', { exact: true }).fill('ci.vendedor');
    await page.locator('input[type="password"]').fill('SoloPruebaCI-2026!');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await navigateMenu(page, 'Métricas');
    await page.getByLabel('Mes de compra').fill('2026-11');
    // Esperar el primer resultado antes de volver a consultar otro período.
    await expect(page.getByRole('button', { name: 'Consultar', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Consultar', exact: true }).click();
    await expect(page.locator('tbody')).toContainText('CLI-038');
    await expect(
      page.getByRole('columnheader', { name: 'Monto vendido', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('columnheader', { name: 'Última compra', exact: true }),
    ).toBeVisible();
    await expect(
      page.locator('tbody tr').filter({ hasText: 'CLI-038' }).locator('.purchase-date'),
    ).toHaveText(/^\d{2}\/\d{2}\/\d{4}$/);
    await expect(page.locator('.period')).toContainText('S08');
    await expect(page.locator('.summary')).toContainText('L 2,438.60');
    await expect(page.locator('.summary')).toContainText('69');
    await expect(page.getByRole('link', { name: 'Visitas', exact: true })).toHaveCount(0);
    await page.getByLabel('Ordenar pulperías por').selectOption('quantity');
    await page.getByRole('button', { name: 'Consultar', exact: true }).click();
    await expect(page.locator('.table-heading')).toContainText('Orden: cantidad');
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(page.locator('.client-cards')).toBeVisible();
      await expect(page.locator('.client-cards')).toContainText('CLI-038');
      await expect(page.locator('.client-cards h3').first()).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBeTruthy();
    }
    await page.screenshot({ path: 'test-results/metricas-pulperias-android.png', fullPage: true });
    await navigateMenu(page, 'Volver al chat');
    await logoutMenu(page);
    await expect(page).toHaveURL(/\/login$/);
    await page.goto('/metrics');
    await expect(page).toHaveURL(/\/login$/);
  } finally {
    await assign('S01');
    await request.post(api + '/auth/logout', { headers });
  }
});
