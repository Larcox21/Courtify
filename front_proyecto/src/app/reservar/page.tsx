import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado } from "@/components/shared/encabezado";
import { Button } from "@/components/ui/button";
import { Reservar } from "@/features/reservas";

export const metadata: Metadata = { title: "Reservar cancha" };

/** Lee un parámetro de la URL como texto (si viene repetido, toma el primero). */
function texto(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

// La landing manda ?cancha=ID&fecha=AAAA-MM-DD para abrir el formulario en esa cancha y ese día.
export default async function PaginaReservar({ searchParams }: PageProps<"/reservar">) {
  const parametros = await searchParams;
  const cancha = Number(texto(parametros.cancha));
  const inicial = { canchaId: Number.isInteger(cancha) && cancha > 0 ? cancha : undefined, fecha: texto(parametros.fecha) };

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
        <Reservar inicial={inicial} />
      </main>
    </>
  );
}
