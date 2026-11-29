/** Traduce HTTP ↔ servicio. No tiene reglas del negocio: valida, llama al servicio y responde. */
import type { Request, Response } from "express";
import { validar } from "../../shared/validar.js";
import { NOMBRE_COOKIE, OPCIONES_COOKIE } from "./auth.middlewares.js";
import { loginSchema, type SesionRespuesta } from "./auth.schemas.js";
import * as servicio from "./auth.service.js";

export async function login(req: Request, res: Response<SesionRespuesta>) {
  const { token, usuario, csrfToken } = await servicio.iniciarSesion(validar(loginSchema, req.body));
  res.cookie(NOMBRE_COOKIE, token, OPCIONES_COOKIE);
  res.json({ usuario, csrfToken });
}

export async function logout(req: Request, res: Response) {
  const token: unknown = req.cookies?.[NOMBRE_COOKIE];
  if (typeof token === "string") await servicio.cerrarSesion(token);
  const { maxAge: _maxAge, ...opciones } = OPCIONES_COOKIE;
  res.clearCookie(NOMBRE_COOKIE, opciones);
  res.status(204).end();
}

export function sesion(_req: Request, res: Response<SesionRespuesta | undefined>) {
  res.json(res.locals.sesion);
}
