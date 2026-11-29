/**
 * Carga los datos demo en la base de DATABASE_URL. Uso: pnpm db:seed (después de pnpm db:migrate).
 * Si ya hay sedes no hace nada, para no duplicar ni borrar datos.
 */
import { count } from "drizzle-orm";
import { db, pool } from "./conexion.js";
import { sembrarCatalogo } from "./datos-demo.js";
import { sedes } from "./schema.js";

async function main(): Promise<void> {
  const [fila] = await db.select({ total: count() }).from(sedes);
  if (fila && fila.total > 0) {
    console.log(`Ya hay ${fila.total} sedes; no se cargó nada.`);
    return;
  }
  await sembrarCatalogo(db);
  console.log("Datos demo cargados: 2 sedes y 7 canchas.");
}

main()
  .catch((error: unknown) => {
    console.error("No se pudieron cargar los datos demo:", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
