/** Rutas públicas de reservas: traduce HTTP ↔ servicio. No tiene reglas del negocio. */
import type { Request, Response } from "express";
import { validar } from "../../shared/validar.js";
import { cancelarReservaSchema, crearReservaSchema, disponibilidadSchema } from "./reservas.schemas.js";
import * as servicio from "./reservas.service.js";

export async function disponibilidad(req: Request, res: Response) {
  res.json(await servicio.obtenerDisponibilidad(validar(disponibilidadSchema, req.query)));
}

export async function crear(req: Request, res: Response) {
  res.status(201).json(await servicio.crearReserva(validar(crearReservaSchema, req.body)));
}

export async function cancelar(req: Request, res: Response) {
  await servicio.cancelarConCodigo(validar(cancelarReservaSchema, req.body));
  res.json({ estado: "cancelada" });
}
