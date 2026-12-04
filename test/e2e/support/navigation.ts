import { expect, Page } from '@playwright/test';

export async function openMenu(page: Page) {
  await page.getByRole('button', { name: 'Abrir menú', exact: true }).click();
  const menu = page.getByRole('dialog', { name: 'Navegación', exact: true });
  await expect(menu).toBeVisible();
  return menu;
}

/** Recorre el menu visible, sin saltarse la navegacion que utiliza una persona. */
export async function navigateMenu(page: Page, label: string) {
  const menu = await openMenu(page);
  await menu.getByRole('link', { name: label, exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Navegación', exact: true })).toBeHidden();
}

export async function logoutMenu(page: Page) {
  const menu = await openMenu(page);
  await menu.getByRole('button', { name: 'Cerrar sesión', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
}
