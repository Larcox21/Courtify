/** Llamadas de la sesión del personal. La cookie de sesión la maneja el navegador solo (HttpOnly). */
import { api, pedir } from "@/lib/api/cliente";
import type { paths } from "@/lib/api/esquema";

type Json<T> = T extends { content: { "application/json": infer C } } ? C : never;

export type Sesion = Json<paths["/api/auth/sesion"]["get"]["responses"][200]>;
export type Usuario = Sesion["usuario"];

export function obtenerSesion() {
  return pedir(api.GET("/api/auth/sesion"));
}

export function iniciarSesion(correo: string, password: string) {
  return pedir(api.POST("/api/auth/login", { body: { correo, password } }));
}

export function cerrarSesion() {
  return pedir(api.POST("/api/auth/logout"));
}
