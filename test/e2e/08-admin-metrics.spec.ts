import { test, expect } from '@playwright/test';
import { loginScreen, receiptFixture } from './support/receipt-fixture';
import { logoutMenu, navigateMenu } from './support/navigation';

test('administrador sin ruta consulta todas, elige una y descarga el PDF del resultado visible', async ({page,request})=>{
  const api='http://127.0.0.1:3023';
  const login=await request.post(api+'/auth/login',{data:{identifier:'ci.admin',password:'SoloPruebaCI-2026!'}});
  expect(login.status()).toBe(201);
  const headers={Authorization:`Bearer ${(await login.json()).accessToken}`};
  const users=await (await request.get(api+'/users',{headers})).json();
  const admin=users.find((user:{usuario:string})=>user.usuario==='ci.admin');
  const assign=async(route:string|null)=>expect((await request.patch(api+'/users/'+admin.id,{headers,data:{rutaCodigo:route}})).status()).toBe(200);
  let fixture: Awaited<ReturnType<typeof receiptFixture>> | undefined;
  try {
    // El reloj CI esta en 27/11; crear una venta propia evita depender de semillas del 28/11.
    fixture=await receiptFixture(request);
    await assign(null);
    await loginScreen(page,'ci.admin');
    await navigateMenu(page,'Métricas');
    const picker=page.getByRole('combobox',{name:'Ruta del reporte',exact:true});
    await expect(picker).toHaveValue('ALL');
    await page.getByLabel('Mes de compra').fill('2026-11');
    const submit=page.getByRole('button',{name:'Consultar',exact:true});
    await expect(submit).toBeEnabled(); await submit.click();
    await expect(page.locator('.period')).toContainText('Todas las rutas');
    await expect(page.locator('tbody')).toContainText('CLI-001');
    await expect(page.locator('tbody')).toContainText('CLI-038');
    await picker.selectOption('S08'); await submit.click();
    await expect(page.locator('.period')).toContainText('S08');
    await expect(page.locator('tbody')).toContainText('CLI-038');
    await expect(page.locator('tbody')).not.toContainText('CLI-001');
    await page.getByRole('button',{name:'Producto más vendido',exact:true}).click();
    await expect(page.locator('.product-leader')).toBeVisible();
    await expect(page.locator('.period')).toContainText('S08');
    // Editar sin consultar no debe cambiar el alcance del PDF ya mostrado.
    await picker.selectOption('ALL');
    const responsePromise=page.waitForResponse(response=>response.url().includes('/metrics/sales.pdf'));
    const downloadPromise=page.waitForEvent('download');
    await page.getByRole('button',{name:'Descargar PDF',exact:true}).click();
    const response=await responsePromise,download=await downloadPromise;
    expect(response.status()).toBe(200);
    expect(new URL(response.url()).searchParams.get('route')).toBe('S08');
    expect(download.suggestedFilename()).toContain('ventas-S08-');
    await submit.click();
    await expect(page.locator('.period')).toContainText('Todas las rutas');
    await page.screenshot({path:'test-results/metricas-admin-todas.png',fullPage:true,animations:'disabled'});
    await page.setViewportSize({width:390,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    await page.screenshot({path:'test-results/metricas-admin-movil.png',fullPage:true,animations:'disabled'});
    await logoutMenu(page);
    for(const account of ['ci.vendedor','ci.supervisor']){
      await loginScreen(page,account); await navigateMenu(page,'Métricas');
      await expect(page.getByRole('combobox',{name:'Ruta del reporte',exact:true})).toHaveCount(0);
      await logoutMenu(page);
    }
  }finally{
    await assign(admin.rutaCodigo ?? null);
    await request.post(api+'/auth/logout',{headers});
    await fixture?.cleanup();
  }
});
