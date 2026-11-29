/**
 * Iniciar, revisar y cerrar sesión. El token de sesión es aleatorio, viaja en una cookie
 * HttpOnly y en la base solo se guarda su hash (si alguien ve la base, no puede usar las sesiones).
 */
import { createHash, randomBytes } from "node:crypto";
import { ErrorApp } from "../../shared/errores.js";
import * as repositorio from "./auth.repository.js";
import { gastarTiempoDeVerificacion, verificarContrasena } from "./contrasenas.js";
import { borrarLimitesViejos } from "./limites.repository.js";
import { ROLES, type LoginEntrada, type Rol, type SesionRespuesta, type UsuarioSesion } from "./auth.schemas.js";

export const DURACION_SESION_MS = 8 * 60 * 60 * 1000; // 8 horas

const tokenAleatorio = () => randomBytes(32).toString("base64url");
const hashDeToken = (token: string) => createHash("sha256").update(token).digest("hex");

type FilaUsuario = { id: number; nombre: string; correo: string; rol: string; sede_id: number | null; sede_nombre: string | null };

function aUsuarioSesion(fila: FilaUsuario): UsuarioSesion {
  const rol = ROLES.find((r): r is Rol => r === fila.rol);
  if (!rol) throw new Error(`Rol desconocido en la base: ${fila.rol}`);
  return {
    id: fila.id,
    nombre: fila.nombre,
    correo: fila.correo,
    rol,
    sede: fila.sede_id !== null && fila.sede_nombre !== null ? { id: fila.sede_id, nombre: fila.sede_nombre } : null,
  };
}

export type SesionIniciada = SesionRespuesta & { token: string; expira_en: Date };

/** Revisa correo y contraseña. Si algo no coincide, el mensaje es el mismo (no dice cuál falló). */
export async function iniciarSesion(entrada: LoginEntrada): Promise<SesionIniciada> {
  const usuario = await repositorio.buscarUsuarioActivoPorCorreo(entrada.correo);
  let valida = false;
  if (usuario) {
    valida = await verificarContrasena(entrada.password, usuario.password_hash);
  } else {
    await gastarTiempoDeVerificacion(entrada.password);
  }
  if (!usuario || !valida) {
    throw new ErrorApp(401, "CREDENCIALES_INVALIDAS", "Correo o contraseña incorrectos");
  }

  // Limpieza de paso: así las tablas de sesiones y límites no crecen sin fin.
  await Promise.all([repositorio.borrarSesionesVencidas(), borrarLimitesViejos()]);

  const token = tokenAleatorio();
  const csrfToken = tokenAleatorio();
  const expira_en = new Date(Date.now() + DURACION_SESION_MS);
  await repositorio.crearSesion({ usuario_id: usuario.id, token_hash: hashDeToken(token), csrf_token: csrfToken, expira_en });

  return { usuario: aUsuarioSesion(usuario), csrfToken, token, expira_en };
}

/** Devuelve el usuario y su token CSRF si el token de la cookie es de una sesión vigente. */
export async function obtenerSesion(token: string): Promise<SesionRespuesta | undefined> {
  const fila = await repositorio.buscarSesionVigente(hashDeToken(token));
  if (!fila) return undefined;
  return { usuario: aUsuarioSesion(fila), csrfToken: fila.csrf_token };
}

export async function cerrarSesion(token: string): Promise<void> {
  await repositorio.borrarSesion(hashDeToken(token));
}
