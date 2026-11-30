"use client";

import { WifiOffIcon } from "lucide-react";
import { useEnLinea } from "./use-en-linea";

/**
 * Franja que aparece en todas las páginas cuando se pierde la conexión.
 * El contenedor con role="status" siempre existe, así los lectores de pantalla anuncian el cambio.
 */
export function AvisoSinConexion() {
  const enLinea = useEnLinea();

  return (
    <div role="status" aria-live="polite">
      {!enLinea && (
        <p className="flex items-center justify-center gap-2 bg-foreground px-4 py-2 text-center text-sm text-background">
          <WifiOffIcon aria-hidden className="size-4 shrink-0" />
          Sin conexión. No puedes reservar ni cancelar hasta que vuelva el Internet.
        </p>
      )}
    </div>
  );
}
