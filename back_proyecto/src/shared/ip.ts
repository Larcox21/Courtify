/**
 * IP real del visitante, para los límites de intentos. No se puede falsificar llamando directo a la API:
 *
 * 1. Si la petición viene de nuestra web (reenvío de /api), la web manda la IP del visitante en
 *    `x-ip-visitante` junto con un secreto que solo conocen la web y la API. Solo se cree si el secreto coincide.
 * 2. En Vercel, el encabezado `x-forwarded-for` lo escribe Vercel y borra el que mande el cliente
 *    (lo dice su documentación), así que es confiable.
 * 3. En local se usa la dirección de la conexión.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import type { Request } from "express";
import { config } from "./config.js";

/** Compara dos textos sin revelar por el tiempo de respuesta cuántas letras coinciden. */
export function textosIguales(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function ipDelVisitante(req: Request): string {
  const reenviada = req.get("x-ip-visitante");
  const secreto = req.get("x-reenvio-secreto");
  if (reenviada && secreto && config.secretoReenvio && textosIguales(secreto, config.secretoReenvio)) {
    return reenviada.trim();
  }

  if (config.enVercel) {
    const primera = req.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (primera) return primera;
  }

  return req.socket.remoteAddress ?? "desconocida";
}
