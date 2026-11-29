/**
 * Casos de uso públicos de las reservas: ver disponibilidad, reservar y cancelar.
 * Reciben datos ya validados con los esquemas de reservas.schemas.ts.
 * `instante` es "ahora"; las pruebas lo cambian para simular cualquier día y hora.
 */
import { ErrorApp, esViolacionDeExclusion, noEncontrado } from "../../shared/errores.js";
import { momentoEnMexico } from "../../shared/tiempo.js";
import { obtenerEspacio } from "../espacios/index.js";
import { generarCodigo, hashDeCodigo } from "./codigo.js";
import * as repositorio from "./reservas.repository.js";
import {
  calcularMontos,
  revisarFechaReservable,
  revisarHorario,
  revisarPlazoDeCancelacion,
  revisarQueNoHayaEmpezado,
  seEmpalman,
  yaEmpezo,
} from "./reservas.reglas.js";
import type { CancelarReservaEntrada, CrearReservaEntrada, DisponibilidadEntrada } from "./reservas.schemas.js";

export type Bloque = { inicio_min: number; fin_min: number; libre: boolean };

/** Bloques del día con libre/ocupado. Nunca incluye nombres, correos ni códigos. */
export async function obtenerDisponibilidad(entrada: DisponibilidadEntrada, instante = new Date()): Promise<Bloque[]> {
  const ahora = momentoEnMexico(instante);
  revisarFechaReservable(entrada.fecha, ahora);
  const { sede } = await obtenerEspacio(entrada.espacio_id);
  const ocupados = await repositorio.listarRangosActivos(entrada.espacio_id, entrada.fecha);

  const bloques: Bloque[] = [];
  for (let inicio = sede.abre_min; inicio + sede.bloque_min <= sede.cierra_min; inicio += sede.bloque_min) {
    const bloque = { inicio_min: inicio, fin_min: inicio + sede.bloque_min };
    const ocupado = ocupados.some((rango) => seEmpalman(bloque, rango));
    bloques.push({ ...bloque, libre: !ocupado && !yaEmpezo(entrada.fecha, inicio, ahora) });
  }
  return bloques;
}

export type ReservaCreada = {
  /** Se muestra UNA sola vez al cliente: en la base solo queda su hash. */
  codigo: string;
  total_centavos: number;
  anticipo_centavos: number;
  resumen: { sede: string; espacio: string; fecha: string; inicio_min: number; fin_min: number };
};

export async function crearReserva(entrada: CrearReservaEntrada, instante = new Date()): Promise<ReservaCreada> {
  const ahora = momentoEnMexico(instante);
  revisarFechaReservable(entrada.fecha, ahora);
  const espacio = await obtenerEspacio(entrada.espacio_id);
  revisarHorario(entrada.inicio_min, entrada.fin_min, espacio.sede);
  revisarQueNoHayaEmpezado(entrada.fecha, entrada.inicio_min, ahora);

  const montos = calcularMontos(espacio.precio_hora_centavos, entrada.inicio_min, entrada.fin_min);
  const codigo = generarCodigo();

  try {
    await repositorio.insertarReserva({
      espacio_id: entrada.espacio_id,
      fecha: entrada.fecha,
      inicio_min: entrada.inicio_min,
      fin_min: entrada.fin_min,
      cliente_nombre: entrada.cliente_nombre,
      cliente_correo: entrada.cliente_correo,
      cliente_telefono: entrada.cliente_telefono || null,
      codigo_hash: hashDeCodigo(codigo),
      ...montos,
    });
  } catch (error) {
    // La base de datos detectó el empalme (restricción EXCLUDE reservas_sin_empalme).
    if (esViolacionDeExclusion(error)) {
      throw new ErrorApp(409, "HORARIO_NO_DISPONIBLE", "Horario no disponible");
    }
    throw error;
  }

  return {
    codigo,
    ...montos,
    resumen: {
      sede: espacio.sede.nombre,
      espacio: espacio.nombre,
      fecha: entrada.fecha,
      inicio_min: entrada.inicio_min,
      fin_min: entrada.fin_min,
    },
  };
}

/**
 * El cliente cancela con su código y su correo. Si alguno no coincide se responde lo mismo
 * (404 genérico), para no revelar cuál de los dos datos está mal.
 */
export async function cancelarConCodigo(entrada: CancelarReservaEntrada, instante = new Date()): Promise<void> {
  const reserva = await repositorio.buscarPorCodigoHash(hashDeCodigo(entrada.codigo));
  if (!reserva || reserva.cliente_correo !== entrada.correo) {
    throw noEncontrado("No encontramos una reserva con ese código y ese correo");
  }
  if (reserva.estado === "cancelada") {
    throw new ErrorApp(409, "YA_CANCELADA", "Esta reserva ya estaba cancelada");
  }
  revisarPlazoDeCancelacion(reserva.fecha, reserva.inicio_min, momentoEnMexico(instante));

  const cancelada = await repositorio.marcarCancelada(reserva.id);
  if (!cancelada) {
    throw new ErrorApp(409, "YA_CANCELADA", "Esta reserva ya estaba cancelada");
  }
}
