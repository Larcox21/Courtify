import { Router } from "express";
import * as controlador from "./auth.controller.js";
import { requiereSesion, revisarCsrf, revisarOrigen } from "./auth.middlewares.js";
import { LIMITES, limitarIntentos } from "./limites.js";

export const rutasAuth = Router();

rutasAuth.post("/auth/login", revisarOrigen, limitarIntentos(LIMITES.login), controlador.login);
rutasAuth.post("/auth/logout", requiereSesion, revisarCsrf, controlador.logout);
rutasAuth.get("/auth/sesion", requiereSesion, controlador.sesion);
