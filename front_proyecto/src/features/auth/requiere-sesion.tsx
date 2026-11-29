"use client";

import type { ReactNode } from "react";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Skeleton } from "@/components/ui/skeleton";
import { FormularioLogin } from "./formulario-login";
import { useSesion } from "./sesion";

/**
 * Muestra el contenido solo con sesión; si no hay, muestra el login.
 * Esto es solo para la pantalla: la API exige la sesión en cada llamada del panel.
 */
export function RequiereSesion({ children }: { children: ReactNode }) {
  const { estado, revisar } = useSesion();

  if (estado.tipo === "con-sesion") return children;

  return (
    <main className="flex flex-1 items-start justify-center px-4 py-10">
      {estado.tipo === "cargando" && <Skeleton className="h-80 w-full max-w-sm" aria-label="Revisando la sesión" />}
      {estado.tipo === "error" && (
        <div className="w-full max-w-sm">
          <MensajeError mensaje={estado.mensaje} alReintentar={revisar} />
        </div>
      )}
      {estado.tipo === "sin-sesion" && <FormularioLogin aviso={estado.aviso} />}
    </main>
  );
}
