/**
 * Cliente de la API. Usa los tipos generados del OpenAPI (esquema.d.ts), así que si la ruta,
 * los parámetros o la respuesta no coinciden con la API, TypeScript marca el error al compilar.
 *
 * El navegador llama a "/api/..." en el mismo dominio de la web; Next.js lo reenvía a la API.
 */
import createClient, { type Middleware } from "openapi-fetch";
import type { components, paths } from "./esquema";

export type ErrorApi = components["schemas"]["Error"]["error"];

/** Token CSRF de la sesión del personal. Vive solo en memoria (no en localStorage). */
let tokenCsrf: string | null = null;

export function fijarTokenCsrf(token: string | null) {
  tokenCsrf = token;
}

// En cada petición que cambia algo (POST, PATCH, DELETE) se manda el token CSRF si hay sesión.
const enviarCsrf: Middleware = {
  onRequest({ request }) {
    if (tokenCsrf && request.method !== "GET") {
      request.headers.set("X-CSRF-Token", tokenCsrf);
    }
    return request;
  },
};

export const api = createClient<paths>({ baseUrl: "" });
api.use(enviarCsrf);

/** Resultado de una llamada: o los datos, o un error ya listo para mostrar. */
export type Resultado<T> =
  | { ok: true; datos: T }
  | ({ ok: false; estado: number } & ErrorApi);

type RespuestaApi<T> = { data?: T; error?: unknown; response: Response };

/**
 * Espera la llamada y la convierte en un Resultado. Así cada pantalla maneja igual los errores,
 * incluido el caso sin conexión (estado 0).
 */
export async function pedir<T>(llamada: Promise<RespuestaApi<T>>): Promise<Resultado<T>> {
  try {
    const { data, error, response } = await llamada;
    if (response.ok) {
      return { ok: true, datos: data as T };
    }
    const cuerpo = (error ?? {}) as Partial<components["schemas"]["Error"]>;
    return {
      ok: false,
      estado: response.status,
      codigo: cuerpo.error?.codigo ?? "ERROR",
      mensaje: cuerpo.error?.mensaje ?? "Algo salió mal. Intenta de nuevo.",
      detalles: cuerpo.error?.detalles,
    };
  } catch {
    return {
      ok: false,
      estado: 0,
      codigo: "SIN_CONEXION",
      mensaje: "No hay conexión con el servidor. Revisa tu Internet e intenta de nuevo.",
    };
  }
}
