/** Único archivo del módulo que consulta las tablas `usuarios` y `sesiones`. */
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "../../db/conexion.js";
import { sedes, sesiones, usuarios } from "../../db/schema.js";

const columnasUsuario = {
  id: usuarios.id,
  nombre: usuarios.nombre,
  correo: usuarios.correo,
  rol: usuarios.rol,
  sede_id: usuarios.sede_id,
  sede_nombre: sedes.nombre,
};

export async function buscarUsuarioActivoPorCorreo(correo: string) {
  const [fila] = await db
    .select({ ...columnasUsuario, password_hash: usuarios.password_hash })
    .from(usuarios)
    .leftJoin(sedes, eq(sedes.id, usuarios.sede_id))
    .where(and(eq(usuarios.correo, correo), eq(usuarios.activo, true)));
  return fila;
}

export async function crearSesion(valores: { usuario_id: number; token_hash: string; csrf_token: string; expira_en: Date }) {
  await db.insert(sesiones).values(valores);
}

/** La sesión con ese token, solo si no ha vencido y el usuario sigue activo. */
export async function buscarSesionVigente(tokenHash: string) {
  const [fila] = await db
    .select({ ...columnasUsuario, csrf_token: sesiones.csrf_token })
    .from(sesiones)
    .innerJoin(usuarios, eq(usuarios.id, sesiones.usuario_id))
    .leftJoin(sedes, eq(sedes.id, usuarios.sede_id))
    .where(and(eq(sesiones.token_hash, tokenHash), gt(sesiones.expira_en, sql`now()`), eq(usuarios.activo, true)));
  return fila;
}

export async function borrarSesion(tokenHash: string): Promise<void> {
  await db.delete(sesiones).where(eq(sesiones.token_hash, tokenHash));
}

export async function borrarSesionesVencidas(): Promise<void> {
  await db.delete(sesiones).where(lt(sesiones.expira_en, sql`now()`));
}
