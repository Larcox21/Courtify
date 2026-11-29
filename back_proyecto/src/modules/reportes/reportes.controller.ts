/** Traduce HTTP ↔ servicio. No tiene reglas del negocio. */
import type { Request, Response } from "express";
import { validar } from "../../shared/validar.js";
import { usuarioDe } from "../auth/index.js";
import { filtrosReporteSchema } from "./reportes.schemas.js";
import * as servicio from "./reportes.service.js";

export async function ocupacion(req: Request, res: Response) {
  res.json(await servicio.ocupacion(usuarioDe(res), validar(filtrosReporteSchema, req.query)));
}

export async function ingresos(req: Request, res: Response) {
  res.json(await servicio.ingresos(usuarioDe(res), validar(filtrosReporteSchema, req.query)));
}

export async function clientesFrecuentes(req: Request, res: Response) {
  res.json(await servicio.clientesFrecuentes(usuarioDe(res), validar(filtrosReporteSchema, req.query)));
}
