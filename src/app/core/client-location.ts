export interface ClientLocation { latitude: number; longitude: number; accuracy?: number; savedAt?: string; }

export function validClientPoint(latitude: number, longitude: number): boolean {
  return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}

/** Solo construye una URL de coordenadas; no carga mapas ni envía la posición automáticamente. */
export function clientMapUrl(point: ClientLocation | null | undefined): string | null {
  if (!point || !validClientPoint(point.latitude, point.longitude)) return null;
  const lat = point.latitude.toFixed(6), lon = point.longitude.toFixed(6);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lon}`)}`;
}
