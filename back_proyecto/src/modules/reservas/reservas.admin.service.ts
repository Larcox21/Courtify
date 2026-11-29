/**
 * Gestión de reservas desde el panel. Cada consulta se filtra por la sede del usuario
 * (salvo el admin, que ve todas). El personal cancela sin la regla de 2 horas del cliente.
 */
import { ErrorApp, noEncontrado } from "../../shared/errores.js";
import { exigirMismaSede, sedeVisible, type UsuarioSesion } from "../auth/index.js";
import type { FiltrosPanel } from "./reservas.admin.schemas.js";
import * as repositorio from "./reservas.repository.js";

export async function listarReservasDelPanel(usuario: UsuarioSesion, filtros: FiltrosPanel) {
  return repositorio.listarParaPanel({ ...filtros, sede_id: sedeVisible(usuario, filtros.sede_id) });
}

export async function cancelarDesdePanel(usuario: UsuarioSesion, id: number): Promise<void> {
  const reserva = await repositorio.buscarEstadoYSede(id);
  if (!reserva) {
    throw noEncontrado("No existe esa reserva");
  }
  exigirMismaSede(usuario, reserva.sede_id);

  // Se marca en un solo paso y solo si sigue activa: devuelve false si ya estaba cancelada.
  const cancelada = await repositorio.marcarCancelada(id);
  if (!cancelada) {
    throw new ErrorApp(409, "YA_CANCELADA", "Esta reserva ya estaba cancelada");
  }
}
