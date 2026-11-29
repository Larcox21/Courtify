/** Ayudantes comunes para las pruebas que usan la base de pruebas. */
import { sql } from "drizzle-orm";
import { config } from "../../shared/config.js";
import { db } from "../conexion.js";
import { sembrarCatalogo } from "../datos-demo.js";

/**
 * Vacía todas las tablas y vuelve a cargar las sedes y canchas demo.
 * Los ids reinician en 1: los espacios 1-3 son las canchas de La Bombonera (fútbol 7)
 * y los 4-7 los campos de la Liga San Andrés Cholula (fútbol 11).
 */
export async function reiniciarBase(): Promise<void> {
  if (config.entorno !== "test") {
    throw new Error("reiniciarBase() borra datos: solo se puede usar en las pruebas");
  }
  await db.execute(
    sql`TRUNCATE sedes, espacios, reservas, usuarios, sesiones, limites RESTART IDENTITY CASCADE`,
  );
  await sembrarCatalogo(db);
}
