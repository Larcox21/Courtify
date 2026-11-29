/** Único archivo del módulo que consulta la tabla de reservas. Drizzle siempre usa consultas parametrizadas. */
import { and, asc, eq, gte, lte, sql, type SQL } from "drizzle-orm";
import { db } from "../../db/conexion.js";
import { espacios, reservas, sedes } from "../../db/schema.js";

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

// ---- Panel del personal ----

export type FiltrosReservas = {
  desde?: string;
  hasta?: string;
  sede_id?: number;
  espacio_id?: number;
  estado?: "activa" | "cancelada";
};

/** Reservas con los datos del cliente, para el panel (solo personal con sesión). Máximo 500. */
export async function listarParaPanel(filtros: FiltrosReservas) {
  const condiciones: SQL[] = [];
  if (filtros.desde) condiciones.push(gte(reservas.fecha, filtros.desde));
  if (filtros.hasta) condiciones.push(lte(reservas.fecha, filtros.hasta));
  if (filtros.sede_id) condiciones.push(eq(espacios.sede_id, filtros.sede_id));
  if (filtros.espacio_id) condiciones.push(eq(reservas.espacio_id, filtros.espacio_id));
  if (filtros.estado) condiciones.push(eq(reservas.estado, filtros.estado));

  return db
    .select({
      id: reservas.id,
      fecha: reservas.fecha,
      inicio_min: reservas.inicio_min,
      fin_min: reservas.fin_min,
      estado: reservas.estado,
      cliente_nombre: reservas.cliente_nombre,
      cliente_correo: reservas.cliente_correo,
      cliente_telefono: reservas.cliente_telefono,
      total_centavos: reservas.total_centavos,
      anticipo_centavos: reservas.anticipo_centavos,
      creada_en: reservas.creada_en,
      cancelada_en: reservas.cancelada_en,
      espacio: { id: espacios.id, nombre: espacios.nombre },
      sede: { id: sedes.id, nombre: sedes.nombre },
    })
    .from(reservas)
    .innerJoin(espacios, eq(espacios.id, reservas.espacio_id))
    .innerJoin(sedes, eq(sedes.id, espacios.sede_id))
    .where(and(...condiciones))
    .orderBy(asc(reservas.fecha), asc(reservas.inicio_min), asc(reservas.id))
    .limit(500);
}

/** Estado de una reserva y la sede a la que pertenece (para revisar permisos). */
export async function buscarEstadoYSede(id: number) {
  const [fila] = await db
    .select({ id: reservas.id, estado: reservas.estado, sede_id: espacios.sede_id })
    .from(reservas)
    .innerJoin(espacios, eq(espacios.id, reservas.espacio_id))
    .where(eq(reservas.id, id));
  return fila;
}
