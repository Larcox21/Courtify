/**
 * Aplica las migraciones SQL pendientes de src/db/migrations a la base de DATABASE_URL.
 * Uso: pnpm db:migrate. Drizzle anota en la tabla drizzle.__drizzle_migrations cuáles ya corrió,
 * así que se puede ejecutar varias veces sin repetir nada.
 */
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "./conexion.js";

async function main(): Promise<void> {
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  console.log("Migraciones aplicadas.");
}

main()
  .catch((error: unknown) => {
    console.error("No se pudieron aplicar las migraciones:", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
