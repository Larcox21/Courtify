/** Datos y atajos que comparten las pruebas del módulo de reservas. */
import { validar } from "../../shared/validar.js";
import { crearReservaSchema } from "./reservas.schemas.js";
import { crearReserva } from "./reservas.service.js";

/**
 * "Ahora" fijo para que las pruebas den siempre lo mismo: 15:30 UTC = 9:30 en la Ciudad de México.
 * Si el código usara la hora del servidor (UTC) creería que son las 15:30 y varias pruebas fallarían.
 */
export const AHORA = new Date("2030-03-10T15:30:00Z");
export const HOY = "2030-03-10";
export const MANANA = "2030-03-11";

/** 10:00 → 600 minutos. */
export const h = (horas: number, minutos = 0) => horas * 60 + minutos;

/** Cuerpo válido de una reserva (Cancha 1, mañana de 10:00 a 12:00); se puede cambiar cualquier campo. */
export function datosReserva(cambios: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    espacio_id: 1,
    fecha: MANANA,
    inicio_min: h(10),
    fin_min: h(12),
    cliente_nombre: "Cliente de Prueba",
    cliente_correo: "cliente@ejemplo.com",
    cliente_telefono: "222 123 4567",
    acepta_terminos: true,
    ...cambios,
  };
}

/** Valida el cuerpo y crea la reserva, igual que lo hará la ruta POST /api/reservas. */
export async function reservar(cambios: Record<string, unknown> = {}, instante = AHORA) {
  return crearReserva(validar(crearReservaSchema, datosReserva(cambios)), instante);
}

export const HORARIO_NO_DISPONIBLE = { estado: 409, codigo: "HORARIO_NO_DISPONIBLE" };
export const DATOS_INVALIDOS = { estado: 400, codigo: "DATOS_INVALIDOS" };
