import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado } from "@/components/shared/encabezado";
import { Button } from "@/components/ui/button";
import { Reservar } from "@/features/reservas";

export const metadata: Metadata = { title: "Reservar cancha" };

export default function PaginaReservar() {
  return (
    <>
      <Encabezado
        titulo="Reservar cancha"
        acciones={
          <Button variant="outline" asChild>
            <Link href="/reservar/cancelar">Cancelar una reserva</Link>
          </Button>
        }
      />
      {/* pb-32: espacio para la barra fija del resumen en celular y tablet. */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-32 lg:pb-12">
        <Reservar />
      </main>
    </>
  );
}
