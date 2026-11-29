"use client";

import { useCallback, useEffect, useState } from "react";
import { obtenerDisponibilidad, type Bloque } from "./api";

export type EstadoDisponibilidad =
  | { tipo: "cargando" }
  | { tipo: "error"; mensaje: string }
  | { tipo: "listo"; bloques: Bloque[] };

/** Pide a la API los bloques libres y ocupados de una cancha en una fecha. */
export function useDisponibilidad(espacioId: number | null, fecha: string) {
  const [estado, setEstado] = useState<EstadoDisponibilidad>({ tipo: "cargando" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (espacioId === null) return;
    let vigente = true; // si el usuario cambia de cancha o de fecha, se ignora la respuesta vieja
    setEstado({ tipo: "cargando" });
    obtenerDisponibilidad(espacioId, fecha).then((r) => {
      if (!vigente) return;
      setEstado(r.ok ? { tipo: "listo", bloques: r.datos } : { tipo: "error", mensaje: r.mensaje });
    });
    return () => {
      vigente = false;
    };
  }, [espacioId, fecha, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { estado, recargar };
}
