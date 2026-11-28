/** Quita tildes para comparar nombres con o sin acento. */
function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Búsqueda parcial estilo POS.
 * Encuentra el texto en cualquier parte del nombre/código (no hace falta
 * empezar por las primeras letras). El `%` es opcional y se ignora
 * (sirve igual `%leche`, `leche` o `ech`).
 * Varias palabras: deben aparecer todas (ej. "arroz diana").
 */
export function matchesQuery(text: string, query: string): boolean {
  const hay = fold(String(text ?? ""));
  const tokens = fold(String(query ?? ""))
    .replace(/%/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return true;
  return tokens.every(token => hay.includes(token));
}

/** True si la consulta coincide con alguno de los campos. */
export function matchesAny(
  query: string,
  ...fields: Array<string | number | null | undefined>
): boolean {
  if (!String(query ?? "").replace(/%/g, "").trim()) return true;
  return fields.some(field => matchesQuery(String(field ?? ""), query));
}
