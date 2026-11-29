/**
 * Reglas del negocio para reservar y cancelar (PLAN.md §10). Son funciones puras:
 * no consultan la base, solo revisan números y fechas, así que son fáciles de probar.
 */
import { ErrorApp, datosInvalidos } from "../../shared/errores.js";
import { diasEntre, minutosATexto, minutosHasta, type MomentoLocal } from "../../shared/tiempo.js";

export const DIAS_DE_ANTICIPACION = 30; // se puede reservar desde hoy hasta 30 días adelante
export const MAX_BLOQUES = 3; // una reserva dura de 1 a 3 bloques seguidos
export const PORCENTAJE_ANTICIPO = 50; // anticipo simulado
export const MINUTOS_MINIMOS_PARA_CANCELAR = 120; // el cliente cancela hasta 2 horas antes

export type HorarioSede = { abre_min: number; cierra_min: number; bloque_min: number };

/** La fecha debe estar entre hoy y hoy + 30 días (hoy en México). */
export function revisarFechaReservable(fecha: string, ahora: MomentoLocal): void {
  const dias = diasEntre(ahora.fecha, fecha);
  if (dias < 0) {
    throw datosInvalidos("No se puede reservar en una fecha pasada");
  }
  if (dias > DIAS_DE_ANTICIPACION) {
    throw datosInvalidos(`Solo se puede reservar hasta ${DIAS_DE_ANTICIPACION} días adelante`);
  }
}

/** El horario debe caer dentro del horario de la sede, en bloques completos y de 1 a 3 bloques. */
export function revisarHorario(inicio: number, fin: number, sede: HorarioSede): void {
  if (inicio < sede.abre_min || fin > sede.cierra_min) {
    throw datosInvalidos(
      `El horario de atención es de ${minutosATexto(sede.abre_min)} a ${minutosATexto(sede.cierra_min)}`,
    );
  }
  const alineado = (inicio - sede.abre_min) % sede.bloque_min === 0 && (fin - inicio) % sede.bloque_min === 0;
  if (!alineado) {
    throw datosInvalidos(`Las reservas son por bloques de ${sede.bloque_min} minutos`);
  }
  const bloques = (fin - inicio) / sede.bloque_min;
  if (bloques > MAX_BLOQUES) {
    throw datosInvalidos(`Una reserva dura como máximo ${MAX_BLOQUES} bloques seguidos`);
  }
}

/** Indica si el horario ya empezó o ya pasó (comparando con la hora de México). */
export function yaEmpezo(fecha: string, inicio: number, ahora: MomentoLocal): boolean {
  return minutosHasta(ahora, fecha, inicio) <= 0;
}

/** No se aceptan horarios que ya empezaron. */
export function revisarQueNoHayaEmpezado(fecha: string, inicio: number, ahora: MomentoLocal): void {
  if (yaEmpezo(fecha, inicio, ahora)) {
    throw datosInvalidos("Ese horario ya empezó o ya pasó");
  }
}

/** Total y anticipo en centavos (enteros, sin errores de decimales). */
export function calcularMontos(precioHoraCentavos: number, inicio: number, fin: number) {
  const total_centavos = Math.round((precioHoraCentavos * (fin - inicio)) / 60);
  const anticipo_centavos = Math.round((total_centavos * PORCENTAJE_ANTICIPO) / 100);
  return { total_centavos, anticipo_centavos };
}

/** El cliente solo puede cancelar hasta 2 horas antes del inicio. */
export function revisarPlazoDeCancelacion(fecha: string, inicio: number, ahora: MomentoLocal): void {
  if (minutosHasta(ahora, fecha, inicio) < MINUTOS_MINIMOS_PARA_CANCELAR) {
    throw new ErrorApp(
      409,
      "FUERA_DE_PLAZO",
      "Solo se puede cancelar hasta 2 horas antes del inicio. Comunícate con la sede.",
    );
  }
}

/** Dos rangos [inicio, fin) se cruzan si cada uno empieza antes de que termine el otro. */
export function seEmpalman(a: { inicio_min: number; fin_min: number }, b: { inicio_min: number; fin_min: number }) {
  return a.inicio_min < b.fin_min && b.inicio_min < a.fin_min;
}
