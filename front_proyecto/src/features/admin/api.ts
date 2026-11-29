/** Llamadas del panel. Todas necesitan sesión; la API filtra por la sede del usuario (salvo el admin). */
import { api, pedir } from "@/lib/api/cliente";
import type { paths } from "@/lib/api/esquema";

type Json<T> = T extends { content: { "application/json": infer C } } ? C : never;
type Respuesta200<P extends keyof paths> = paths[P] extends { get: { responses: { 200: infer R } } } ? Json<R> : never;

export type FiltrosReservas = NonNullable<paths["/api/admin/reservas"]["get"]["parameters"]["query"]>;
export type ReservaPanel = Respuesta200<"/api/admin/reservas">[number];
export type Sede = Respuesta200<"/api/sedes">[number];
export type Ocupacion = Respuesta200<"/api/admin/reportes/ocupacion">;
export type Ingresos = Respuesta200<"/api/admin/reportes/ingresos">;
export type ClientesFrecuentes = Respuesta200<"/api/admin/reportes/clientes-frecuentes">;

/** Periodo y sede de los reportes. Sin fechas, la API usa el mes actual. */
export type FiltrosReporte = { desde?: string; hasta?: string; sede_id?: number };

export function obtenerSedes() {
  return pedir(api.GET("/api/sedes"));
}

export function listarReservas(query: FiltrosReservas) {
  return pedir(api.GET("/api/admin/reservas", { params: { query } }));
}

export function cancelarDesdePanel(id: number) {
  return pedir(api.PATCH("/api/admin/reservas/{id}/cancelar", { params: { path: { id } } }));
}

export function obtenerOcupacion(query: FiltrosReporte) {
  return pedir(api.GET("/api/admin/reportes/ocupacion", { params: { query } }));
}

export function obtenerIngresos(query: FiltrosReporte) {
  return pedir(api.GET("/api/admin/reportes/ingresos", { params: { query } }));
}

export function obtenerClientesFrecuentes(query: FiltrosReporte) {
  return pedir(api.GET("/api/admin/reportes/clientes-frecuentes", { params: { query } }));
}
