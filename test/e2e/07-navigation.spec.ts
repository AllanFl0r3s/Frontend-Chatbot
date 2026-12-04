import { test, expect } from '@playwright/test';
import { loginScreen } from './support/receipt-fixture';
import { logoutMenu, navigateMenu, openMenu } from './support/navigation';

test('menu lateral accesible, adaptable y con opciones por rol', async ({ page }) => {
  for (const [user, role, count] of [['ci.admin', 'Administrador', 7], ['ci.vendedor', 'Vendedor', 5], ['ci.supervisor', 'Supervisor', 2]] as const) {
    await page.setViewportSize({ width: user === 'ci.supervisor' ? 390 : 1440, height: 960 });
    await loginScreen(page, user);
    const trigger = page.getByRole('button', { name: 'Abrir menú', exact: true });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    const menu = await openMenu(page);
    await expect(menu.getByText(role, { exact: true })).toBeVisible();
    await expect(menu.getByRole('link')).toHaveCount(count);
    await expect(menu.getByRole('link', { name: 'Volver al chat', exact: true })).toHaveAttribute('aria-current', 'page');
    if (user !== 'ci.admin') {
      await expect(menu.getByRole('link', { name: 'Usuarios', exact: true })).toHaveCount(0);
      await expect(menu.getByRole('link', { name: 'Auditoría', exact: true })).toHaveCount(0);
    }
    if (user === 'ci.supervisor') await expect(menu.getByRole('link', { name: 'Registrar venta', exact: true })).toHaveCount(0);
    await expect(menu.getByRole('button', { name: 'Cerrar menú', exact: true })).toBeFocused();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.querySelector('dialog[open]')?.contains(document.activeElement))).toBeTruthy();
    }
    await menu.getByRole('button', { name: 'Cerrar menú', exact: true }).focus();
    await page.keyboard.press('Shift+Tab');
    await expect(menu.getByRole('button', { name: 'Cerrar sesión', exact: true })).toBeFocused();
    await page.keyboard.press('Escape'); await expect(menu).toBeHidden(); await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden');
    await openMenu(page); await page.mouse.click((await page.viewportSize())!.width - 5, 300); await expect(menu).toBeHidden();
    await navigateMenu(page, 'Métricas');
    await expect(page).toHaveURL(/\/metrics$/);
    await openMenu(page); await expect(menu.getByRole('link', { name: 'Métricas', exact: true })).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Escape');
    await navigateMenu(page, 'Volver al chat');
    if (user === 'ci.admin') {
      await page.getByRole('button', { name: 'Ver información de Istmania', exact: true }).click();
      await expect(page.getByText('Información de la empresa', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Cerrar información de Istmania', exact: true }).click();
    }
    await page.setViewportSize({ width: user === 'ci.supervisor' ? 320 : 1440, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await openMenu(page);
    await expect.poll(() => menu.evaluate(element => Math.abs(element.getBoundingClientRect().left))).toBe(0);
    await page.screenshot({ path: `test-results/menu-${role.toLowerCase()}.png`, fullPage: true, animations: 'disabled' });
    await page.keyboard.press('Escape');
    await logoutMenu(page);
  }
});
