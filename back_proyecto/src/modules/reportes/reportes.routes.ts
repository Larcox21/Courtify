import { Router } from "express";
import { requiereRol, requiereSesion } from "../auth/index.js";
import * as controlador from "./reportes.controller.js";

export const rutasReportes = Router();

// Solo admin y encargado: el rol "consulta" no ve reportes.
const soloGestion = [requiereSesion, requiereRol("admin", "encargado")];

rutasReportes.get("/admin/reportes/ocupacion", ...soloGestion, controlador.ocupacion);
rutasReportes.get("/admin/reportes/ingresos", ...soloGestion, controlador.ingresos);
rutasReportes.get("/admin/reportes/clientes-frecuentes", ...soloGestion, controlador.clientesFrecuentes);
