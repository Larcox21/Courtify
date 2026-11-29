/**
 * Error que la API sabe explicar al cliente.
 * `estado` es el código HTTP y `codigo` un nombre fijo que el front puede revisar.
 * El manejador de errores (manejador-errores.ts) lo convierte en
 * { "error": { "codigo": "...", "mensaje": "..." } }.
 */
export class ErrorApp extends Error {
  readonly estado: number;
  readonly codigo: string;
  readonly detalles: unknown;

  constructor(estado: number, codigo: string, mensaje: string, detalles?: unknown) {
    super(mensaje);
    this.name = "ErrorApp";
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

export function datosInvalidos(mensaje: string, detalles?: unknown): ErrorApp {
  return new ErrorApp(400, "DATOS_INVALIDOS", mensaje, detalles);
}

export function noEncontrado(mensaje: string): ErrorApp {
  return new ErrorApp(404, "NO_ENCONTRADO", mensaje);
}

export function sinSesion(mensaje = "Inicia sesión para continuar"): ErrorApp {
  return new ErrorApp(401, "SIN_SESION", mensaje);
}

export function prohibido(mensaje = "No tienes permiso para hacer esto"): ErrorApp {
  return new ErrorApp(403, "PROHIBIDO", mensaje);
}

export function demasiadosIntentos(): ErrorApp {
  return new ErrorApp(429, "DEMASIADOS_INTENTOS", "Demasiados intentos. Espera unos minutos y vuelve a probar.");
}

/** Código de PostgreSQL cuando una restricción EXCLUDE rechaza la fila (aquí: un empalme). */
const PG_VIOLACION_EXCLUSION = "23P01";

/**
 * Indica si el error vino de la restricción EXCLUDE de la base de datos.
 * Drizzle envuelve el error del driver en `cause`, así que revisamos ambos niveles.
 */
export function esViolacionDeExclusion(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if ("code" in error && error.code === PG_VIOLACION_EXCLUSION) return true;
  return esViolacionDeExclusion(error.cause);
}
