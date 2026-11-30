"use client";

import { useSyncExternalStore } from "react";

function suscribir(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

/**
 * ¿Hay conexión? Usa los eventos "online" y "offline" del navegador.
 * Ojo: el navegador solo sabe si hay red (wifi o datos), no si esa red llega a Internet.
 * Por eso, además, cada llamada a la API convierte una falla de red en "sin conexión" (lib/api/cliente.ts).
 */
export function useEnLinea(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => navigator.onLine,
    () => true, // En el servidor no se sabe: se supone que sí hay conexión.
  );
}
