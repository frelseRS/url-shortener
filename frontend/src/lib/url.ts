export function normalizeAndValidateUrl(input: string): string {
  const raw = input.trim()
  let u: URL
  try {
    u = new URL(raw)
  } catch {
    throw new Error('Inserisca un URL valido (es: https://example.com).')
  }

  const scheme = u.protocol.toLowerCase()
  if (scheme !== 'http:' && scheme !== 'https:') {
    throw new Error('Sono accettati solo URL http/https.')
  }
  if (!u.hostname) {
    throw new Error('Host mancante nell’URL.')
  }
  return u.toString()
}