import { parseCommercialPresentation as parse } from './commercial-presentation';

describe('Presentación de consultas comerciales', () => {
  const provenance = '\n\nRuta S01 · Consultado: 2026-12-14. Datos ficticios. Pueden faltar documentos pendientes de sincronizar. Escribe “atrás” para volver.';
  it('distingue los tres saldos sin sumar ni alterar los valores', () => {
    const view = parse('Saldo pendiente: L 18,420.25\nSaldo vencido: L 8,341.75\nVence de hoy a 7 días: L 10,078.50\nFacturas: 10\nMostrando 1 a 1 de 1.' + provenance)!;
    expect(view.title).toBe('Cartera de tu ruta');
    expect(view.cards[0].fields.map(f => f.value)).toEqual(['L 18,420.25', 'L 8,341.75', 'L 10,078.50', '10']);
    expect(view.cards[0].fields[0].emphasis).toBeTrue();
    expect(view.information).toContain('pendientes de sincronizar');
  });
  it('conserva todas las filas de visitas, estados, motivos y paginación', () => {
    const view = parse('Codigo: CLI-001\nCliente: Tienda Rosa\nEstado: Visitado\nMotivo: Cliente sin efectivo\n\nCodigo: CLI-002\nCliente: Otra tienda\nEstado: Pendiente\nMostrando 1 a 2 de 6.\nEscribe “más” o “siguientes” para continuar.\nSolo se cuentan visitas confirmadas.' + provenance)!;
    expect(view.cards.length).toBe(2);
    expect(view.cards[0].title).toBe('Tienda Rosa');
    expect(view.cards[1].fields[1].value).toBe('Pendiente');
    expect(view.navigation[0]).toContain('siguientes');
    expect(view.information).toContain('visitas confirmadas');
  });
  it('separa promociones por SKU y conserva sus condiciones y comandos originales', () => {
    const view = parse('Encontré 1 promociones disponibles.\nMostrando 1-1:\n\n1) Quartz | Promo DEMO: Compra 6 y recibe 1. Sujeto a stock. (SKU: PT990000001)\n\nEscribe el número de la opción para consultar stock.\nEscribe "mensaje 1" para generar texto listo para cliente.\nNo hay más promociones.')!;
    expect(view.cards[0].title).toBe('1. Quartz');
    expect(view.cards[0].details).toContain('Sujeto a stock');
    expect(view.navigation[1]).toContain('mensaje 1');
  });
  it('mantiene vigencia, historial y unidad de origen en recomendaciones', () => {
    const view = parse('Pulpería Rosa\n\n1) Quartz [DEMO-1] · SKU PT990000001\nCompra 6 y recibe 1.\nCondiciones de demostración.\nVigencia: 27/11/2026 al 31/12/2026.\nRegistros de compra: 2. Stock reportado: 115 (unidad de la fuente).\n\nDatos ficticios · Consultado: 14/12/2026\nEl stock puede cambiar.')!;
    expect(view.cards[0].fields[2].value).toBe('115 (unidad de la fuente)');
    expect(view.cards[0].details).toContain('Condiciones de demostración');
  });
  it('conserva cantidades, fechas y la posibilidad de consultar más historial', () => {
    const view = parse('Pulpería Rosa\nProductos comprados · 01/11/2026 al 30/11/2026\n\n1) Detergente\n1 registro · 12 unidades\n\n2) Agua\n2 registros · 120 unidades\n\nRuta S01 · Consultado: 14/12/2026\nDatos ficticios · Pueden faltar compras recientes.\n\nPara ver otros productos, escribe más.')!;
    expect(view.cards[1].fields[1].value).toBe('120 unidades');
    expect(view.navigation[0]).toContain('escribe más');
    const last = parse('Pulpería Rosa\n\nÚltima compra: 01/12/2026\nRegistro: DEMO-403' + provenance)!;
    expect(last.cards[0].fields[1].value).toBe('DEMO-403');
  });
  it('distingue la cotización pendiente de la aprobada y conserva ambos totales', () => {
    const quote = (state: string, approved: string) => parse(`Cotizacion: CT12-S01-02\nCliente: Pulpería Doña Rosa\nEstado: ${state}\nTotal sin descuento: L 600.00\nAhorro solicitado: L 30.00\nTotal proyectado: L 570.00\nTotal aprobado: ${approved}\nMostrando 1 a 1 de 1.\nDescuentos y reglas ficticios. Un monto proyectado no es aprobación ni reserva de inventario.${provenance}`)!;
    const pending = quote('PENDIENTE', 'Pendiente de aprobación');
    expect(pending.cards[0].statusTone).toBe('pending');
    expect(pending.cards[0].fields.find(f => f.label === 'Total aprobado')!.value).toBe('Pendiente de aprobación');
    const approved = quote('APROBADA', 'L 582.00');
    expect(approved.title).toBe('Cotizaciones');
    expect(approved.cards[0].title).toBe('Cotización CT12-S01-02');
    expect(approved.cards[0].statusTone).toBe('approved');
    expect(approved.cards[0].fields.find(f => f.label === 'Total proyectado')!.value).toBe('L 570.00');
    expect(approved.cards[0].fields.find(f => f.label === 'Total aprobado')!.value).toBe('L 582.00');
    expect(approved.information).toContain('no es aprobación ni reserva');
  });
  it('separa las facturas del mismo recibo sin intercambiar pagos ni saldos', () => {
    const view = parse('Recibo: RC12-S01-01\nCliente: Pulpería Rosa\nFactura: F12-S01-01\nMonto aplicado: L 100.00\nSaldo actual de factura: L 400.00\n\nRecibo: RC12-S01-01\nCliente: Pulpería Rosa\nFactura: F12-S01-02\nMonto aplicado: L 50.00\nSaldo actual de factura: L 250.00\nMostrando 1 a 2 de 2.' + provenance)!;
    expect(view.title).toBe('Cobros realizados');
    expect(view.cards.length).toBe(2);
    expect(view.cards[0].title).toBe('Factura F12-S01-01');
    expect(view.cards[1].tag).toBe('Recibo RC12-S01-01');
    expect(view.cards[1].fields.map(f => f.value)).toEqual(['L 50.00', 'L 250.00']);
  });
  it('usa el texto completo original ante formatos desconocidos o filas incompletas', () => {
    expect(parse('Ruta y visitas. ¿Qué deseas consultar?\n1) Clientes programados.')).toBeNull();
    expect(parse('No existen registros que coincidan con la consulta.' + provenance)).toBeNull();
    expect(parse('Cliente: Rosa\nFila incompleta' + provenance)).toBeNull();
    expect(parse('Encontré 2 promociones disponibles.\nMostrando 1-2:\n\n1) Agua (SKU: PT1)\n2) incompleto\n\nEscribe el número de la opción para consultar stock.')).toBeNull();
  });
});
