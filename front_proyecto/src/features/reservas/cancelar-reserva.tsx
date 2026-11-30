"use client";

import { CircleCheckIcon } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Campo } from "@/components/shared/campo";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEnLinea } from "@/pwa";
import { cancelarReserva } from "./api";

/**
 * Cancelar con el código y el correo, hasta 2 horas antes.
 * Si no coinciden, la API no dice cuál de los dos falló (para no ayudar a adivinar).
 */
export function CancelarReserva() {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelada, setCancelada] = useState(false);
  const enLinea = useEnLinea();

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setError(null);
    setEnviando(true);
    const r = await cancelarReserva({ codigo: String(form.get("codigo") ?? ""), correo: String(form.get("correo") ?? "") });
    setEnviando(false);
    if (r.ok) return setCancelada(true);
    setError(r.estado === 404 ? "No encontramos una reserva activa con esos datos." : r.mensaje);
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardContent>
        {cancelada ? (
          <div className="space-y-4 text-center" role="status">
            <CircleCheckIcon className="mx-auto size-10 text-primary" aria-hidden />
            <h2 className="text-xl font-semibold">Reserva cancelada</h2>
            <p className="text-muted-foreground">El horario quedó libre para alguien más.</p>
            <Button asChild size="lg" className="w-full">
              <Link href="/reservar">Hacer una reserva</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate className="space-y-4">
            <Campo id="codigo" name="codigo" etiqueta="Código de reserva" placeholder="XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} required className="font-mono uppercase placeholder:normal-case" />
            <Campo id="correo" name="correo" etiqueta="Correo con el que reservaste" type="email" placeholder="correo@ejemplo.com" autoComplete="email" maxLength={200} required />
            <p className="text-sm text-muted-foreground">Puedes cancelar hasta 2 horas antes del inicio.</p>
            {error && <MensajeError titulo="No se pudo cancelar" mensaje={error} />}
            <Button type="submit" size="lg" className="w-full" disabled={enviando || !enLinea}>
              {enviando ? "Cancelando…" : enLinea ? "Cancelar reserva" : "Sin conexión"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
