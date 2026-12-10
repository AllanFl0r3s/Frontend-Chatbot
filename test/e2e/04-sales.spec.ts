import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { navigateMenu, openMenu } from './support/navigation';
import { restoreSaleInventorySql } from './support/restore-sale-inventory';

test('vendedor registra venta, cambia el top y descarga el PDF', async ({page,request})=>{
  const api='http://127.0.0.1:3023';
  const login=await request.post(api+'/auth/login',{data:{identifier:'ci.admin',password:'SoloPruebaCI-2026!'}});
  expect(login.status()).toBe(201);
  const admin=(await login.json()).accessToken,headers={Authorization:`Bearer ${admin}`};
  const users=await(await request.get(api+'/users',{headers})).json();
  const id=users.find((user:{usuario:string})=>user.usuario==='ci.vendedor').id;
  let requestId:string|undefined;
  try{
    expect((await request.patch(api+'/users/'+id,{headers,data:{rutaCodigo:'S01'}})).status()).toBe(200);
    await page.goto('/login');
    await page.getByLabel('Usuario o correo',{exact:true}).fill('ci.vendedor');
    await page.locator('input[type=password]').fill('SoloPruebaCI-2026!');
    await page.getByRole('button',{name:'Entrar',exact:true}).click();
    await navigateMenu(page, 'Registrar venta');
    await page.getByLabel('Pulpería',{exact:true}).selectOption('CLI-001');
    await page.getByLabel('Producto',{exact:true}).selectOption('PT990000006');
    await page.getByLabel('Unidades',{exact:true}).fill('1000');
    await page.getByLabel('Precio unitario (L)',{exact:true}).fill('27.99');
    await expect(page.locator('.total-preview')).toContainText('27,990.00');
    const response=page.waitForResponse(r=>r.url()===api+'/sales'&&r.request().method()==='POST');
    await page.getByRole('button',{name:'Guardar venta',exact:true}).click();
    const saved=await response;
    // Registrar la solicitud incluso si falla una aserción posterior permite limpiar solo esta venta.
    requestId=saved.request().postDataJSON().requestId;
    expect(saved.status()).toBe(201);
    const sale=await saved.json();
    expect(sale.total).toBe('27990.00');expect(sale.route).toBe('S01');
    await expect(page.getByRole('heading',{name:'Venta registrada correctamente'})).toBeVisible();
    const receiptDownload=page.waitForEvent('download');
    await page.getByRole('button',{name:'Descargar recibo',exact:true}).click();
    const receipt=await receiptDownload;
    expect(receipt.suggestedFilename()).toBe(`recibo-venta-${sale.id}.png`);
    const receiptPath=path.resolve('test-results/recibo-venta.png'); await receipt.saveAs(receiptPath);
    const receiptBytes=readFileSync(receiptPath);
    expect(receiptBytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(receiptBytes.length).toBeLessThanOrEqual(2097152);
    const attachmentHref=await page.getByRole('link',{name:'Adjuntar comprobante',exact:true}).getAttribute('href');
    await page.getByRole('link',{name:'Ver productos vendidos',exact:true}).click();
    await expect(page).toHaveURL(new RegExp('month='+sale.date.slice(0,7)));
    await expect(page.locator('.product-leader h2')).toContainText('220 Energy');
    const menu = await openMenu(page);
    await expect(menu.getByRole('link', { name: 'Métricas', exact: true })).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Escape');
    const downloading=page.waitForEvent('download');
    await page.getByRole('button',{name:'Descargar PDF',exact:true}).click();
    const file=await downloading;
    expect(file.suggestedFilename()).toContain(`ventas-S01-${sale.date.slice(0,7)}-productos.pdf`);
    expect(await file.failure()).toBeNull();
    expect(readFileSync((await file.path())!).subarray(0,5).toString()).toBe('%PDF-');
    // Reabre el enlace que ofrece la confirmacion: debe seleccionar esta venta y mostrar la carga.
    await page.goto(attachmentHref!);
    await expect(page.getByRole('heading',{name:`Comprobante de la venta #${sale.id}`,exact:true})).toBeVisible();
    const imageInput=page.getByLabel('Imagen del comprobante',{exact:true});
    await expect(imageInput).toBeInViewport();
    await imageInput.setInputFiles(receiptPath);
    await page.getByRole('button',{name:'Guardar comprobante',exact:true}).click();
    await expect(page.getByRole('status')).toContainText('Comprobante guardado correctamente');
    await page.reload();
    await page.getByLabel('Mes de venta',{exact:true}).fill(sale.date.slice(0,7));
    await page.getByRole('button',{name:'Consultar',exact:true}).click();
    const restoredDownload=page.waitForEvent('download');
    await page.getByRole('button',{name:`Descargar comprobante de venta ${sale.id}`,exact:true}).click();
    const restored=await restoredDownload;
    const sharp=createRequire(path.join(require('../../scripts/ci/environment.cjs').backend,'package.json'))('sharp');
    expect((await sharp(readFileSync((await restored.path())!)).metadata()).width).toBe(1000);
  }finally{
    await request.patch(api+'/users/'+id,{headers,data:{rutaCodigo:'S01'}});
    await request.post(api+'/auth/logout',{headers});
    if(requestId){
      const config=require('../../scripts/ci/environment.cjs');
      const sql=createRequire(path.join(config.backend,'package.json'))('mssql');
      const db=await new sql.ConnectionPool({...config.sql,database:config.databases.business}).connect();
      try{
        const marker=await db.request().query("SELECT CONVERT(nvarchar(80),value) AS Owner FROM sys.extended_properties WHERE class=0 AND name='Week7CIOwner'");
        expect(marker.recordset[0]?.Owner).toBe('Frontend-Chatbot semana-7');
        await db.request().input('request',sql.UniqueIdentifier,requestId).query(`SET XACT_ABORT ON; BEGIN TRANSACTION;
          DECLARE @id int=(SELECT VentaId FROM academico.VentaRegistro WHERE Solicitud=@request);
          ${restoreSaleInventorySql}
          DELETE academico.ComprobantesVenta WHERE VentaId=@id;
          DELETE academico.AuditoriaComercial WHERE Registro=CONVERT(nvarchar(64),@id) AND Accion IN(N'VENTA_REGISTRADA',N'COMPROBANTE_ADJUNTADO');
          DELETE FROM academico.VentaRegistro WHERE VentaId=@id; DELETE FROM academico.Ventas WHERE Id=@id; COMMIT;`);
      }finally{await db.close();}
    }
  }
});
