import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Sede } from "@/features/reservas";
import { HorariosLibres } from "./horarios-libres";

/** Primera pantalla: el título, una frase, las dos acciones y, al lado, las horas libres de hoy. */
export function Portada({ sedes }: { sedes: Sede[] | null }) {
  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 lg:min-h-[calc(100svh-6.5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-16">
      <div className="min-w-0 space-y-8">
        <h1 className="max-w-[12ch] text-5xl leading-[1.02] font-semibold tracking-tight text-balance break-words sm:text-6xl xl:text-[5.25rem]">
          Reserva tu cancha sin llamar
        </h1>
        <p className="max-w-[34ch] text-lg text-pretty text-muted-foreground sm:text-xl">
          Mira qué horas quedan libres y aparta la tuya en dos pasos.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href="/reservar">Reservar cancha</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/reservar/cancelar">Cancelar una reserva</Link>
          </Button>
        </div>
      </div>

      {sedes && sedes.length > 0 ? (
        <HorariosLibres sedes={sedes} />
      ) : (
        <div className="rounded-2xl border bg-card p-6">
          <p className="text-xl font-semibold">Horas libres</p>
          <p className="mt-2 text-muted-foreground">
            Ahora no pudimos consultar las sedes. Puedes intentarlo directo en la página de reservas.
          </p>
        </div>
      )}
    </section>
  );
}
