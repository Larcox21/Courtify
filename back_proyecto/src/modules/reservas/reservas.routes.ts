import { Router } from "express";
import { LIMITES, limitarIntentos, requiereRol, requiereSesion, revisarCsrf } from "../auth/index.js";
import * as controladorPanel from "./reservas.admin.controller.js";
import * as controlador from "./reservas.controller.js";

export const rutasReservas = Router();

// Públicas: el cliente no tiene cuenta. Reservar y cancelar tienen límite de intentos por IP.
rutasReservas.get("/disponibilidad", controlador.disponibilidad);
rutasReservas.post(
  "/reservas",
  limitarIntentos(LIMITES.reservar),
  limitarIntentos(LIMITES.reservarDia),
  controlador.crear,
);
rutasReservas.post("/reservas/cancelar", limitarIntentos(LIMITES.cancelar), controlador.cancelar);

// Panel: exigen sesión en la API (también desde Swagger o con llamadas directas).
rutasReservas.get("/admin/reservas", requiereSesion, requiereRol("admin", "encargado", "consulta"), controladorPanel.listar);
rutasReservas.patch(
  "/admin/reservas/:id/cancelar",
  requiereSesion,
  requiereRol("admin", "encargado"),
  revisarCsrf,
  controladorPanel.cancelar,
);
