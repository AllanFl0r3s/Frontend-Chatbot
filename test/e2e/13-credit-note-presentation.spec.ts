import { test, expect } from '@playwright/test';

test('notas de crédito legibles en móvil y PC, con paginación y texto seguro', async ({ page }) => {
  await page.route('**/auth/login', route => route.fulfill({ json: {
    accessToken: 'ui-test-only', user: { nombre: 'Prueba visual', roleId: 2 },
  } }));
  const names = ['Pulpería Doña Rosa · Potrerillos', 'Pulpería El Ahorro · San Antonio de Cortés', '<img src=x onerror=alert(1)>'];
  await page.route('**/perfil', route => route.fulfill({ json: {} }));
  await page.route('**/chat/message', route => route.fulfill({ json: {
    reply: 'Clientes con nota de crédito (página 1 de 2):\n\n' + names.map((name, i) =>
      `- ${name} (CLI-00${i + 1}) | Notas: ${i + 1} | Total: L 25.00`).join('\n') +
      '\n\nEscribe "siguientes" para ver más clientes.',
  } }));
  await page.goto('/login');
  await page.getByLabel('Usuario o correo', { exact: true }).fill('prueba.visual');
  await page.locator('input[type=password]').fill('PruebaVisual123!');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).toHaveURL(/\/chat$/);
  const summary = page.getByRole('region', { name: 'Clientes con notas de crédito' });
  await expect(summary.getByRole('listitem')).toHaveCount(3);
  await expect(summary).toContainText(names[2]);
  await expect(summary.locator('img')).toHaveCount(0);
  await expect(summary).toContainText('siguientes');
  for (const width of [360, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await summary.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await summary.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const composer = page.getByRole('textbox', { name: 'Mensaje para el asistente' });
    await expect(composer).toBeVisible();
    expect(await composer.evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true);
    await page.screenshot({ path: `test-results/notas-credito-${width}.png` });
  }
  const composer = page.getByRole('textbox', { name: 'Mensaje para el asistente' });
  await composer.fill('siguientes');
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(page.locator('.msg.me').last()).toContainText('siguientes');
});
