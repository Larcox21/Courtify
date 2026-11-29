/**
 * Qué datos acepta el módulo de reservas. Se validan SIEMPRE en el servidor
 * (la validación del navegador no basta). Estos mismos esquemas generan el Swagger y los tipos del front.
 */
import { z } from "zod";

const idEspacio = z.number().int().positive();
// "AAAA-MM-DD" y que sea una fecha real (no acepta 2026-02-30).
const fecha = z.iso.date({ error: "La fecha debe tener el formato AAAA-MM-DD" });
// Minutos desde las 00:00: 600 = 10:00. Son números, así que se comparan como números (no como texto).
const minutosDelDia = z.number().int().min(0).max(1440);
const correo = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Escribe un correo válido" }).max(200));

export const disponibilidadSchema = z.object({
  // Llegan en la URL como texto (?espacio_id=1), por eso se convierten a número.
  espacio_id: z.coerce.number().pipe(idEspacio),
  fecha,
});

export const crearReservaSchema = z
  .object({
    espacio_id: idEspacio,
    fecha,
    inicio_min: minutosDelDia,
    fin_min: minutosDelDia,
    cliente_nombre: z.string().trim().min(2, "Escribe tu nombre").max(100),
    cliente_correo: correo,
    cliente_telefono: z
      .string()
      .trim()
      .max(20)
      .regex(/^[0-9+()\s-]*$/, "El teléfono solo puede tener números, espacios, +, ( ) y -")
      .optional(),
    acepta_terminos: z.literal(true, { error: "Debes aceptar los términos y condiciones" }),
  })
  .refine((datos) => datos.inicio_min < datos.fin_min, {
    error: "La hora de fin debe ser después de la de inicio",
    path: ["fin_min"],
  });

export const cancelarReservaSchema = z.object({
  codigo: z.string().trim().min(1, "Escribe tu código de reserva").max(20),
  correo,
});

// ---- Respuestas ----

export const bloqueSchema = z.object({
  inicio_min: z.number().int(),
  fin_min: z.number().int(),
  libre: z.boolean().meta({ description: "false si está reservado o si ya empezó" }),
});

export const disponibilidadRespuestaSchema = z.array(bloqueSchema);

export const reservaCreadaSchema = z.object({
  codigo: z.string().meta({ description: "Se muestra UNA sola vez. Sirve para cancelar junto con el correo" }),
  total_centavos: z.number().int(),
  anticipo_centavos: z.number().int().meta({ description: "Anticipo SIMULADO del 50 %: no se cobra nada" }),
  resumen: z.object({
    sede: z.string(),
    espacio: z.string(),
    fecha: z.string(),
    inicio_min: z.number().int(),
    fin_min: z.number().int(),
  }),
});

export const cancelacionSchema = z.object({ estado: z.literal("cancelada") });

export type DisponibilidadEntrada = z.output<typeof disponibilidadSchema>;
export type CrearReservaEntrada = z.output<typeof crearReservaSchema>;
export type CancelarReservaEntrada = z.output<typeof cancelarReservaSchema>;
