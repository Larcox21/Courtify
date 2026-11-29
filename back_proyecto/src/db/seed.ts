/**
 * Carga los datos demo en la base de DATABASE_URL. Uso: pnpm db:seed (después de pnpm db:migrate).
 * No borra ni duplica nada: carga las sedes solo si no hay sedes, y los usuarios solo si no hay usuarios.
 * Las contraseñas del personal demo salen de DEMO_PASSWORD_ADMIN, DEMO_PASSWORD_ENCARGADO y DEMO_PASSWORD_CONSULTA.
 */
import { count } from "drizzle-orm";
import { z } from "zod";
import { db, pool } from "./conexion.js";
import { USUARIOS_DEMO, sembrarCatalogo, sembrarUsuarios } from "./datos-demo.js";
import { sedes, usuarios } from "./schema.js";

const contrasena = z.string().min(12, "debe tener al menos 12 caracteres");
const esquemaContrasenas = z.object({
  DEMO_PASSWORD_ADMIN: contrasena,
  DEMO_PASSWORD_ENCARGADO: contrasena,
  DEMO_PASSWORD_CONSULTA: contrasena,
});

async function contar(tabla: typeof sedes | typeof usuarios): Promise<number> {
  const [fila] = await db.select({ total: count() }).from(tabla);
  return fila?.total ?? 0;
}

async function main(): Promise<void> {
  if ((await contar(sedes)) > 0) {
    console.log("Ya hay sedes; no se cargó el catálogo.");
  } else {
    await sembrarCatalogo(db);
    console.log("Catálogo demo cargado: 2 sedes y 7 canchas.");
  }

  if ((await contar(usuarios)) > 0) {
    console.log("Ya hay usuarios; no se cargó ninguno.");
    return;
  }
  const variables = esquemaContrasenas.safeParse(process.env);
  if (!variables.success) {
    const detalle = Object.entries(z.flattenError(variables.error).fieldErrors).map(([k, v]) => `${k}: ${v?.join(", ")}`);
    throw new Error(`Faltan las contraseñas del personal demo en el .env:\n  ${detalle.join("\n  ")}`);
  }
  await sembrarUsuarios(db, {
    admin: variables.data.DEMO_PASSWORD_ADMIN,
    encargado: variables.data.DEMO_PASSWORD_ENCARGADO,
    consulta: variables.data.DEMO_PASSWORD_CONSULTA,
  });
  const correos = Object.values(USUARIOS_DEMO).map((u) => `${u.correo} (${u.rol})`);
  console.log(`Usuarios demo creados:\n  ${correos.join("\n  ")}`);
}

main()
  .catch((error: unknown) => {
    console.error("No se pudieron cargar los datos demo:", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
