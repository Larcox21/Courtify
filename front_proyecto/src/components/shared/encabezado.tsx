import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  titulo: string;
  /** Botones o enlaces a la derecha del título (p. ej. "Cancelar una reserva"). */
  acciones?: ReactNode;
};

/** Barra superior de las pantallas públicas: título a la izquierda y acciones a la derecha. */
export function Encabezado({ titulo, acciones }: Props) {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <h1 className="text-lg font-semibold">{titulo}</h1>
        <nav aria-label="Navegación" className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="rounded-md px-2 py-2 text-sm text-muted-foreground underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Inicio
          </Link>
          {acciones}
        </nav>
      </div>
    </header>
  );
}
