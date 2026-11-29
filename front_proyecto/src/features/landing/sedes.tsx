import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Sede } from "@/features/reservas";
import { dinero, hora, tipoCancha } from "@/lib/formato";

/** "3 de fútbol 7" o "2 de fútbol 7 y 1 de fútbol 11", contado de las canchas reales de la sede. */
function canchasPorTipo(sede: Sede): string {
  const conteo = new Map<Sede["espacios"][number]["tipo"], number>();
  for (const c of sede.espacios) conteo.set(c.tipo, (conteo.get(c.tipo) ?? 0) + 1);
  const partes = [...conteo].map(([tipo, n]) => `${n} de ${tipoCancha(tipo).toLowerCase()}`);
  return partes.join(" y ");
}

/** "$400.00 por hora", o "desde $400.00 por hora" si las canchas tienen precios distintos. */
function precio(sede: Sede): string {
  const precios = sede.espacios.map((c) => c.precio_hora_centavos);
  const minimo = Math.min(...precios);
  return `${precios.some((p) => p !== minimo) ? "desde " : ""}${dinero(minimo)} por hora`;
}

/** Las sedes con sus canchas, horario y precio, tal como los guarda la base de datos. */
export function Sedes({ sedes }: { sedes: Sede[] }) {
  return (
    <section aria-labelledby="sedes-titulo" className="border-t py-20 lg:py-28">
      <div className="mx-auto w-full max-w-6xl px-4">
        <h2 id="sedes-titulo" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          Dónde se juega
        </h2>
        <p className="mt-4 max-w-[48ch] text-lg text-pretty text-muted-foreground">
          Cada sede tiene su horario, sus canchas y su precio por hora.
        </p>

        <ul className="mt-12 grid divide-y border-y md:grid-cols-2 md:divide-x md:divide-y-0">
          {sedes.map((sede) => (
            <li key={sede.id} className="flex min-w-0 flex-col gap-8 py-8 md:px-8 md:first:pl-0 md:last:pr-0">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight break-words sm:text-3xl">{sede.nombre}</h3>
                <p className="mt-1 text-muted-foreground">{sede.direccion}</p>
              </div>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3">
                <dt className="text-muted-foreground">Canchas</dt>
                <dd>{canchasPorTipo(sede)}</dd>
                <dt className="text-muted-foreground">Horario</dt>
                <dd className="tabular-nums">
                  {hora(sede.abre_min)} a {hora(sede.cierra_min)}, todos los días
                </dd>
                <dt className="text-muted-foreground">Precio</dt>
                <dd className="tabular-nums">{precio(sede)}</dd>
              </dl>
              {sede.espacios[0] && (
                <Button variant="outline" asChild className="mt-auto self-start">
                  <Link href={`/reservar?cancha=${sede.espacios[0].id}`}>Reservar en {sede.nombre}</Link>
                </Button>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          Direcciones, horarios y precios de ejemplo: los reales se confirman con cada sede.
        </p>
      </div>
    </section>
  );
}
