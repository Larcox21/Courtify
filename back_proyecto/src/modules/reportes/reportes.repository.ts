/**
 * Único archivo del módulo que consulta la base. Solo LEE las tablas de reservas, espacios y sedes.
 * Cuenta solo las reservas activas: una cancelada no ocupa la cancha ni deja dinero.
 */
import { and, asc, count, desc, eq, gte, lte, sql, type SQL, type SQLWrapper } from "drizzle-orm";
import { db } from "../../db/conexion.js";
import { espacios, reservas, sedes } from "../../db/schema.js";

export type Rango = { desde: string; hasta: string; sede_id?: number };

/** Reservas activas en el rango (y en la sede, si se indica). */
function condicionesDe(rango: Rango): SQL | undefined {
  const condiciones = [
    eq(reservas.estado, "activa"),
    gte(reservas.fecha, rango.desde),
    lte(reservas.fecha, rango.hasta),
  ];
  if (rango.sede_id) condiciones.push(eq(espacios.sede_id, rango.sede_id));
  return and(...condiciones);
}

/** Suma de una columna de enteros como número (Postgres devuelve las sumas como texto). */
const sumaEntera = (columna: SQLWrapper) =>
  sql<number>`coalesce(sum(${columna}), 0)::int`.mapWith(Number);

/** Canchas activas con los minutos que abre su sede cada día. */
export async function espaciosConHorario(sedeId?: number) {
  return db
    .select({
      espacio_id: espacios.id,
      espacio: espacios.nombre,
      sede: sedes.nombre,
      minutos_por_dia: sql<number>`${sedes.cierra_min} - ${sedes.abre_min}`.mapWith(Number),
    })
    .from(espacios)
    .innerJoin(sedes, eq(sedes.id, espacios.sede_id))
    .where(and(eq(espacios.activo, true), sedeId ? eq(espacios.sede_id, sedeId) : undefined))
    .orderBy(asc(espacios.id));
}

/**
 * Minutos reservados por cancha y por día. Solo de canchas activas, igual que `espaciosConHorario`:
 * si se contaran las inactivas, la ocupación por día podría pasar del 100 %.
 */
export async function minutosReservados(rango: Rango) {
  return db
    .select({
      espacio_id: reservas.espacio_id,
      fecha: reservas.fecha,
      minutos: sumaEntera(sql`${reservas.fin_min} - ${reservas.inicio_min}`),
    })
    .from(reservas)
    .innerJoin(espacios, eq(espacios.id, reservas.espacio_id))
    .where(and(condicionesDe(rango), eq(espacios.activo, true)))
    .groupBy(reservas.espacio_id, reservas.fecha);
}

/** Número de reservas, total y anticipo (simulado) por sede. */
export async function ingresosPorSede(rango: Rango) {
  return db
    .select({
      sede_id: sedes.id,
      sede: sedes.nombre,
      reservas: count(),
      total_centavos: sumaEntera(reservas.total_centavos),
      anticipo_centavos: sumaEntera(reservas.anticipo_centavos),
    })
    .from(reservas)
    .innerJoin(espacios, eq(espacios.id, reservas.espacio_id))
    .innerJoin(sedes, eq(sedes.id, espacios.sede_id))
    .where(condicionesDe(rango))
    .groupBy(sedes.id, sedes.nombre)
    .orderBy(asc(sedes.id));
}

/** Clientes agrupados por correo (el cliente no tiene cuenta), de más a menos reservas. Máximo 50. */
export async function clientesFrecuentes(rango: Rango) {
  const reservasDelCliente = count();
  const ultimaFecha = sql<string>`max(${reservas.fecha})::text`;
  return db
    .select({
      cliente_correo: reservas.cliente_correo,
      // El nombre de su reserva más reciente.
      cliente_nombre: sql<string>`(array_agg(${reservas.cliente_nombre} ORDER BY ${reservas.fecha} DESC))[1]`,
      reservas: reservasDelCliente,
      total_centavos: sumaEntera(reservas.total_centavos),
      ultima_fecha: ultimaFecha,
    })
    .from(reservas)
    .innerJoin(espacios, eq(espacios.id, reservas.espacio_id))
    .where(condicionesDe(rango))
    .groupBy(reservas.cliente_correo)
    .orderBy(desc(reservasDelCliente), desc(ultimaFecha), asc(reservas.cliente_correo))
    .limit(50);
}
