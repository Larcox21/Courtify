/**
 * Ayudantes para las pruebas que llaman a la API por HTTP (Supertest), sin levantar un servidor.
 * Las rutas usan la hora real, así que estas pruebas reservan "mañana en México", que siempre es válido.
 */
import request from "supertest";
import { expect } from "vitest";
import app from "../app.js";
import { db } from "../db/conexion.js";
import { sembrarUsuarios, USUARIOS_DEMO, type ContrasenasDemo } from "../db/datos-demo.js";
import { momentoEnMexico, sumarDias } from "./tiempo.js";

export const api = () => request(app);

export const CONTRASENAS_PRUEBA: ContrasenasDemo = {
  admin: "contrasena-admin-prueba",
  encargado: "contrasena-encargado-prueba",
  consulta: "contrasena-consulta-prueba",
};

/** Crea los 3 usuarios demo (admin; encargado de La Bombonera = sede 1; consulta de San Andrés = sede 2). */
export async function crearUsuariosDePrueba(): Promise<void> {
  await sembrarUsuarios(db, CONTRASENAS_PRUEBA);
}

export function mananaEnMexico(): string {
  return sumarDias(momentoEnMexico().fecha, 1);
}

/** La cookie "sesion=..." de una respuesta, lista para mandarla en el encabezado Cookie. */
export function cookieDe(respuesta: request.Response): string {
  const encabezado = respuesta.headers["set-cookie"];
  const cookies = Array.isArray(encabezado) ? encabezado : [encabezado ?? ""];
  const sesion = cookies.find((c) => c.startsWith("sesion="));
  if (!sesion) throw new Error("La respuesta no trae la cookie de sesión");
  return sesion.split(";")[0] ?? "";
}

/** Inicia sesión con el usuario demo de ese rol y devuelve su cookie y su token CSRF. */
export async function iniciarSesionComo(rol: keyof ContrasenasDemo) {
  const respuesta = await api()
    .post("/api/auth/login")
    .send({ correo: USUARIOS_DEMO[rol].correo, password: CONTRASENAS_PRUEBA[rol] });
  expect(respuesta.status).toBe(200);
  return { cookie: cookieDe(respuesta), csrf: String(respuesta.body.csrfToken) };
}

/** Revisa el formato de error común: { error: { codigo, mensaje } }. */
export function esperarError(respuesta: request.Response, estado: number, codigo: string): void {
  expect(respuesta.status).toBe(estado);
  expect(respuesta.body).toMatchObject({ error: { codigo, mensaje: expect.any(String) } });
}
