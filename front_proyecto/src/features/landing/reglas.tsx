import { DIAS_DE_ANTICIPACION, PORCENTAJE_ANTICIPO } from "@/features/reservas";

// Las mismas reglas que revisa la API (back_proyecto/src/modules/reservas). Aquí solo se explican.
const reglas = [
  {
    titulo: "Sin empalmes",
    texto: "Si dos personas piden la misma hora, solo una la obtiene.",
  },
  {
    titulo: `Hasta ${DIAS_DE_ANTICIPACION} días antes`,
    texto: "Empiezan en punto, en la hora de Puebla.",
  },
  {
    titulo: `Anticipo del ${PORCENTAJE_ANTICIPO} %, simulado`,
    texto: "No se cobra nada y nunca pedimos datos de tarjeta.",
  },
  {
    titulo: "Cancela hasta 2 horas antes",
    texto: "Con tu código y tu correo, desde esta web.",
  },
];

/** Reglas del negocio en renglones: el título a la izquierda y la explicación a la derecha. */
export function Reglas() {
  return (
    <section aria-labelledby="reglas-titulo" className="py-20 lg:py-28">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <h2 id="reglas-titulo" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          Reglas sin letra chica
        </h2>
        <dl className="divide-y border-y">
          {reglas.map((regla) => (
            <div key={regla.titulo} className="grid gap-2 py-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-8">
              <dt className="text-xl font-semibold tracking-tight">{regla.titulo}</dt>
              <dd className="text-pretty text-muted-foreground">{regla.texto}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
