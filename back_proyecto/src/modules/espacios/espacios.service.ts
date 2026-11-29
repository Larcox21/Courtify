import { noEncontrado } from "../../shared/errores.js";
import * as repositorio from "./espacios.repository.js";

export type EspacioConSede = {
  id: number;
  nombre: string;
  tipo: string;
  precio_hora_centavos: number;
  sede: {
    id: number;
    nombre: string;
    abre_min: number;
    cierra_min: number;
    bloque_min: number;
  };
};

/** Sedes con su horario y sus canchas activas (para GET /api/sedes). */
export async function listarSedesConEspacios() {
  const [sedes, espacios] = await Promise.all([repositorio.listarSedes(), repositorio.listarEspaciosActivos()]);
  return sedes.map((sede) => ({
    ...sede,
    espacios: espacios
      .filter((espacio) => espacio.sede_id === sede.id)
      .map(({ id, nombre, tipo, precio_hora_centavos }) => ({ id, nombre, tipo, precio_hora_centavos })),
  }));
}

/** Devuelve el espacio con el horario de su sede, o lanza 404 si no existe o no está activo. */
export async function obtenerEspacio(espacioId: number): Promise<EspacioConSede> {
  const fila = await repositorio.buscarEspacioActivoConSede(espacioId);
  if (!fila) {
    throw noEncontrado("No existe esa cancha");
  }
  const { espacio, sede } = fila;
  return {
    id: espacio.id,
    nombre: espacio.nombre,
    tipo: espacio.tipo,
    precio_hora_centavos: espacio.precio_hora_centavos,
    sede: {
      id: sede.id,
      nombre: sede.nombre,
      abre_min: sede.abre_min,
      cierra_min: sede.cierra_min,
      bloque_min: sede.bloque_min,
    },
  };
}
