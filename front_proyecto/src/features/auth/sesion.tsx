"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { fijarTokenCsrf } from "@/lib/api/cliente";
import { cerrarSesion, obtenerSesion, type Sesion, type Usuario } from "./api";

type EstadoSesion =
  | { tipo: "cargando" }
  | { tipo: "sin-sesion"; aviso?: string }
  | { tipo: "error"; mensaje: string }
  | { tipo: "con-sesion"; usuario: Usuario };

type ValorSesion = {
  estado: EstadoSesion;
  /** Después de un login correcto. */
  entrar: (sesion: Sesion) => void;
  salir: () => Promise<void>;
  /** Una llamada respondió 401: la sesión venció o se cerró en otro lado. */
  vencida: () => void;
  revisar: () => void;
};

const ContextoSesion = createContext<ValorSesion | null>(null);

/**
 * Guarda quién está conectado. Al abrir el panel pregunta a la API (GET /api/auth/sesion);
 * la cookie viaja sola. El token CSRF se guarda solo en memoria.
 */
export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoSesion>({ tipo: "cargando" });

  const entrar = useCallback((sesion: Sesion) => {
    fijarTokenCsrf(sesion.csrfToken);
    setEstado({ tipo: "con-sesion", usuario: sesion.usuario });
  }, []);

  const revisar = useCallback(() => {
    setEstado({ tipo: "cargando" });
    obtenerSesion().then((r) => {
      if (r.ok) return entrar(r.datos);
      fijarTokenCsrf(null);
      setEstado(r.estado === 401 ? { tipo: "sin-sesion" } : { tipo: "error", mensaje: r.mensaje });
    });
  }, [entrar]);

  useEffect(revisar, [revisar]);

  const salir = useCallback(async () => {
    const r = await cerrarSesion();
    // Si la API no cerró la sesión (sin Internet, 403...), no se finge que se cerró: en una
    // computadora compartida, el siguiente que abra /admin seguiría entrando con esta sesión.
    // 401 sí cuenta como cerrada: la sesión ya no existía.
    if (!r.ok && r.estado !== 401) {
      toast.error(`No se pudo cerrar la sesión. ${r.mensaje}`);
      return;
    }
    fijarTokenCsrf(null);
    setEstado({ tipo: "sin-sesion" });
  }, []);

  const vencida = useCallback(() => {
    fijarTokenCsrf(null);
    setEstado({ tipo: "sin-sesion", aviso: "Tu sesión terminó. Vuelve a iniciar sesión." });
  }, []);

  return (
    <ContextoSesion.Provider value={{ estado, entrar, salir, vencida, revisar }}>{children}</ContextoSesion.Provider>
  );
}

export function useSesion(): ValorSesion {
  const valor = useContext(ContextoSesion);
  if (!valor) throw new Error("useSesion debe usarse dentro de <ProveedorSesion>");
  return valor;
}

/** El usuario conectado. Solo se usa dentro de <RequiereSesion>, donde siempre hay sesión. */
export function useUsuario(): Usuario {
  const { estado } = useSesion();
  if (estado.tipo !== "con-sesion") throw new Error("useUsuario debe usarse dentro de <RequiereSesion>");
  return estado.usuario;
}
