export function normalizeAirportQuery(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, '').replace(/机场$/, '')
}
