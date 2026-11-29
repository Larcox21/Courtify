"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useSesion } from "@/features/auth";
import { fechaCorta, horario } from "@/lib/formato";
import { cancelarDesdePanel, type ReservaPanel } from "../api";

type Props = { reserva: ReservaPanel; alCancelar: () => void };

/** Cancelar desde el panel, siempre con un diálogo de confirmación antes de enviar. */
export function BotonCancelar({ reserva, alCancelar }: Props) {
  const { vencida } = useSesion();
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    setEnviando(true);
    const r = await cancelarDesdePanel(reserva.id);
    setEnviando(false);
    if (r.ok) {
      toast.success("Reserva cancelada. El horario quedó libre.");
      return alCancelar();
    }
    if (r.estado === 401) return vencida();
    toast.error(r.mensaje);
    if (r.estado === 409) alCancelar(); // ya estaba cancelada: se recarga la lista
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" disabled={enviando}>
          {enviando ? "Cancelando…" : "Cancelar"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Cancelar esta reserva?</AlertDialogTitle>
          <AlertDialogDescription>
            {reserva.cliente_nombre} · {reserva.espacio.nombre} · {fechaCorta(reserva.fecha)},{" "}
            {horario(reserva.inicio_min, reserva.fin_min)}. El horario quedará libre para otros clientes. No se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>No, volver</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirmar}>
            Sí, cancelar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
