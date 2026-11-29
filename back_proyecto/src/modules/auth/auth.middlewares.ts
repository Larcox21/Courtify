/**
 * Middlewares que protegen las rutas del panel. Se aplican en la API, así que protegen
 * igual si la llamada viene de la web, de Swagger o directa (curl, Postman...).
 */
import type { CookieOptions, RequestHandler, Response } from "express";
import { config } from "../../shared/config.js";
import { prohibido, sinSesion } from "../../shared/errores.js";
import { textosIguales } from "../../shared/ip.js";
import type { Rol, SesionRespuesta, UsuarioSesion } from "./auth.schemas.js";
import { DURACION_SESION_MS, obtenerSesion } from "./auth.service.js";

declare global {
  namespace Express {
    interface Locals {
      sesion?: SesionRespuesta;
    }
  }
}

export const NOMBRE_COOKIE = "sesion";

/** HttpOnly: JavaScript no la puede leer. Secure: solo viaja por HTTPS (o localhost). SameSite: no viaja desde otros sitios. */
export const OPCIONES_COOKIE: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
  maxAge: DURACION_SESION_MS,
};

/** El usuario de la sesión. Úsalo solo en rutas que ya pasaron por `requiereSesion`. */
export function usuarioDe(res: Response): UsuarioSesion {
  if (!res.locals.sesion) throw sinSesion();
  return res.locals.sesion.usuario;
}

/** Corta con 401 si no hay una sesión vigente; si la hay, la deja en `res.locals.sesion`. */
export const requiereSesion: RequestHandler = async (req, res, next) => {
  const token: unknown = req.cookies?.[NOMBRE_COOKIE];
  const sesion = typeof token === "string" ? await obtenerSesion(token) : undefined;
  if (!sesion) {
    throw sinSesion();
  }
  res.locals.sesion = sesion;
  next();
};

/** Corta con 403 si el rol del usuario no está en la lista. Va después de `requiereSesion`. */
export function requiereRol(...roles: Rol[]): RequestHandler {
  return (_req, res, next) => {
    if (!roles.includes(usuarioDe(res).rol)) {
      throw prohibido("Tu rol no permite hacer esto");
    }
    next();
  };
}

/**
 * Si el navegador dice de qué sitio viene la petición (`Origin`), debe ser uno de los nuestros.
 * Así otro sitio no puede mandar peticiones a nombre del usuario.
 */
function exigirOrigenPropio(origen: string | undefined): void {
  if (origen && !config.origenesPermitidos.includes(origen)) {
    throw prohibido("Origen no permitido");
  }
}

export const revisarOrigen: RequestHandler = (req, _res, next) => {
  exigirOrigenPropio(req.get("origin"));
  next();
};

/**
 * Protección CSRF para las rutas del panel que cambian algo: además del `Origin`,
 * la petición debe traer en `X-CSRF-Token` el token de su sesión (otro sitio no lo conoce).
 * Va después de `requiereSesion`.
 */
export const revisarCsrf: RequestHandler = (req, res, next) => {
  exigirOrigenPropio(req.get("origin"));
  const enviado = req.get("x-csrf-token");
  const esperado = res.locals.sesion?.csrfToken;
  if (!enviado || !esperado || !textosIguales(enviado, esperado)) {
    throw prohibido("Falta el token CSRF o no es válido");
  }
  next();
};
