import { API_URL } from "./config";
import { authHeaders, rememberCsrfToken } from "./auth";

/**
 * Portal Login de Promethixia (inicio de sesión único).
 * En la web se entra solo por el portal: él manda a /sso#token=… y aquí se canjea por la sesión.
 * El POS de escritorio (VITE_ESCRITORIO=1) o una compilación sin VITE_PORTAL_URL siguen con su login propio.
 */
export const PORTAL_URL = (import.meta.env.VITE_PORTAL_URL || "").replace(/\/$/, "");
export const PORTAL_ENABLED = Boolean(PORTAL_URL) && import.meta.env.VITE_ESCRITORIO !== "1";

export const SSO_PATH = "/sso";
export const RECOVER_PATH = "/recuperar";

export function isRecoverPage(): boolean {
  return window.location.pathname === RECOVER_PATH;
}

export function goToPortal(path: "/login" | "/dashboard" | "/logout" = "/dashboard"): void {
  window.location.replace(`${PORTAL_URL}${path}`);
}

// El token es de un solo uso: el canje se hace una vez aunque React arranque dos veces.
let exchange: Promise<string | null> | null = null;

/** Si la página se abrió desde el portal, canjea el token por la sesión. Devuelve el error, o null. */
export function consumeSsoToken(): Promise<string | null> {
  if (!exchange) exchange = runExchange();
  return exchange;
}

async function runExchange(): Promise<string | null> {
  if (!PORTAL_ENABLED || window.location.pathname !== SSO_PATH) return null;
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token") || "";
  // El token es de un solo uso: se quita de la barra de direcciones y del historial de inmediato.
  window.history.replaceState(null, "", "/");
  if (!token) return "El enlace del portal no trae el acceso. Vuelve a entrar desde el portal.";
  try {
    const response = await fetch(`${API_URL}/users/sso`, {
      method: "POST",
      credentials: "include",
      headers: authHeaders({ "Content-Type": "application/json" }, "POST"),
      body: JSON.stringify({ token }),
    });
    const data = (await response.json().catch(() => ({}))) as { detail?: unknown; csrf_token?: string };
    if (!response.ok) {
      return typeof data.detail === "string" ? data.detail : "No pudimos abrir el POS desde el portal.";
    }
    rememberCsrfToken(data.csrf_token);
    return null;
  } catch {
    return "No hay conexión con el servidor del POS. Intenta de nuevo en un momento.";
  }
}
