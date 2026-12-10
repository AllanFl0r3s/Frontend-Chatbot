import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { navigateMenu } from './support/navigation';
import { restoreSaleInventorySql } from './support/restore-sale-inventory';

test('venta central muestra existencias, mínimo y rechazo por saldo actualizado', async ({page,request}) => {
  const api='http://127.0.0.1:3023', config=require('../../scripts/ci/environment.cjs');
  const sql=createRequire(path.join(config.backend,'package.json'))('mssql');
  const db=await new sql.ConnectionPool({...config.sql,database:config.databases.business}).connect();
  const requests:string[]=[]; let original:any, seller:any, adminHeaders:any;
  try {
    expect((await db.request().query("SELECT CONVERT(nvarchar(80),value) AS Owner FROM sys.extended_properties WHERE class=0 AND name='Week7CIOwner'")).recordset[0]?.Owner).toBe('Frontend-Chatbot semana-7');
    const login=async(identifier:string)=>{const r=await request.post(api+'/auth/login',{data:{identifier,password:'SoloPruebaCI-2026!'}});expect(r.status()).toBe(201);return r.json();};
    const admin=await login('ci.admin');seller=await login('ci.vendedor');adminHeaders={Authorization:`Bearer ${admin.accessToken}`};
    expect((await request.patch(api+'/users/'+seller.user.id,{headers:adminHeaders,data:{rutaCodigo:'S01'}})).status()).toBe(200);
    original=(await db.request().query(`SELECT e.Id,e.Cantidad,e.Minimo FROM academico.Existencias e
      JOIN dbo.VWchatbot_VENTA_PRODUCTOS p ON p.ProductId=e.ProductoId
      JOIN academico.Bodegas b ON b.Id=e.BodegaId WHERE p.ProductCode='PT990000006' AND b.Codigo='DEMO-CENTRAL'`)).recordset[0];
    await db.request().input('id',sql.Int,original.Id).query('UPDATE academico.Existencias SET Cantidad=20,Minimo=10 WHERE Id=@id');
    await page.setViewportSize({width:390,height:844});await page.goto('/login');
    await page.getByLabel('Usuario o correo',{exact:true}).fill('ci.vendedor');await page.locator('input[type=password]').fill('SoloPruebaCI-2026!');
    await page.getByRole('button',{name:'Entrar',exact:true}).click();await navigateMenu(page,'Registrar venta');
    const select=async()=>{await page.getByLabel('Pulpería',{exact:true}).selectOption('CLI-001');await page.getByLabel('Producto',{exact:true}).selectOption('PT990000006');};
    await select();await expect(page.getByRole('region',{name:'Inventario disponible'})).toContainText('20 unidades disponibles');
    await page.getByLabel('Unidades',{exact:true}).fill('21');
    await expect(page.getByRole('button',{name:'Guardar venta',exact:true})).toBeDisabled();
    await expect(page.getByRole('alert')).toContainText('Inventario insuficiente');
    await page.getByLabel('Unidades',{exact:true}).fill('15');await expect(page.getByText('Después de esta venta quedará inventario bajo.')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/venta-inventario-mobile.png',fullPage:true});
    const savedResponse=page.waitForResponse(r=>r.url()===api+'/sales'&&r.request().method()==='POST');
    await page.getByRole('button',{name:'Guardar venta',exact:true}).click();const saved=await savedResponse;requests.push(saved.request().postDataJSON().requestId);
    expect(saved.status()).toBe(201);expect((await saved.json()).stockRemaining).toBe(5);
    await expect(page.getByText('Inventario bajo: el saldo está en el mínimo configurado o por debajo.')).toBeVisible();
    await expect(page.locator('.stock-confirmation')).toContainText('5 unidades');
    await page.getByRole('button',{name:'Registrar otra venta',exact:true}).click();await select();
    await expect(page.getByRole('region',{name:'Inventario disponible'})).toContainText('5 unidades disponibles');
    await page.getByLabel('Unidades',{exact:true}).fill('5');
    // Otro envío consume una unidad después de que la pantalla leyó el saldo.
    const requestId=randomUUID();requests.push(requestId);
    const other=await request.post(api+'/sales',{headers:{Authorization:`Bearer ${seller.accessToken}`},data:{clientCode:'CLI-001',productCode:'PT990000006',quantity:1,unitPrice:'27.99',requestId}});
    expect(other.status()).toBe(201);
    const failure=page.waitForResponse(r=>r.url()===api+'/sales'&&r.request().method()==='POST');
    await page.getByRole('button',{name:'Guardar venta',exact:true}).click();const rejected=await failure;requests.push(rejected.request().postDataJSON().requestId);
    expect(rejected.status()).toBe(409);expect((await rejected.json()).code).toBe('INSUFFICIENT_STOCK');
    await expect(page.getByRole('region',{name:'Inventario disponible'})).toContainText('4 unidades disponibles');
    await expect(page.getByRole('button',{name:'Guardar venta',exact:true})).toBeDisabled();
    expect((await db.request().input('id',sql.Int,original.Id).query('SELECT Cantidad FROM academico.Existencias WHERE Id=@id')).recordset[0].Cantidad).toBe(4);
  } finally {
    try {
      for(const id of requests)await db.request().input('request',sql.UniqueIdentifier,id).query(`SET XACT_ABORT ON; BEGIN TRANSACTION;
        DECLARE @id int=(SELECT VentaId FROM academico.VentaRegistro WHERE Solicitud=@request);
        ${restoreSaleInventorySql}
        DELETE academico.AuditoriaComercial WHERE Registro=CONVERT(nvarchar(64),@id) AND Accion=N'VENTA_REGISTRADA';
        DELETE academico.VentaRegistro WHERE VentaId=@id; DELETE academico.Ventas WHERE Id=@id; COMMIT;`);
      if(original)await db.request().input('id',sql.Int,original.Id).input('quantity',sql.Decimal(18,3),original.Cantidad).input('minimum',sql.Decimal(18,3),original.Minimo).query('UPDATE academico.Existencias SET Cantidad=@quantity,Minimo=@minimum WHERE Id=@id');
    } finally {await db.close();}
  }
});
