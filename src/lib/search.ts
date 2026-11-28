/** Quita tildes para comparar nombres con o sin acento. */
function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Búsqueda estilo POS: admite comodín `%` (ej. `%leche`, `arroz%`, `%coca%`).
 * Sin `%` busca por coincidencia parcial en el texto.
 */
export function matchesQuery(text: string, query: string): boolean {
  const hay = fold(String(text ?? ""));
  const raw = fold(String(query ?? "").trim());
  if (!raw) return true;
  if (raw.includes("%")) {
    const parts = raw.split("%").map(escapeRegex);
    const pattern = `^${parts.join(".*")}$`;
    try {
      return new RegExp(pattern).test(hay);
    } catch {
      return hay.includes(raw.replace(/%/g, ""));
    }
  }
  return hay.includes(raw);
}

/** True si la consulta coincide con alguno de los campos. */
export function matchesAny(
  query: string,
  ...fields: Array<string | number | null | undefined>
): boolean {
  if (!String(query ?? "").trim()) return true;
  return fields.some(field => matchesQuery(String(field ?? ""), query));
}
