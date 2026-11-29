import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Cierre de la página: la misma acción de la portada, para quien ya leyó todo. */
export function Cierre() {
  return (
    <section aria-labelledby="cierre-titulo" className="border-t bg-accent py-16 text-accent-foreground lg:py-20">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="cierre-titulo" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Aparta la cancha para tu reta
          </h2>
          <p className="mt-4 max-w-[44ch] text-lg text-pretty">
            La confirmación sale al momento.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href="/reservar">Reservar cancha</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/reservar/cancelar">Cancelar una reserva</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
