/** Único archivo del módulo que consulta la base: sedes y espacios. */
import { and, asc, eq } from "drizzle-orm";
import { db } from "../../db/conexion.js";
import { espacios, sedes } from "../../db/schema.js";

export async function listarSedes() {
  return db.select().from(sedes).orderBy(asc(sedes.id));
}

export async function listarEspaciosActivos() {
  return db.select().from(espacios).where(eq(espacios.activo, true)).orderBy(asc(espacios.id));
}

/** Un espacio activo junto con el horario de su sede, o undefined si no existe. */
export async function buscarEspacioActivoConSede(espacioId: number) {
  const [fila] = await db
    .select({ espacio: espacios, sede: sedes })
    .from(espacios)
    .innerJoin(sedes, eq(sedes.id, espacios.sede_id))
    .where(and(eq(espacios.id, espacioId), eq(espacios.activo, true)));
  return fila;
}
