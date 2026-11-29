/**
 * Código de reserva que el cliente usa para cancelar, p. ej. "K7QM-3XPA".
 * Se muestra UNA sola vez; en la base solo se guarda su hash (como con las contraseñas),
 * así que ni quien vea la base puede saber el código.
 */
import { createHash, randomBytes } from "node:crypto";

// 32 caracteres sin los que se confunden (0/O, 1/I): cada byte aleatorio elige uno de forma pareja.
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LONGITUD = 8;

export function generarCodigo(): string {
  const bytes = randomBytes(LONGITUD);
  const letras = Array.from(bytes, (byte) => ALFABETO[byte % ALFABETO.length]).join("");
  return `${letras.slice(0, 4)}-${letras.slice(4)}`;
}

/** Hash SHA-256 del código. Ignora mayúsculas, espacios y guiones: "k7qm 3xpa" = "K7QM-3XPA". */
export function hashDeCodigo(codigo: string): string {
  const normalizado = codigo.toUpperCase().replace(/[\s-]/g, "");
  return createHash("sha256").update(normalizado).digest("hex");
}
