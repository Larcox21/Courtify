import { defineConfig } from "drizzle-kit";

// Drizzle Kit solo se usa para GENERAR las migraciones SQL a partir de src/db/schema.ts
// (pnpm db:generate). Para aplicarlas se usa pnpm db:migrate (src/db/migrar.ts).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
});
