/**
 * Freno contra fuerza bruta y spam: cada IP tiene un número máximo de intentos por ventana de tiempo.
 * Pasado el máximo, la API responde 429 hasta que la ventana termina.
 * En IPv6 se cuenta por bloque /64 (ver `grupoDeIp`), para que no baste con cambiar de dirección.
 */
import type { RequestHandler } from "express";
import { demasiadosIntentos } from "../../shared/errores.js";
import { grupoDeIp, ipDelVisitante } from "../../shared/ip.js";
import { sumarIntento } from "./limites.repository.js";

type Limite = { nombre: string; maximo: number; ventanaSegundos: number };

const MINUTO = 60;
const DIA = 24 * 60 * MINUTO;

export const LIMITES = {
  login: { nombre: "login", maximo: 10, ventanaSegundos: 15 * MINUTO },
  // Reservar tiene dos topes: 10 por hora y 20 por día. Sin el diario, una sola IP podría
  // apartar hasta 240 reservas al día (10 cada hora) y llenar todas las canchas.
  reservar: { nombre: "reservar", maximo: 10, ventanaSegundos: 60 * MINUTO },
  reservarDia: { nombre: "reservar-dia", maximo: 20, ventanaSegundos: DIA },
  cancelar: { nombre: "cancelar", maximo: 10, ventanaSegundos: 15 * MINUTO },
} satisfies Record<string, Limite>;

/** Middleware: cuenta el intento de esta IP y corta con 429 si ya pasó del máximo. */
export function limitarIntentos(limite: Limite): RequestHandler {
  return async (req, _res, next) => {
    const conteo = await sumarIntento(`${limite.nombre}:${grupoDeIp(ipDelVisitante(req))}`, limite.ventanaSegundos);
    if (conteo > limite.maximo) {
      throw demasiadosIntentos();
    }
    next();
  };
}
