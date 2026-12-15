import { test,expect } from '@playwright/test';
import { logoutMenu } from './support/navigation';

test('el menú comercial completo abre cotizaciones y cobros en PC y móvil',async({page})=>{
  await page.goto('/login');
  await page.getByLabel('Usuario o correo',{exact:true}).fill('ci.vendedor');
  await page.locator('input[type=password]').fill('SoloPruebaCI-2026!');
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
  await expect(page).toHaveURL(/\/chat$/);
  const last=()=>page.locator('.msg:not(.me) .text').last();
  await expect(last()).toContainText('12) Cobros realizados');
  for(const width of [390,1440]) {
    await page.setViewportSize({width,height:900});
    await expect(page.getByRole('button',{name:'Cotizaciones',exact:true})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.getByRole('button',{name:'Cotizaciones',exact:true}).click();
  await expect(last()).toContainText('11) Compatibilidad entre descuentos y promociones');
  await page.getByRole('button',{name:'Cobros realizados',exact:true}).click();
  await expect(last()).toContainText('5) Cobros por vendedor');
  const input=page.getByPlaceholder('Escribe tu mensaje… (máx 300)');
  await input.fill('¿Cuánto cobré hoy?');
  await page.getByRole('button',{name:'Enviar',exact:true}).click();
  // La semilla de cobros es de diciembre; el reloj del CI está en noviembre.
  await expect(last()).toContainText('Total cobrado: L 0.00');
  await page.getByRole('button',{name:'Consultar mi cartera',exact:true}).click();
  await expect(last()).toContainText('Saldo pendiente: L 3,200.00');
  await logoutMenu(page);
});
