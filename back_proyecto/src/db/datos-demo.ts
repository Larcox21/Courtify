/**
 * Datos DE EJEMPLO de las sedes y canchas (ver PLAN.md §10).
 * Las direcciones, horarios y precios no vienen del negocio real:
 * [PENDIENTE: el alumno confirma con los dueños los datos reales que quieran usar].
 *
 * Los usuarios del personal son ficticios; sus contraseñas vienen de variables de entorno (nunca del código).
 */
import { eq } from "drizzle-orm";
import { hashContrasena } from "../modules/auth/index.js";
import type { BaseDeDatos } from "./conexion.js";
import { espacios, sedes, usuarios } from "./schema.js";

const HORARIO_EJEMPLO = { abre_min: 8 * 60, cierra_min: 22 * 60, bloque_min: 60 }; // 8:00 a 22:00

const SEDES_DEMO = [
  {
    nombre: "La Bombonera",
    direccion: "Puebla, Pue. (dirección de ejemplo)",
    ...HORARIO_EJEMPLO,
    canchas: { tipo: "futbol_7", prefijo: "Cancha", cantidad: 3, precio_hora_centavos: 40_000 }, // $400/h
  },
  {
    nombre: "Liga San Andrés Cholula",
    direccion: "San Andrés Cholula, Pue. (dirección de ejemplo)",
    ...HORARIO_EJEMPLO,
    canchas: { tipo: "futbol_11", prefijo: "Campo", cantidad: 4, precio_hora_centavos: 90_000 }, // $900/h
  },
] as const;

/** Inserta las 2 sedes y sus 7 canchas. Espera una base sin sedes. */
export async function sembrarCatalogo(db: BaseDeDatos): Promise<void> {
  await db.transaction(async (tx) => {
    for (const { canchas, ...sede } of SEDES_DEMO) {
      const [creada] = await tx.insert(sedes).values(sede).returning({ id: sedes.id });
      if (!creada) throw new Error(`No se pudo crear la sede ${sede.nombre}`);

      const filas = Array.from({ length: canchas.cantidad }, (_, i) => ({
        sede_id: creada.id,
        nombre: `${canchas.prefijo} ${i + 1}`,
        tipo: canchas.tipo,
        precio_hora_centavos: canchas.precio_hora_centavos,
      }));
      await tx.insert(espacios).values(filas);
    }
  });
}

/** Un usuario por rol. Los correos usan el dominio reservado ".example": no son de nadie. */
export const USUARIOS_DEMO = {
  admin: { nombre: "Administración (demo)", correo: "admin@reservas.example", rol: "admin", sede: null },
  encargado: { nombre: "Encargado La Bombonera (demo)", correo: "encargado@reservas.example", rol: "encargado", sede: "La Bombonera" },
  consulta: { nombre: "Consulta Liga San Andrés (demo)", correo: "consulta@reservas.example", rol: "consulta", sede: "Liga San Andrés Cholula" },
} as const;

export type ContrasenasDemo = Record<keyof typeof USUARIOS_DEMO, string>;

/** Crea los 3 usuarios demo con el hash de su contraseña. Espera que ya existan las sedes. */
export async function sembrarUsuarios(db: BaseDeDatos, contrasenas: ContrasenasDemo): Promise<void> {
  for (const clave of Object.keys(USUARIOS_DEMO) as (keyof ContrasenasDemo)[]) {
    const usuario = USUARIOS_DEMO[clave];
    let sede_id: number | null = null;
    if (usuario.sede) {
      const [sede] = await db.select({ id: sedes.id }).from(sedes).where(eq(sedes.nombre, usuario.sede));
      if (!sede) throw new Error(`No existe la sede ${usuario.sede}`);
      sede_id = sede.id;
    }
    await db.insert(usuarios).values({
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      sede_id,
      password_hash: await hashContrasena(contrasenas[clave]),
    });
  }
}
