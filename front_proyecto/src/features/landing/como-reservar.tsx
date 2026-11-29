import { MAX_BLOQUES } from "@/features/reservas";

const pasos = [
  { titulo: "Elige cancha y hora", texto: `Sede, cancha, día y de 1 a ${MAX_BLOQUES} horas seguidas.` },
  { titulo: "Deja tus datos", texto: "Nombre y correo. Ves el total antes de confirmar." },
  { titulo: "Guarda tu código", texto: "Sale una sola vez y te sirve para cancelar." },
];

/** Los pasos reales de /reservar, en el mismo orden en que aparecen en la pantalla. */
export function ComoReservar() {
  return (
    <section aria-labelledby="pasos-titulo" className="bg-secondary py-20 text-secondary-foreground lg:py-28">
      <div className="mx-auto w-full max-w-6xl px-4">
        <h2 id="pasos-titulo" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          Así apartas tu hora
        </h2>
        {/* Lista ordenada real: el número grande sale del contador de la lista, no de un texto aparte. */}
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {pasos.map((paso) => (
            <li
              key={paso.titulo}
              className="min-w-0 border-t border-foreground/15 pt-6 before:block before:text-6xl before:leading-none before:font-semibold before:text-primary before:tabular-nums before:content-[counter(list-item)]"
            >
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">{paso.titulo}</h3>
              <p className="mt-2 max-w-[36ch] text-pretty text-muted-foreground">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
