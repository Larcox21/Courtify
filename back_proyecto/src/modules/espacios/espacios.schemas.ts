/** Qué devuelve el módulo de espacios (genera el Swagger y los tipos del front). */
import { z } from "zod";

export const espacioPublicoSchema = z.object({
  id: z.number().int(),
  nombre: z.string(),
  tipo: z.enum(["futbol_7", "futbol_11"]),
  precio_hora_centavos: z.number().int().meta({ description: "Precio por hora en centavos (40000 = $400.00)" }),
});

export const sedeConEspaciosSchema = z.object({
  id: z.number().int(),
  nombre: z.string(),
  direccion: z.string(),
  abre_min: z.number().int().meta({ description: "Apertura en minutos desde las 00:00 (480 = 8:00)" }),
  cierra_min: z.number().int().meta({ description: "Cierre en minutos desde las 00:00 (1320 = 22:00)" }),
  bloque_min: z.number().int().meta({ description: "Duración de cada bloque en minutos" }),
  espacios: z.array(espacioPublicoSchema),
});

export const listaSedesSchema = z.array(sedeConEspaciosSchema);

export type SedeConEspacios = z.output<typeof sedeConEspaciosSchema>;
