import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { capitalizar, dinero, fechaLarga, horario } from "@/lib/formato";
import { PORCENTAJE_ANTICIPO, type Seleccion } from "./seleccion";

export type DatosResumen = {
  sede: string;
  cancha: string;
  fecha: string;
  seleccion: Seleccion;
  totalCentavos: number;
};

export function anticipoDe(totalCentavos: number): number {
  return Math.round((totalCentavos * PORCENTAJE_ANTICIPO) / 100);
}

/** Tarjeta "Tu reserva" con el total y el anticipo (simulado). `children` es el botón de abajo. */
export function TarjetaResumen({ datos, titulo = "Tu reserva", children }: { datos: DatosResumen | null; titulo?: string; children?: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {datos ? (
          <>
            <p className="text-sm text-muted-foreground">
              {datos.sede} · {datos.cancha}
              <br />
              {capitalizar(fechaLarga(datos.fecha))} ·{" "}
              <span className="whitespace-nowrap">{horario(datos.seleccion.inicio_min, datos.seleccion.fin_min)}</span>
            </p>
            <dl className="space-y-1 tabular-nums">
              <div className="flex justify-between gap-4">
                <dt>Total</dt>
                <dd className="font-semibold">{dinero(datos.totalCentavos)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Anticipo ({PORCENTAJE_ANTICIPO} %, simulado)</dt>
                <dd className="font-semibold">{dinero(anticipoDe(datos.totalCentavos))}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Elige un horario para ver el total.</p>
        )}
        {children}
      </CardContent>
    </Card>
  );
}

/** Barra fija abajo en celular y tablet: el horario elegido, el total y el botón para seguir. */
export function BarraResumen({ datos, children }: { datos: DatosResumen; children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-card/95 pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0 tabular-nums">
          <p className="font-semibold">{horario(datos.seleccion.inicio_min, datos.seleccion.fin_min)}</p>
          <p className="truncate text-sm text-muted-foreground">
            Total {dinero(datos.totalCentavos)} · anticipo {PORCENTAJE_ANTICIPO} %
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
