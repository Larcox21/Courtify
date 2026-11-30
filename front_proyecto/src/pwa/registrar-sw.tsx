"use client";

import { useEffect } from "react";

/**
 * Registra el service worker (public/sw.js, compilado de src/pwa/sw.ts) al abrir cualquier página.
 * Solo en producción (`pnpm build && pnpm start` o Vercel). En desarrollo se quita uno que haya quedado
 * de una prueba con `pnpm start`, para que no sirva archivos viejos mientras se programa.
 */
export function RegistrarServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      void navigator.serviceWorker.getRegistrations().then((registros) => {
        for (const registro of registros) void registro.unregister();
      });
      return;
    }

    // updateViaCache "none": el navegador siempre revisa si hay un sw.js nuevo (no usa su caché HTTP).
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch((error: unknown) => {
      console.warn("No se pudo registrar el service worker", error);
    });
  }, []);

  return null;
}
