import { attachDatabasePool } from "@vercel/functions";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { config } from "../shared/config.js";
import * as schema from "./schema.js";

// Un solo pool de conexiones para toda la API. En producción, DATABASE_URL es la cadena
// "con pool" de Neon (la que lleva -pooler en el host).
export const pool = new Pool({ connectionString: config.urlBaseDeDatos });

// En Vercel la función se "duerme" entre peticiones: esto cierra a tiempo las conexiones
// que quedaron sin usar (recomendación de la documentación de Vercel).
if (config.enVercel) {
  attachDatabasePool(pool);
}

export const db = drizzle({ client: pool, schema });

export type BaseDeDatos = typeof db;

/** Hace una consulta mínima para comprobar que la base responde (GET /api/salud). */
export async function comprobarConexion(): Promise<void> {
  await db.execute(sql`SELECT 1`);
}
