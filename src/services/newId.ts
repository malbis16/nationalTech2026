/** Identificador local. No usa crypto.randomUUID porque falta en páginas sin HTTPS. */
export function newId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}
