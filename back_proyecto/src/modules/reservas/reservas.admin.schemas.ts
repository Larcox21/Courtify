/** Qué acepta y devuelve la gestión de reservas del panel. */
import { z } from "zod";

const idOpcional = z.coerce.number().int().positive().optional();

export const filtrosPanelSchema = z
  .object({
    desde: z.iso.date().optional(),
    hasta: z.iso.date().optional(),
    sede_id: idOpcional.meta({ description: "Solo lo usa el admin; encargado y consulta siempre ven su sede" }),
    espacio_id: idOpcional,
    estado: z.enum(["activa", "cancelada"]).optional(),
  })
  .refine((f) => !f.desde || !f.hasta || f.desde <= f.hasta, {
    error: "La fecha 'desde' debe ser anterior o igual a 'hasta'",
    path: ["hasta"],
  });

export const idReservaSchema = z.object({ id: z.coerce.number().int().positive() });

export const reservaPanelSchema = z.object({
  id: z.number().int(),
  fecha: z.string(),
  inicio_min: z.number().int(),
  fin_min: z.number().int(),
  estado: z.enum(["activa", "cancelada"]),
  cliente_nombre: z.string(),
  cliente_correo: z.string(),
  cliente_telefono: z.string().nullable(),
  total_centavos: z.number().int(),
  anticipo_centavos: z.number().int(),
  creada_en: z.iso.datetime(),
  cancelada_en: z.iso.datetime().nullable(),
  espacio: z.object({ id: z.number().int(), nombre: z.string() }),
  sede: z.object({ id: z.number().int(), nombre: z.string() }),
});

export const listaReservasPanelSchema = z.array(reservaPanelSchema);

export type FiltrosPanel = z.output<typeof filtrosPanelSchema>;
