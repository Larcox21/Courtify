/** Qué aceptan y devuelven los reportes del panel (ERP y CRM básicos). */
import { z } from "zod";

export const MAX_DIAS_REPORTE = 366;

export const filtrosReporteSchema = z
  .object({
    desde: z.iso.date().optional().meta({ description: "Por defecto, el primer día del mes actual" }),
    hasta: z.iso.date().optional().meta({ description: "Por defecto, el último día del mes actual" }),
    sede_id: z.coerce
      .number()
      .int()
      .positive()
      .optional()
      .meta({ description: "Solo lo usa el admin; el encargado siempre ve su sede" }),
  })
  .refine((f) => !f.desde || !f.hasta || f.desde <= f.hasta, {
    error: "La fecha 'desde' debe ser anterior o igual a 'hasta'",
    path: ["hasta"],
  });

const periodo = z.object({ desde: z.string(), hasta: z.string() });

const uso = {
  horas_reservadas: z.number(),
  horas_disponibles: z.number(),
  porcentaje: z.number().meta({ description: "Horas reservadas / horas disponibles × 100, con un decimal" }),
};

export const ocupacionSchema = z.object({
  periodo,
  por_espacio: z.array(
    z.object({
      espacio_id: z.number().int(),
      espacio: z.string(),
      sede: z.string(),
      ...uso,
    }),
  ),
  por_dia: z.array(z.object({ fecha: z.string(), ...uso })),
});

const montos = {
  reservas: z.number().int(),
  total_centavos: z.number().int(),
  anticipo_centavos: z.number().int().meta({ description: "Anticipos SIMULADOS: no se cobró nada" }),
};

export const ingresosSchema = z.object({
  periodo,
  ...montos,
  por_sede: z.array(z.object({ sede_id: z.number().int(), sede: z.string(), ...montos })),
});

export const clientesFrecuentesSchema = z.object({
  periodo,
  clientes: z.array(
    z.object({
      cliente_correo: z.string(),
      cliente_nombre: z.string(),
      reservas: z.number().int(),
      total_centavos: z.number().int(),
      ultima_fecha: z.string(),
    }),
  ),
});

export type FiltrosReporte = z.output<typeof filtrosReporteSchema>;
export type Ocupacion = z.output<typeof ocupacionSchema>;
export type Ingresos = z.output<typeof ingresosSchema>;
export type ClientesFrecuentes = z.output<typeof clientesFrecuentesSchema>;
