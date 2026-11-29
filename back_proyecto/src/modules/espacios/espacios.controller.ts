/** Traduce HTTP ↔ servicio. No tiene reglas del negocio. */
import type { Request, Response } from "express";
import * as servicio from "./espacios.service.js";

export async function listarSedes(_req: Request, res: Response) {
  res.json(await servicio.listarSedesConEspacios());
}
