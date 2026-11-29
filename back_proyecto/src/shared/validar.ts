import { z } from "zod";
import { datosInvalidos } from "./errores.js";

/**
 * Valida datos que vienen de afuera (cuerpo, URL) con un esquema Zod.
 * Si algo falla lanza un 400 con el detalle por campo; si pasa, devuelve los datos ya limpios y tipados.
 */
export function validar<T extends z.ZodType>(esquema: T, datos: unknown): z.output<T> {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) {
    throw datosInvalidos("Datos inválidos", z.flattenError(resultado.error).fieldErrors);
  }
  return resultado.data;
}
