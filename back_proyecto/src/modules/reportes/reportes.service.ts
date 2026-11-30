/**
 * Reportes del panel: ocupación (ERP), ingresos con anticipos simulados (ERP) y clientes frecuentes (CRM).
 * Se filtran por la sede del usuario, salvo para el admin.
 */
import { datosInvalidos } from "../../shared/errores.js";
import { diasEntre, mesDe, momentoEnMexico, sumarDias } from "../../shared/tiempo.js";
import { sedeVisible, type UsuarioSesion } from "../auth/index.js";
import * as repositorio from "./reportes.repository.js";
import {
  MAX_DIAS_REPORTE,
  type ClientesFrecuentes,
  type FiltrosReporte,
  type Ingresos,
  type Ocupacion,
} from "./reportes.schemas.js";

/**
 * Rango pedido. Sin fechas: el mes actual (en México). Con una sola fecha: la otra sale del mes
 * de esa fecha (solo "desde" el 10 de enero → del 10 al 31 de enero).
 */
function rangoDe(usuario: UsuarioSesion, filtros: FiltrosReporte, instante: Date): repositorio.Rango {
  const mes = mesDe(filtros.desde ?? filtros.hasta ?? momentoEnMexico(instante).fecha);
  const desde = filtros.desde ?? mes.desde;
  const hasta = filtros.hasta ?? mes.hasta;
  const dias = diasEntre(desde, hasta) + 1;
  if (dias < 1) throw datosInvalidos("La fecha 'desde' debe ser anterior o igual a 'hasta'");
  if (dias > MAX_DIAS_REPORTE) throw datosInvalidos(`El periodo puede tener como máximo ${MAX_DIAS_REPORTE} días`);
  return { desde, hasta, sede_id: sedeVisible(usuario, filtros.sede_id) };
}

/** Minutos → horas (con 2 decimales) y el porcentaje de uso (con 1 decimal). */
function uso(minutosReservados: number, minutosDisponibles: number) {
  return {
    horas_reservadas: Math.round((minutosReservados / 60) * 100) / 100,
    horas_disponibles: Math.round((minutosDisponibles / 60) * 100) / 100,
    porcentaje: minutosDisponibles > 0 ? Math.round((minutosReservados / minutosDisponibles) * 1000) / 10 : 0,
  };
}

export async function ocupacion(usuario: UsuarioSesion, filtros: FiltrosReporte, instante = new Date()): Promise<Ocupacion> {
  const rango = rangoDe(usuario, filtros, instante);
  const [canchas, reservado] = await Promise.all([
    repositorio.espaciosConHorario(rango.sede_id),
    repositorio.minutosReservados(rango),
  ]);
  const dias = diasEntre(rango.desde, rango.hasta) + 1;
  const sumar = (filas: typeof reservado) => filas.reduce((total, fila) => total + fila.minutos, 0);

  const por_espacio = canchas.map((cancha) => ({
    espacio_id: cancha.espacio_id,
    espacio: cancha.espacio,
    sede: cancha.sede,
    ...uso(sumar(reservado.filter((f) => f.espacio_id === cancha.espacio_id)), cancha.minutos_por_dia * dias),
  }));

  const minutosAbiertosPorDia = canchas.reduce((total, cancha) => total + cancha.minutos_por_dia, 0);
  const por_dia = Array.from({ length: dias }, (_, i) => {
    const fecha = sumarDias(rango.desde, i);
    return { fecha, ...uso(sumar(reservado.filter((f) => f.fecha === fecha)), minutosAbiertosPorDia) };
  });

  return { periodo: { desde: rango.desde, hasta: rango.hasta }, por_espacio, por_dia };
}

export async function ingresos(usuario: UsuarioSesion, filtros: FiltrosReporte, instante = new Date()): Promise<Ingresos> {
  const rango = rangoDe(usuario, filtros, instante);
  const por_sede = await repositorio.ingresosPorSede(rango);
  return {
    periodo: { desde: rango.desde, hasta: rango.hasta },
    reservas: por_sede.reduce((total, s) => total + s.reservas, 0),
    total_centavos: por_sede.reduce((total, s) => total + s.total_centavos, 0),
    anticipo_centavos: por_sede.reduce((total, s) => total + s.anticipo_centavos, 0),
    por_sede,
  };
}

export async function clientesFrecuentes(
  usuario: UsuarioSesion,
  filtros: FiltrosReporte,
  instante = new Date(),
): Promise<ClientesFrecuentes> {
  const rango = rangoDe(usuario, filtros, instante);
  return { periodo: { desde: rango.desde, hasta: rango.hasta }, clientes: await repositorio.clientesFrecuentes(rango) };
}
