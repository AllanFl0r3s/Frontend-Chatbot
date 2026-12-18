/** Display name for a legacy demo fixture; its dates and conditions stay intact. */
export function promotionDisplayText(text: string): string {
  return text.replaceAll('Futura, no debe mostrarse en noviembre', 'Promoción de diciembre de demostración');
}

export interface ResultCard {
  title: string;
  tag?: string;
  status?: string;
  statusTone?: 'pending' | 'approved' | 'neutral';
  fields: { label: string; value: string; emphasis?: boolean }[];
  description?: string;
  details?: string;
}
export interface CommercialPresentation {
  title: string;
  subtitle?: string;
  notice?: string;
  cards: ResultCard[];
  metadata: string[];
  navigation: string[];
  information?: string;
}

const field = (label: string, value: string) => ({ label, value, emphasis: /^L -?[\d,]+\.\d{2}$/.test(value) });

/** Only recognize complete, known server replies. Unknown formats keep their original text. */
export function parseCommercialPresentation(text: string): CommercialPresentation | null {
  const source = promotionDisplayText(text).trim().replace(/\r\n/g, '\n');
  const promo = /^Encontré \d+ promociones (?:disponibles\.|para .+\.)\nMostrando \d+-\d+:\n\n/.exec(source);
  if (promo) {
    const end = source.indexOf('\n\nEscribe el número de la opción para consultar stock.');
    if (end < 0) return null;
    const rows = source.slice(promo[0].length, end).split('\n');
    const cards: ResultCard[] = [];
    for (const row of rows) {
      const match = /^(\d+)\) (.+) \(SKU: ([^()]+)\)$/.exec(row);
      if (!match) return null;
      const parts = match[2].split(' | Promo DEMO: ');
      cards.push({ title: `${match[1]}. ${parts[0]}`, tag: `SKU ${match[3]}`, fields: [], details: parts.length > 1 ? parts.slice(1).join(' | Promo DEMO: ') : undefined });
    }
    return cards.length ? { title: 'Promociones disponibles', subtitle: promo[0].trim(), cards, metadata: [], navigation: source.slice(end).trim().split('\n') } : null;
  }

  // Recommendations retain their conditions, validity and source stock inside each card.
  const suggestionsFooter = source.indexOf('\n\nDatos ficticios · Consultado:');
  if (suggestionsFooter > 0 && /\[.+\] · SKU /.test(source)) {
    const body = source.slice(0, suggestionsFooter);
    const start = body.indexOf('\n\n');
    if (start < 0) return null;
    const items = body.slice(start + 2).split(/\n\n(?=\d+\) )/);
    const cards: ResultCard[] = [];
    const navigation: string[] = [];
    for (const item of items) {
      const lines = item.split('\n');
      const first = /^(\d+)\) (.+) \[([^\]]+)\] · SKU (\S+)$/.exec(lines.shift() ?? '');
      if (!first) return null;
      const detail: string[] = [];
      const fields: ResultCard['fields'] = [];
      for (const line of lines) {
        if (/^(Selecciona las promociones|Escribe “más”)/.test(line)) navigation.push(line);
        else if (line.startsWith('Vigencia: ')) fields.push(field('Vigencia', line.slice(10)));
        else if (line.startsWith('Registros de compra: ')) {
          const facts = /^Registros de compra: (\d+)\. Stock reportado: (.+) \(unidad de la fuente\)\.$/.exec(line);
          if (!facts) return null;
          fields.push(field('Registros de compra', facts[1]), field('Stock reportado', `${facts[2]} (unidad de la fuente)`));
        } else detail.push(line);
      }
      cards.push({ title: `${first[1]}. ${first[2]}`, tag: `${first[3]} · SKU ${first[4]}`, fields, details: detail.join('\n') });
    }
    return { title: 'Promociones para tu cliente', subtitle: body.slice(0, start), cards, metadata: [], navigation, information: source.slice(suggestionsFooter).trim() };
  }

  const footerAt = source.indexOf('\n\nRuta ');
  if (footerAt < 0 || !/· Consultado:/.test(source.slice(footerAt))) return null;
  const before = source.slice(0, footerAt);
  const footer = source.slice(footerAt).trim();
  const metadata = [footer.split(/\n|\. Datos ficticios/)[0]];
  const navigation: string[] = [];
  const blocks = before.split('\n\n');
  const cards: ResultCard[] = [];

  // Purchase history: preserve names, exact units, source document and date.
  if (/\n(?:Productos comprados|Lo que más compra) · /.test(before) || /\n\nÚltima compra: /.test(before)) {
    const header = blocks.shift()!.split('\n');
    for (const block of blocks) {
      if (/^Mostrando /.test(block)) { metadata.push(block); continue; }
      const last = /^Última compra: ([^\n]+)\nRegistro: ([^\n]+)$/.exec(block);
      const product = /^(\d+)\) (.+)\n(\d+) registros? · (.+)$/.exec(block);
      if (last) cards.push({ title: 'Última compra', fields: [field('Fecha', last[1]), field('Registro', last[2])] });
      else if (product) cards.push({ title: `${product[1]}. ${product[2]}`, fields: [field('Registros', product[3]), field('Cantidad', product[4])] });
      else return null;
    }
    return cards.length ? { title: header[1]?.startsWith('Lo que más') ? 'Productos más comprados' : header[1] ? 'Productos comprados' : 'Historial de compras', subtitle: header.join('\n'), cards, metadata, navigation: [...footer.split('\n').filter(line => /^(Para ver otros|Escribe)/.test(line)), 'Escribí “atrás” para volver.'], information: footer } : null;
  }

  // Commercial route results have a closed key/value format and a provenance footer.
  const recordBlocks: string[][] = [];
  let notes = '';
  for (const block of blocks) {
    const fields: string[] = [];
    for (const line of block.split('\n')) {
      if (/^(Período:|Mostrando )/.test(line)) metadata.push(line);
      else if (/^Escribe /.test(line)) navigation.push(line);
      else if (/^(Solo se cuentan|Descuentos y reglas)/.test(line)) notes += line + '\n';
      else if (/^[^:]{1,70}: .+$/.test(line)) fields.push(line);
      else return null;
    }
    if (fields.length) recordBlocks.push(fields);
  }
  for (const lines of recordBlocks) {
    const fields = lines.map(line => { const i = line.indexOf(': '); return field(line.slice(0, i), line.slice(i + 2)); });
    const name = fields.find(f => f.label === 'Cliente');
    const quote = fields.find(f => f.label === 'Cotizacion');
    const receipt = fields.find(f => f.label === 'Recibo');
    const invoice = receipt && fields.find(f => f.label === 'Factura');
    const status = (quote || receipt) && fields.find(f => f.label === 'Estado');
    const document = quote || invoice || receipt;
    const title = quote ? `Cotización ${quote.value}` : invoice ? `Factura ${invoice.value}` : receipt ? `Recibo ${receipt.value}` : name?.value ?? (fields.some(f => f.label === 'Programadas') ? 'Cumplimiento de visitas' : 'Resumen');
    cards.push({
      title,
      tag: invoice && receipt ? `Recibo ${receipt.value}` : undefined,
      description: document ? name?.value : undefined,
      status: status ? status.value : undefined,
      statusTone: status ? status.value === 'APROBADA' ? 'approved' : status.value === 'PENDIENTE' ? 'pending' : 'neutral' : undefined,
      fields: fields.filter(f => f !== name && f !== document && f !== status && !(invoice && f === receipt)),
    });
  }
  if (!cards.length) return null;
  const wallet = cards.some(c => c.fields.some(f => f.label === 'Saldo pendiente'));
  const visits = /Estado: (Visitado|Pendiente)|Programadas:|Última visita confirmada:|Resultado:|Días sin visita:/.test(before);
  const quote = /^Cotizacion: /m.test(before);
  const collections = /^Recibo: |^Total cobrado: /m.test(before);
  return { title: quote ? 'Cotizaciones' : collections ? 'Cobros realizados' : wallet ? 'Cartera de tu ruta' : visits ? 'Ruta y visitas' : 'Resultado de la consulta', notice: quote && /^Total proyectado: /m.test(before) ? 'El total proyectado es una estimación; el aprobado se muestra por separado.' : undefined, cards, metadata, navigation: [...navigation, 'Escribí “atrás” para volver.'], information: notes + footer };
}
