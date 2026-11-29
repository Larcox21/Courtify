/**
 * Contraseñas con hash bcrypt: en la base nunca se guarda la contraseña, solo su hash.
 * Se usa bcryptjs (JavaScript puro) para no compilar código nativo en Windows ni en Vercel.
 */
import bcrypt from "bcryptjs";
import { config } from "../../shared/config.js";

export async function hashContrasena(contrasena: string): Promise<string> {
  return bcrypt.hash(contrasena, config.costoBcrypt);
}

export async function verificarContrasena(contrasena: string, hash: string): Promise<boolean> {
  return bcrypt.compare(contrasena, hash);
}

let hashDeRelleno: Promise<string> | undefined;

/**
 * Cuando el correo no existe, se compara igual contra un hash de relleno. Así la respuesta
 * tarda lo mismo y nadie puede adivinar qué correos existen midiendo el tiempo.
 */
export async function gastarTiempoDeVerificacion(contrasena: string): Promise<void> {
  hashDeRelleno ??= hashContrasena("relleno-que-nunca-coincide");
  await bcrypt.compare(contrasena, await hashDeRelleno);
}
