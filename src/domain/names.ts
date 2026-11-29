export function normalizeName(name: string): string {
  return name.trim().toLocaleLowerCase("es");
}

export function isNameTaken(name: string, others: { name: string }[]): boolean {
  const normalized = normalizeName(name);
  return others.some((other) => normalizeName(other.name) === normalized);
}
