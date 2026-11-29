"use client";

import { CircleCheckIcon, CopyIcon } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dinero, fechaLarga, horario } from "@/lib/formato";
import type { ReservaCreada } from "./api";

type Props = {
  reserva: ReservaCreada;
  alReservarOtra: () => void;
};

/** Reserva confirmada: el código se muestra UNA sola vez (la API solo guarda su hash). */
export function Confirmacion({ reserva, alReservarOtra }: Props) {
  const { resumen } = reserva;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(reserva.codigo);
      toast.success("Código copiado");
    } catch {
      toast.error("No se pudo copiar. Anótalo a mano.");
    }
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardContent className="space-y-5 text-center">
        <CircleCheckIcon className="mx-auto size-10 text-primary" aria-hidden />
        <h2 className="text-xl font-semibold" tabIndex={-1} autoFocus>
          ¡Listo! Guarda tu código
        </h2>
        <p className="rounded-xl border-2 py-4 font-mono text-3xl font-bold tracking-widest" aria-label={`Código ${reserva.codigo.split("").join(" ")}`}>
          {reserva.codigo}
        </p>
        <Button variant="outline" className="w-full" onClick={copiar}>
          <CopyIcon data-icon="inline-start" /> Copiar código
        </Button>
        <p className="rounded-lg border border-dashed border-aviso-texto/50 bg-aviso p-3 text-sm text-aviso-texto">
          Este código no se vuelve a mostrar. Lo necesitas, junto con tu correo, para cancelar.
        </p>
        <div className="rounded-lg border p-3 text-left text-sm">
          <p className="font-medium">
            {resumen.sede} · {resumen.espacio}
          </p>
          <p className="first-letter:uppercase">
            {fechaLarga(resumen.fecha)} · {horario(resumen.inicio_min, resumen.fin_min)}
          </p>
          <p className="mt-2 tabular-nums">Total: {dinero(reserva.total_centavos)}</p>
          <p className="tabular-nums">Anticipo simulado: {dinero(reserva.anticipo_centavos)} (no se cobró nada)</p>
        </div>
        <div className="grid gap-2">
          <Button size="lg" onClick={alReservarOtra}>
            Hacer otra reserva
          </Button>
          <Button variant="link" asChild>
            <Link href="/reservar/cancelar">¿Necesitas cancelar?</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
