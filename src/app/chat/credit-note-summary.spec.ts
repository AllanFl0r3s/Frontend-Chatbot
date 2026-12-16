import { parseCreditNoteSummary } from './credit-note-summary';

describe('Presentación de clientes con notas de crédito', () => {
  const title = 'Clientes con nota de crédito (página 1 de 2):';
  it('conserva nombres, códigos, cantidades, importes y navegación del servidor', () => {
    const result = parseCreditNoteSummary(`${title}\n\n- Pulpería Doña Rosa · Potrerillos (CLI-038) | Notas: 2 | Total: L 75.00\n- Tienda (Centro) (CLI-007) | Notas: 1 | Total: L 25.00\n\nEscribe "siguientes" para ver más clientes.`)!;
    expect(result.clients.length).toBe(2);
    expect(result.clients[0]).toEqual({ name: 'Pulpería Doña Rosa · Potrerillos', code: 'CLI-038', count: '2', total: 'L 75.00' });
    expect(result.clients[1].name).toBe('Tienda (Centro)');
    expect(result.footer).toContain('siguientes');
  });
  it('mantiene el texto original si hay una fila incompleta, sin ocultar clientes', () => {
    expect(parseCreditNoteSummary(`${title}\n- Tienda (CLI-001) | Notas: 1 | Total: L 25.00\n- Otra tienda sin importe`)).toBeNull();
  });
  it('no convierte los resultados de stock, pedidos, ventas ni proyecciones', () => {
    for (const text of ['Stock del producto', 'Detalle del pedido 0001001', 'Venta del mes (Producto)', 'Proyección de venta', title]) {
      expect(parseCreditNoteSummary(text)).toBeNull();
    }
  });
});
