/**
 * Llamadas a la API desde el SERVIDOR de Next.js (componentes de servidor), no desde el navegador.
 * Aquí no hay reenvío de /api: se llama directo a API_URL. Solo sirve para datos públicos
 * que no dependen del visitante (el catálogo de sedes), nunca para el panel ni para reservar.
 */
import createClient from "openapi-fetch";
import { pedir } from "./cliente";
import type { paths } from "./esquema";

const API_URL = (process.env.API_URL ?? "http://localhost:4000").replace(/\/$/, "");

const apiServidor = createClient<paths>({ baseUrl: API_URL });

/** Sedes con su horario y sus canchas. Si la API no responde en 5 s, regresa el error para mostrar otra cosa. */
export function obtenerSedesEnServidor() {
  return pedir(apiServidor.GET("/api/sedes", { signal: AbortSignal.timeout(5000) }));
}
