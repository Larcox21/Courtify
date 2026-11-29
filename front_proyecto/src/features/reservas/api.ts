/** Llamadas a la API que usa la parte pública de reservas. */
import { api, pedir } from "@/lib/api/cliente";
import type { paths } from "@/lib/api/esquema";

type Json<T> = T extends { content: { "application/json": infer C } } ? C : never;

export type Sede = Json<paths["/api/sedes"]["get"]["responses"][200]>[number];
export type Cancha = Sede["espacios"][number];
export type Bloque = Json<paths["/api/disponibilidad"]["get"]["responses"][200]>[number];
export type NuevaReserva = Json<paths["/api/reservas"]["post"]["requestBody"]>;
export type ReservaCreada = Json<paths["/api/reservas"]["post"]["responses"][201]>;
export type DatosCancelar = Json<paths["/api/reservas/cancelar"]["post"]["requestBody"]>;

export function obtenerSedes() {
  return pedir(api.GET("/api/sedes"));
}

export function obtenerDisponibilidad(espacio_id: number, fecha: string) {
  return pedir(api.GET("/api/disponibilidad", { params: { query: { espacio_id, fecha } } }));
}

export function crearReserva(datos: NuevaReserva) {
  return pedir(api.POST("/api/reservas", { body: datos }));
}

export function cancelarReserva(datos: DatosCancelar) {
  return pedir(api.POST("/api/reservas/cancelar", { body: datos }));
}
