import { existsSync } from "node:fs";
import { z } from "zod";

// En local las variables vienen del archivo .env. En Vercel se configuran en el panel.
// Las variables que ya existan en el sistema tienen prioridad sobre las del archivo.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const esquemaEntorno = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1).optional(),
  DATABASE_URL_TEST: z.string().min(1).optional(),
});

const entorno = esquemaEntorno.parse(process.env);

/** Elige la base de datos: la de pruebas cuando corre Vitest y la normal en los demás casos. */
function elegirUrlBaseDeDatos(): string {
  if (entorno.NODE_ENV !== "test") {
    if (!entorno.DATABASE_URL) {
      throw new Error("Falta la variable DATABASE_URL (revisa tu archivo .env)");
    }
    return entorno.DATABASE_URL;
  }

  if (!entorno.DATABASE_URL_TEST) {
    throw new Error("Falta la variable DATABASE_URL_TEST para las pruebas (revisa tu archivo .env)");
  }
  // Seguro: las pruebas borran datos, así que nunca deben usar la base de desarrollo.
  if (entorno.DATABASE_URL_TEST === entorno.DATABASE_URL) {
    throw new Error("DATABASE_URL_TEST debe ser una base distinta de DATABASE_URL");
  }
  return entorno.DATABASE_URL_TEST;
}

export const config = {
  entorno: entorno.NODE_ENV,
  urlBaseDeDatos: elegirUrlBaseDeDatos(),
};
