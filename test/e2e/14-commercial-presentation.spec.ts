import { test, expect } from '@playwright/test';

test('promociones, cartera, visitas e historial conservan datos y detalles en móvil y PC', async ({ page }) => {
  await page.route('**/auth/login', route => route.fulfill({ json: { accessToken: 'ui-test-only', user: { nombre: 'Prueba visual', roleId: 2 } } }));
  await page.route('**/perfil', route => route.fulfill({ json: {} }));
  const provenance = '\n\nRuta S01 · Consultado: 2026-12-14. Datos ficticios. La hora de consulta no es la de sincronización; pueden faltar documentos pendientes de sincronizar. Escribe “atrás” para volver.';
  const replies: Record<string, string> = {
    '6': 'Encontré 2 promociones disponibles.\nMostrando 1-2:\n\n1) Quartz agua purificada botella 600 ml | Promo DEMO: Compra 6 botellas y recibe 1 gratis. Sujeto a stock; sin validez comercial. (SKU: PT990000001)\n2) Vitalit naranja mandarina 600 ml | Promo DEMO: Futura, no debe mostrarse en noviembre (SKU: PT990000004)\n\nEscribe el número de la opción para consultar stock.\nEscribe "mensaje 1" para generar texto listo para cliente.\nNo hay más promociones.',
    '7': 'Saldo pendiente: L 18,420.25\nSaldo vencido: L 8,341.75\nVence de hoy a 7 días: L 10,078.50\nFacturas: 10\nMostrando 1 a 1 de 1.' + provenance,
    '8': 'Codigo: CLI-001\nCliente: Pulpería Doña Rosa · San Pedro Sula\nRuta: S01\nFecha: 2026-12-14\nEstado: Visitado\nPeríodo: 2026-12-14 al 2026-12-14.\nMostrando 1 a 1 de 1.\nSolo se cuentan visitas confirmadas de ResultadosVisita; los registros antiguos sin resultado no acreditan cumplimiento.' + provenance,
    '9': 'Pulpería La Bendición · San Pedro Sula\n\n1) Quartz agua purificada botella 600 ml [DEMO-PROMO-1] · SKU PT990000001\nCompra 6 botellas y recibe 1 botella.\nPromoción de demostración: sujeta a disponibilidad.\nVigencia: 27/11/2026 al 31/12/2026.\nRegistros de compra: 2. Stock reportado: 115 (unidad de la fuente).\n\nDatos ficticios · Consultado: 14/12/2026\nActualización de promociones no registrada. El stock puede cambiar.',
    '10': 'Pulpería La Bendición · San Pedro Sula\nProductos comprados · 01/11/2026 al 30/11/2026\n\n1) Dropp detergente líquido fragancia Fresh 1 galón\n1 registro · 12 unidades\n\n2) Quartz agua purificada botella 600 ml\n1 registro · 120 unidades\n\nRuta S01 · Consultado: 14/12/2026\nDatos ficticios · Pueden faltar compras recientes.',
  };
  const quote = (number: string, state: string, approved: string) => `Cotizacion: ${number}\nCliente: Pulpería Doña Rosa · San Pedro Sula\nEstado: ${state}\nTotal sin descuento: L 600.00\nAhorro solicitado: L 30.00\nTotal proyectado: L 570.00\nTotal aprobado: ${approved}\nMostrando 1 a 1 de 1.\nDescuentos y reglas ficticios. Un monto proyectado no es aprobación ni reserva de inventario.${provenance}`;
  replies['11-pendiente'] = quote('CT12-S01-01', 'PENDIENTE', 'Pendiente de aprobación');
  replies['11-aprobada'] = quote('CT12-S01-02', 'APROBADA', 'L 582.00');
  replies['12'] = 'Recibo: RC12-S01-01\nCliente: Pulpería Doña Rosa · San Pedro Sula\nFactura: F12-S01-01\nMonto aplicado: L 100.00\nSaldo actual de factura: L 400.00\n\nRecibo: RC12-S01-01\nCliente: Pulpería Doña Rosa · San Pedro Sula\nFactura: F12-S01-02\nMonto aplicado: L 50.00\nSaldo actual de factura: L 250.00\nMostrando 1 a 2 de 2.' + provenance;
  await page.route('**/chat/message', route => route.fulfill({ json: { reply: replies[route.request().postDataJSON().message] ?? 'Menú principal' } }));
  await page.goto('/login');
  await page.getByLabel('Usuario o correo', { exact: true }).fill('prueba.visual');
  await page.locator('input[type=password]').fill('PruebaVisual123!');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).toHaveURL(/\/chat$/);
  const composer = page.getByRole('textbox', { name: 'Mensaje para el asistente' });
  for (const option of ['6', '7', '8', '9', '10', '11-pendiente', '11-aprobada', '12']) {
    await composer.fill(option);
    await page.getByRole('button', { name: 'Enviar', exact: true }).click();
    const result = page.locator('app-commercial-result').last();
    await expect(result).toBeVisible();
    if (option === '6' || option === '9') {
      const detail = result.locator('details').first();
      await expect(detail.locator('p')).toBeHidden();
      await detail.locator('summary').click();
      await expect(detail.locator('p')).toContainText(option === '6' ? 'Sujeto a stock' : 'sujeta a disponibilidad');
      await composer.fill('borrador conservado');
      await expect(detail).toHaveAttribute('open', '');
      await composer.fill('');
      await detail.locator('summary').click();
    }
    if (option === '6') {
      const promotion = result.getByRole('listitem').nth(1);
      await promotion.locator('summary').click();
      await expect(promotion).toContainText('Promoción de diciembre de demostración');
      await expect(promotion).not.toContainText('no debe mostrarse');
      await promotion.locator('summary').click();
    }
    if (option === '7') {
      for (const amount of ['L 18,420.25', 'L 8,341.75', 'L 10,078.50']) await expect(result).toContainText(amount);
      await result.getByText('Información de la consulta', { exact: true }).click();
      await expect(result.locator('details p')).toContainText('pendientes de sincronizar');
      await result.getByText('Información de la consulta', { exact: true }).click();
    }
    if (option === '8') await expect(result).toContainText('Visitado');
    if (option === '10') await expect(result).toContainText('120 unidades');
    if (option.startsWith('11-')) {
      await expect(result.locator('.status')).toHaveText(option === '11-pendiente' ? 'PENDIENTE' : 'APROBADA');
      await expect(result).toContainText('L 570.00');
      if (option === '11-pendiente') {
        await expect(result.locator('.awaiting-approval')).toContainText('Pendiente de aprobación');
        await expect(result).not.toContainText('L 582.00');
      } else await expect(result).toContainText('L 582.00');
      await expect(result.locator('.notice')).toBeVisible();
    }
    if (option === '12') {
      const invoices = result.getByRole('listitem');
      await expect(invoices).toHaveCount(2);
      await expect(invoices.nth(0)).toContainText('Factura F12-S01-01');
      await expect(invoices.nth(0)).toContainText('L 100.00');
      await expect(invoices.nth(1)).toContainText('Factura F12-S01-02');
      await expect(invoices.nth(1)).toContainText('L 50.00');
      await expect(invoices.nth(1)).toContainText('L 250.00');
    }
    for (const width of [360, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await result.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await result.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await expect(composer).toBeVisible();
      await page.screenshot({ path: `test-results/opcion-${option}-${width}.png` });
    }
  }
});
