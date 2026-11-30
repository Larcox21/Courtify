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
import { isIPv4, isIPv6 } from "node:net";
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

/**
 * Con qué "nombre" se cuentan los intentos de una IP en los límites.
 * - IPv4 (y la forma "::ffff:1.2.3.4"): la dirección tal cual.
 * - IPv6: solo los primeros 4 grupos (el bloque /64). A una casa o a un celular se le suele dar
 *   un bloque /64 completo, así que podría cambiar de dirección cada intento y saltarse el límite.
 * - Cualquier otro texto: tal cual.
 */
export function grupoDeIp(ip: string): string {
  const sinZona = ip.split("%")[0] ?? ip; // "fe80::1%eth0" → "fe80::1"
  const ipv4Mapeada = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(sinZona)?.[1];
  if (ipv4Mapeada && isIPv4(ipv4Mapeada)) return ipv4Mapeada;
  if (!isIPv6(sinZona)) return ip;

  // "::" significa "varios grupos de ceros": se rellenan para tener los 8 grupos.
  const [antes = "", despues] = sinZona.split("::");
  const grupos = (texto: string) => (texto ? texto.split(":") : []);
  const izquierda = grupos(antes);
  const derecha = despues === undefined ? [] : grupos(despues);
  const cuenta = (lista: string[]) => lista.reduce((total, g) => total + (g.includes(".") ? 2 : 1), 0);
  const ceros = Array<string>(8 - cuenta(izquierda) - cuenta(derecha)).fill("0");
  const prefijo = [...izquierda, ...ceros, ...derecha].slice(0, 4).map((g) => Number.parseInt(g, 16).toString(16));
  return `${prefijo.join(":")}::/64`;
}
