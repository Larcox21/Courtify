/**
 * Convierte cualquier error en una respuesta con el mismo formato en toda la API:
 * { "error": { "codigo": "...", "mensaje": "...", "detalles"?: ... } }
 * Los errores inesperados responden 500 sin detalles internos (se anotan solo en el log).
 */
import type { ErrorRequestHandler, RequestHandler } from "express";
import { ErrorApp } from "./errores.js";

export const rutaNoEncontrada: RequestHandler = (_req, _res, next) => {
  next(new ErrorApp(404, "RUTA_NO_ENCONTRADA", "Esa ruta no existe"));
};

/** Errores que lanza express.json() al leer el cuerpo (traen `type` y `status`). */
function esErrorDelCuerpo(error: unknown): error is { type: string; status: number } {
  return typeof error === "object" && error !== null && "type" in error && "status" in error;
}

export const manejadorDeErrores: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof ErrorApp) {
    const cuerpo: Record<string, unknown> = { codigo: error.codigo, mensaje: error.message };
    if (error.detalles !== undefined) cuerpo.detalles = error.detalles;
    res.status(error.estado).json({ error: cuerpo });
    return;
  }

  if (esErrorDelCuerpo(error) && error.type === "entity.parse.failed") {
    res.status(400).json({ error: { codigo: "DATOS_INVALIDOS", mensaje: "El cuerpo no es un JSON válido" } });
    return;
  }
  if (esErrorDelCuerpo(error) && error.type === "entity.too.large") {
    res.status(413).json({ error: { codigo: "DEMASIADO_GRANDE", mensaje: "El cuerpo es demasiado grande" } });
    return;
  }
  // Otros problemas al leer el cuerpo (charset o compresión que no aceptamos, envío cortado): es culpa
  // de la petición, no del servidor, así que se responde con su código 4xx y no con un 500.
  if (esErrorDelCuerpo(error) && error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ error: { codigo: "DATOS_INVALIDOS", mensaje: "No se pudo leer el cuerpo de la petición" } });
    return;
  }

  console.error("Error inesperado:", error);
  res.status(500).json({ error: { codigo: "ERROR_INTERNO", mensaje: "Ocurrió un error inesperado" } });
};
