/** Reglas de qué sede puede ver o tocar cada usuario del personal. */
import { prohibido } from "../../shared/errores.js";
import type { UsuarioSesion } from "./auth.schemas.js";

/**
 * Sede por la que se filtra una consulta del panel:
 * - admin: la que pidió (o todas, si no pidió ninguna).
 * - encargado y consulta: SIEMPRE la suya, aunque pidan otra en la URL.
 */
export function sedeVisible(usuario: UsuarioSesion, sedePedida?: number): number | undefined {
  if (usuario.rol === "admin") return sedePedida;
  if (!usuario.sede) throw prohibido("Tu usuario no tiene sede asignada");
  return usuario.sede.id;
}

/** Lanza 403 si el usuario no es admin y la sede no es la suya. */
export function exigirMismaSede(usuario: UsuarioSesion, sedeId: number): void {
  if (usuario.rol !== "admin" && usuario.sede?.id !== sedeId) {
    throw prohibido("Esta reserva es de otra sede");
  }
}
