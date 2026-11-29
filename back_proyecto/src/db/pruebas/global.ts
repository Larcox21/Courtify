/**
 * Corre UNA vez antes de todas las pruebas: aplica las migraciones a la base de pruebas
 * (DATABASE_URL_TEST), así siempre tiene el mismo esquema que la de desarrollo.
 */
export default async function prepararBaseDePruebas(): Promise<void> {
  process.env.NODE_ENV = "test";
  const { migrate } = await import("drizzle-orm/node-postgres/migrator");
  const { db, pool } = await import("../conexion.js");
  try {
    await migrate(db, { migrationsFolder: "src/db/migrations" });
  } finally {
    await pool.end();
  }
}
