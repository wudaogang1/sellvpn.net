export function normalizeAirportQuery(value: string): string {
  const query = value.normalize('NFKC').toLowerCase().replace(/\s+/g, '').replace(/机场$/, '')
  return query === 'xx云' ? 'xxyun' : query
}
