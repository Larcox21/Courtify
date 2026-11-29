/**
 * Contadores de intentos en la tabla `limites`. Viven en la base (no en memoria)
 * porque en Vercel cada petición puede caer en un servidor distinto.
 */
import { sql } from "drizzle-orm";
import { db } from "../../db/conexion.js";
import { limites } from "../../db/schema.js";

/**
 * Suma un intento a `clave` y devuelve cuántos lleva en la ventana actual.
 * Si la ventana ya venció, el conteo vuelve a 1. Todo en UNA consulta, así dos
 * peticiones al mismo tiempo no se pierden ningún intento.
 */
export async function sumarIntento(clave: string, ventanaSegundos: number): Promise<number> {
  const vencida = sql`${limites.ventana_inicio} < now() - make_interval(secs => ${ventanaSegundos})`;
  const [fila] = await db
    .insert(limites)
    .values({ clave, conteo: 1 })
    .onConflictDoUpdate({
      target: limites.clave,
      set: {
        conteo: sql`CASE WHEN ${vencida} THEN 1 ELSE ${limites.conteo} + 1 END`,
        ventana_inicio: sql`CASE WHEN ${vencida} THEN now() ELSE ${limites.ventana_inicio} END`,
      },
    })
    .returning({ conteo: limites.conteo });
  if (!fila) throw new Error("La base no devolvió el conteo");
  return fila.conteo;
}

/** Borra contadores viejos (de hace más de un día) para que la tabla no crezca sin fin. */
export async function borrarLimitesViejos(): Promise<void> {
  await db.delete(limites).where(sql`${limites.ventana_inicio} < now() - interval '1 day'`);
}
