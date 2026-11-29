// Página temporal: la landing de verdad se hace en la etapa 5 y la reserva en la etapa 4.
export default function Inicio() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-semibold">Reservaciones de canchas</h1>
      <p>
        La página de reservas está en construcción. Mientras tanto, la API ya funciona y se puede probar desde su
        documentación.
      </p>
      <a
        href="/api/docs"
        className="self-start rounded-md border border-current px-4 py-2 font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Ver la documentación de la API
      </a>
    </main>
  );
}
