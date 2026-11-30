import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NOMBRE_SITIO } from "@/lib/sitio";

// Sin "inline-flex" aquí: cada enlace decide cuándo se muestra (hidden sm:inline-flex), si no, "hidden" pierde.
const estiloEnlace =
  "min-h-11 items-center rounded-md px-2 text-sm text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/**
 * Barra de arriba de la landing y de las páginas legales: el nombre (lleva al inicio) y la acción de reservar.
 * En celular solo caben el nombre y "Reservar"; "Cancelar" y "Personal" también están en la portada y en el pie.
 */
export function NavegacionPublica() {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-md text-lg font-semibold whitespace-nowrap focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {NOMBRE_SITIO}
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
          <Link href="/reservar/cancelar" className={`${estiloEnlace} hidden whitespace-nowrap sm:inline-flex`}>
            Cancelar una reserva
          </Link>
          <Link href="/admin" className={`${estiloEnlace} hidden md:inline-flex`}>
            Personal
          </Link>
          <Button variant="outline" asChild>
            <Link href="/reservar">Reservar</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
