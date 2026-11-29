import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado } from "@/components/shared/encabezado";
import { Button } from "@/components/ui/button";
import { CancelarReserva } from "@/features/reservas";

export const metadata: Metadata = { title: "Cancelar una reserva" };

export default function PaginaCancelar() {
  return (
    <>
      <Encabezado
        titulo="Cancelar una reserva"
        acciones={
          <Button variant="outline" asChild>
            <Link href="/reservar">Reservar</Link>
          </Button>
        }
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <CancelarReserva />
      </main>
    </>
  );
}
