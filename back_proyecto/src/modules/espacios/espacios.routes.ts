import { Router } from "express";
import * as controlador from "./espacios.controller.js";

export const rutasEspacios = Router();

rutasEspacios.get("/sedes", controlador.listarSedes);
