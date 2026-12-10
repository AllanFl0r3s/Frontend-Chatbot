/** Lista cerrada para impedir redirecciones externas o de vuelta al propio login. */
export function privateLoginDestination(value: string | null): string | null {
  if (!value) return null;
  return /^\/(chat|metrics|visits|audit|dashboard|clients\/new|sales\/(new|receipts)|users(\/new|\/\d+\/edit)?)$/.test(value) ? value : null;
}
