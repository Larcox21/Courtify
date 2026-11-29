/**
 * Cómo se eligen los horarios: de 1 a 3 bloques seguidos y libres.
 *
 * - Primer toque: elige ese bloque.
 * - Toque en un bloque más adelante o más atrás: extiende la selección hasta ahí, si en medio
 *   todo está libre y no pasa de 3 bloques. Si no se puede, empieza de nuevo en ese bloque.
 * - Toque en el único bloque elegido: lo quita.
 *
 * La API vuelve a revisar todo; esto solo ayuda a elegir bien en la pantalla.
 */
import type { Bloque } from "./api";

export const MAX_BLOQUES = 3; // igual que la regla del negocio (PLAN.md §10)
export const DIAS_DE_ANTICIPACION = 30;
export const PORCENTAJE_ANTICIPO = 50;

export type Seleccion = { inicio_min: number; fin_min: number };

function rangoValido(inicio: number, fin: number, bloques: Bloque[]): boolean {
  const dentro = bloques.filter((b) => b.inicio_min >= inicio && b.fin_min <= fin);
  const cubre = dentro.reduce((suma, b) => suma + (b.fin_min - b.inicio_min), 0) === fin - inicio;
  return cubre && dentro.length <= MAX_BLOQUES && dentro.every((b) => b.libre);
}

export function alternarBloque(actual: Seleccion | null, bloque: Bloque, bloques: Bloque[]): Seleccion | null {
  const soloEste = { inicio_min: bloque.inicio_min, fin_min: bloque.fin_min };
  if (!actual) return soloEste;

  const esElUnico = actual.inicio_min === bloque.inicio_min && actual.fin_min === bloque.fin_min;
  if (esElUnico) return null;

  let candidato: Seleccion | null = null;
  if (bloque.inicio_min >= actual.fin_min) {
    candidato = { inicio_min: actual.inicio_min, fin_min: bloque.fin_min };
  } else if (bloque.fin_min <= actual.inicio_min) {
    candidato = { inicio_min: bloque.inicio_min, fin_min: actual.fin_min };
  }

  if (candidato && rangoValido(candidato.inicio_min, candidato.fin_min, bloques)) return candidato;
  return soloEste;
}

export function estaElegido(seleccion: Seleccion | null, bloque: Bloque): boolean {
  return !!seleccion && bloque.inicio_min >= seleccion.inicio_min && bloque.fin_min <= seleccion.fin_min;
}

/** Total estimado para mostrar antes de reservar. El monto oficial lo calcula la API. */
export function totalEstimado(precioHoraCentavos: number, seleccion: Seleccion): number {
  return Math.round((precioHoraCentavos * (seleccion.fin_min - seleccion.inicio_min)) / 60);
}
