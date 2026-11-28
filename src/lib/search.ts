/** Quita tildes para comparar nombres con o sin acento. */
function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Búsqueda estilo POS.
 * - Sin `%`: coincidencia parcial (contiene).
 * - Con `%` en los bordes (ej. `%leche`, `arroz%`, `%coca%`): también contiene
 *   el texto (así lo usan muchos POS locales).
 * - Con `%` en medio (ej. `coca%cola`): comodín estilo LIKE.
 */
export function matchesQuery(text: string, query: string): boolean {
  const hay = fold(String(text ?? ""));
  const raw = fold(String(query ?? "").trim());
  if (!raw) return true;

  if (!raw.includes("%")) {
    return hay.includes(raw);
  }

  const stripped = raw.replace(/%+/g, " ").replace(/\s+/g, " ").trim();
  if (!stripped) return true;

  // `%texto`, `texto%` o `%texto%` → buscar por contiene (caso más usado en caja).
  if (/^%*[^%]+%*$/.test(raw)) {
    return hay.includes(stripped);
  }

  // Varios comodines: `a%b%c` → LIKE
  const parts = raw.split("%").map(escapeRegex);
  const pattern = `^${parts.join(".*")}$`;
  try {
    return new RegExp(pattern).test(hay);
  } catch {
    return hay.includes(stripped);
  }
}

/** True si la consulta coincide con alguno de los campos. */
export function matchesAny(
  query: string,
  ...fields: Array<string | number | null | undefined>
): boolean {
  if (!String(query ?? "").trim()) return true;
  return fields.some(field => matchesQuery(String(field ?? ""), query));
}
