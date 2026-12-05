import type { SavedSale } from './sales.service';
import { routeLabel } from '../core/cortes-routes';

/** Dibuja un recibo local con la respuesta confirmada de SQL, sin enviar datos a terceros. */
export async function saleReceipt(sale: SavedSale): Promise<Blob> {
  const logo = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const timer = setTimeout(() => reject(new Error('No se pudo cargar el logo.')), 8000);
    image.onload = () => { clearTimeout(timer); resolve(image); };
    image.onerror = () => { clearTimeout(timer); reject(new Error('No se pudo cargar el logo.')); };
    image.src = new URL('assets/istmania-logo-grande.webp', document.baseURI).href;
  });
  const canvas = document.createElement('canvas'); canvas.width = 1000; canvas.height = 2000;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo preparar el recibo.');
  const blue = '#08496c', ink = '#172f42', muted = '#526a7b';
  ctx.fillStyle = 'white'; ctx.fillRect(0, 0, 1000, 2000);
  ctx.fillStyle = blue; ctx.fillRect(0, 0, 1000, 190);
  ctx.fillStyle = '#ed1745'; ctx.fillRect(0, 185, 1000, 5);
  ctx.fillStyle = 'white'; ctx.fillRect(42, 42, 300, 106);
  const sw = logo.naturalWidth * .92, sh = logo.naturalHeight * .32;
  ctx.drawImage(logo, logo.naturalWidth * .04, logo.naturalHeight * .34, sw, sh,
    54, 95 - 276 * sh / sw / 2, 276, 276 * sh / sw);
  ctx.font = 'bold 42px Arial'; ctx.fillText('Recibo de venta', 385, 91);
  ctx.font = '24px Arial'; ctx.fillText(`Registro #${sale.id}`, 385, 132);
  let y = 250;
  const label = (value: string) => { ctx.fillStyle = muted; ctx.font = 'bold 20px Arial'; ctx.fillText(value, 54, y); y += 36; };
  const text = (value: string, size = 28) => {
    ctx.fillStyle = ink; ctx.font = `${size}px Arial`;
    let line = '';
    // Divide tambien palabras largas para conservar nombres y codigos completos.
    for (const char of value) {
      if (ctx.measureText(line + char).width > 885) { ctx.fillText(line, 54, y); y += size + 10; line = ''; }
      line += char;
    }
    if (line) { ctx.fillText(line, 54, y); y += size + 10; }
  };
  label('PULPERÍA'); text(sale.clientName, 32); text(sale.clientCode, 22); y += 24;
  label('FECHA Y RUTA'); text(sale.date.split('-').reverse().join('/'), 26); text(routeLabel(sale.route), 26); y += 24;
  label('PRODUCTO'); text(sale.productName, 30); text(sale.productCode, 22); y += 24;
  const money = (value: string) => `L ${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  label('UNIDADES'); text(sale.quantity.toLocaleString('es-HN'), 30); y += 16;
  label('PRECIO UNITARIO'); text(money(sale.unitPrice), 30); y += 28;
  ctx.fillStyle = blue; ctx.fillRect(40, y, 920, 128);
  ctx.fillStyle = 'white'; ctx.font = 'bold 21px Arial'; ctx.fillText('TOTAL DE LA VENTA', 64, y + 38);
  ctx.font = 'bold 43px Arial'; ctx.fillText(money(sale.total), 64, y + 94); y += 176;
  text('Demostración académica. Datos ficticios, sin validez comercial.', 21);
  text('Venta registrada en Istmania Chatbot.', 21);
  y += 24;
  const output = document.createElement('canvas'); output.width = 1000; output.height = Math.ceil(y);
  const result = output.getContext('2d'); if (!result) throw new Error('No se pudo preparar el recibo.');
  result.drawImage(canvas, 0, 0);
  return new Promise((resolve, reject) => output.toBlob(blob => {
    if (!blob || blob.size > 2 * 1024 * 1024) reject(new Error('No se pudo generar una imagen de hasta 2 MB.'));
    else resolve(blob);
  }, 'image/png'));
}
