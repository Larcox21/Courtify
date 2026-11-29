/** Único archivo del módulo que consulta la tabla de reservas. Drizzle siempre usa consultas parametrizadas. */
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "../../db/conexion.js";
import { reservas } from "../../db/schema.js";

export type NuevaReserva = typeof reservas.$inferInsert;

/** Rangos ocupados (solo horas, sin datos del cliente) de un espacio en una fecha. */
export async function listarRangosActivos(espacioId: number, fecha: string) {
  return db
    .select({ inicio_min: reservas.inicio_min, fin_min: reservas.fin_min })
    .from(reservas)
    .where(and(eq(reservas.espacio_id, espacioId), eq(reservas.fecha, fecha), eq(reservas.estado, "activa")))
    .orderBy(asc(reservas.inicio_min));
}

/**
 * Guarda la reserva en UN solo paso. No se revisa antes si hay empalme: si lo hay,
 * la restricción EXCLUDE de la base rechaza el INSERT (error 23P01), incluso si llegan
 * dos solicitudes al mismo tiempo.
 */
export async function insertarReserva(valores: NuevaReserva) {
  const [creada] = await db.insert(reservas).values(valores).returning({ id: reservas.id });
  if (!creada) throw new Error("La base no devolvió la reserva creada");
  return creada;
}

export async function buscarPorCodigoHash(codigoHash: string) {
  const [fila] = await db
    .select({
      id: reservas.id,
      cliente_correo: reservas.cliente_correo,
      fecha: reservas.fecha,
      inicio_min: reservas.inicio_min,
      estado: reservas.estado,
    })
    .from(reservas)
    .where(eq(reservas.codigo_hash, codigoHash));
  return fila;
}

/**
 * Marca la reserva como cancelada solo si sigue activa (todo en un paso, así dos
 * cancelaciones al mismo tiempo no chocan). Devuelve false si ya estaba cancelada.
 */
export async function marcarCancelada(id: number): Promise<boolean> {
  const filas = await db
    .update(reservas)
    .set({ estado: "cancelada", cancelada_en: sql`now()` })
    .where(and(eq(reservas.id, id), eq(reservas.estado, "activa")))
    .returning({ id: reservas.id });
  return filas.length > 0;
}
