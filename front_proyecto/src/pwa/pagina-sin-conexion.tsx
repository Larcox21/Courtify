"use client";

import { WifiOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Lo que ve la persona si abre Courtify sin Internet (el service worker la muestra en lugar de la página pedida).
 * No guarda horarios ni reservas: sin conexión no se puede reservar, y aquí se dice claramente.
 */
export function PaginaSinConexion() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <WifiOffIcon aria-hidden className="size-10 text-muted-foreground" />
      <h1 className="text-2xl font-semibold">Sin conexión</h1>
      <p className="text-muted-foreground">
        Para ver los horarios libres, reservar o cancelar necesitas Internet: los horarios cambian en todo momento
        y no queremos mostrarte uno que ya se ocupó.
      </p>
      <p className="text-muted-foreground">Revisa tu wifi o tus datos y vuelve a intentar.</p>
      {/* Recarga la dirección que se pidió (por ejemplo /reservar), no esta página. */}
      <Button size="lg" onClick={() => window.location.reload()}>
        Reintentar
      </Button>
    </main>
  );
}
