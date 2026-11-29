/** Rutas del panel para reservas: traduce HTTP ↔ servicio. No tiene reglas del negocio. */
import type { Request, Response } from "express";
import { validar } from "../../shared/validar.js";
import { usuarioDe } from "../auth/index.js";
import { filtrosPanelSchema, idReservaSchema } from "./reservas.admin.schemas.js";
import * as servicio from "./reservas.admin.service.js";

export async function listar(req: Request, res: Response) {
  res.json(await servicio.listarReservasDelPanel(usuarioDe(res), validar(filtrosPanelSchema, req.query)));
}

export async function cancelar(req: Request, res: Response) {
  const { id } = validar(idReservaSchema, req.params);
  await servicio.cancelarDesdePanel(usuarioDe(res), id);
  res.json({ estado: "cancelada" });
}
