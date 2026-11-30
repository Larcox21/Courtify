import Link from "next/link";
import { NOMBRE_SITIO } from "@/lib/sitio";

const grupos = [
  {
    titulo: "Reservas",
    enlaces: [
      { href: "/reservar", texto: "Reservar cancha" },
      { href: "/reservar/cancelar", texto: "Cancelar una reserva" },
    ],
  },
  {
    titulo: "Legal",
    enlaces: [
      { href: "/privacidad", texto: "Aviso de privacidad" },
      { href: "/terminos", texto: "Términos y condiciones" },
    ],
  },
  {
    titulo: "Personal",
    enlaces: [
      { href: "/admin", texto: "Panel del personal" },
      { href: "/api/docs", texto: "Documentación de la API" },
    ],
  },
];

/** Pie de la landing y de las páginas legales: enlaces reales y el aviso de que es un proyecto escolar. */
export function Pie() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 md:grid-cols-3 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <div className="space-y-3 md:col-span-3 lg:col-span-1">
          <p className="text-xl font-semibold">{NOMBRE_SITIO}</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Proyecto escolar con datos ficticios y pago simulado.
          </p>
        </div>
        {grupos.map((grupo) => (
          <nav key={grupo.titulo} aria-label={grupo.titulo} className="space-y-2">
            <p className="text-sm text-muted-foreground">{grupo.titulo}</p>
            <ul className="space-y-1">
              {grupo.enlaces.map((enlace) => (
                <li key={enlace.href}>
                  {/* /api/docs no es una página de Next (la sirve la API), por eso va con <a>. */}
                  {enlace.href.startsWith("/api") ? (
                    <a href={enlace.href} className="enlace inline-flex min-h-11 items-center">
                      {enlace.texto}
                    </a>
                  ) : (
                    <Link href={enlace.href} className="enlace inline-flex min-h-11 items-center">
                      {enlace.texto}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
