import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { config } from "../shared/config.js";
import * as schema from "./schema.js";

// Un solo pool de conexiones para toda la API. En producción, DATABASE_URL es la cadena
// "con pool" de Neon (la que lleva -pooler en el host).
export const pool = new Pool({ connectionString: config.urlBaseDeDatos });

export const db = drizzle({ client: pool, schema });

export type BaseDeDatos = typeof db;
