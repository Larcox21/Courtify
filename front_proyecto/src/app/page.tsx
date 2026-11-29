import Link from "next/link";
import { Button } from "@/components/ui/button";

// Página temporal: la landing de verdad se hace en la etapa 5. Por ahora solo lleva a las pantallas.
export default function Inicio() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-semibold">Reservaciones de canchas</h1>
      <p className="text-muted-foreground">Reserva una cancha de fútbol sin llamadas ni empalmes.</p>
      <div className="flex flex-wrap gap-2">
        <Button size="lg" asChild>
          <Link href="/reservar">Reservar cancha</Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href="/reservar/cancelar">Cancelar una reserva</Link>
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        ¿Eres del personal? <Link href="/admin" className="underline underline-offset-4">Entra al panel</Link>. ·{" "}
        <a href="/api/docs" className="underline underline-offset-4">Documentación de la API</a>
      </p>
    </main>
  );
}
