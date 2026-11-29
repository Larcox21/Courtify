/** Qué datos acepta y devuelve el módulo de autenticación (también generan el Swagger). */
import { z } from "zod";

export const ROLES = ["admin", "encargado", "consulta"] as const;
export type Rol = (typeof ROLES)[number];

export const loginSchema = z.object({
  correo: z.string().trim().toLowerCase().pipe(z.email({ error: "Escribe un correo válido" }).max(200)),
  password: z.string().min(1, "Escribe tu contraseña").max(200),
});

export const usuarioSesionSchema = z.object({
  id: z.number().int(),
  nombre: z.string(),
  correo: z.string(),
  rol: z.enum(ROLES),
  // null para el admin, que es global (ve todas las sedes).
  sede: z.object({ id: z.number().int(), nombre: z.string() }).nullable(),
});

export const sesionRespuestaSchema = z.object({
  usuario: usuarioSesionSchema,
  csrfToken: z.string().meta({ description: "Mándalo en el encabezado X-CSRF-Token en cada POST o PATCH del panel" }),
});

export type LoginEntrada = z.output<typeof loginSchema>;
export type UsuarioSesion = z.output<typeof usuarioSesionSchema>;
export type SesionRespuesta = z.output<typeof sesionRespuestaSchema>;
