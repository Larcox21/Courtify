"use client";

import { useCallback, useEffect, useState } from "react";
import { useSesion } from "@/features/auth";
import type { Resultado } from "@/lib/api/cliente";

export type EstadoConsulta<T> =
  | { tipo: "cargando" }
  | { tipo: "error"; mensaje: string }
  | { tipo: "listo"; datos: T };

/**
 * Carga datos del panel y vuelve a cargarlos cuando cambia `clave` (p. ej. los filtros).
 * Si la API responde 401, la sesión venció y se regresa al login.
 */
export function useConsulta<T>(cargar: () => Promise<Resultado<T>>, clave: string) {
  const { vencida } = useSesion();
  const [estado, setEstado] = useState<EstadoConsulta<T>>({ tipo: "cargando" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    setEstado({ tipo: "cargando" });
    cargar().then((r) => {
      if (!vigente) return;
      if (r.ok) return setEstado({ tipo: "listo", datos: r.datos });
      if (r.estado === 401) return vencida();
      setEstado({ tipo: "error", mensaje: r.mensaje });
    });
    return () => {
      vigente = false;
    };
    // `cargar` es una función nueva en cada render; lo que decide si hay que volver a pedir es `clave`.
  }, [clave, version, vencida]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { estado, recargar };
}
