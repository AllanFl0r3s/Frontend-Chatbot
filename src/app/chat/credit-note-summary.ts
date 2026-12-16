export interface CreditNoteSummary {
  title: string;
  clients: { name: string; code: string; count: string; total: string }[];
  footer: string;
}

/** Recognize only the server's complete credit-note summary; keep other replies intact. */
export function parseCreditNoteSummary(text: string): CreditNoteSummary | null {
  const lines = text.trim().split(/\r?\n/);
  if (!/^Clientes con nota de crédito \(página \d+ de \d+\):$/.test(lines[0] ?? '')) return null;
  const clients: CreditNoteSummary['clients'] = [];
  const footer: string[] = [];
  for (const line of lines.slice(1)) {
    if (!line.trim()) continue;
    const match = /^- (.+) \(([^()]+)\) \| Notas: (\d+) \| Total: L (-?[\d,]+\.\d{2})$/.exec(line);
    if (match && !footer.length) {
      clients.push({ name: match[1], code: match[2], count: match[3], total: `L ${match[4]}` });
    } else if (line.startsWith('- ') || /\| Notas:/.test(line)) {
      return null; // Never silently omit a malformed client row.
    } else {
      footer.push(line);
    }
  }
  return clients.length ? { title: lines[0].replace(/:$/, ''), clients, footer: footer.join('\n') } : null;
}
