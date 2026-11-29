/**
 * Freno contra fuerza bruta y spam: cada IP tiene un número máximo de intentos por ventana de tiempo.
 * Pasado el máximo, la API responde 429 hasta que la ventana termina.
 */
import type { RequestHandler } from "express";
import { demasiadosIntentos } from "../../shared/errores.js";
import { ipDelVisitante } from "../../shared/ip.js";
import { sumarIntento } from "./limites.repository.js";

type Limite = { nombre: string; maximo: number; ventanaSegundos: number };

const MINUTO = 60;

export const LIMITES = {
  login: { nombre: "login", maximo: 10, ventanaSegundos: 15 * MINUTO },
  reservar: { nombre: "reservar", maximo: 10, ventanaSegundos: 60 * MINUTO },
  cancelar: { nombre: "cancelar", maximo: 10, ventanaSegundos: 15 * MINUTO },
} satisfies Record<string, Limite>;

/** Middleware: cuenta el intento de esta IP y corta con 429 si ya pasó del máximo. */
export function limitarIntentos(limite: Limite): RequestHandler {
  return async (req, _res, next) => {
    const conteo = await sumarIntento(`${limite.nombre}:${ipDelVisitante(req)}`, limite.ventanaSegundos);
    if (conteo > limite.maximo) {
      throw demasiadosIntentos();
    }
    next();
  };
}
