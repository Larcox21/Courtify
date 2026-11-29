import type { ReactNode } from "react";
import { NavegacionPublica } from "@/components/shared/navegacion-publica";
import { Pie } from "@/components/shared/pie";

type Props = {
  titulo: string;
  /** Fecha de la última actualización, ya escrita para leerse ("29 de noviembre de 2026"). */
  actualizado: string;
  /** Una o dos frases que explican el documento antes de entrar al detalle. */
  resumen: ReactNode;
  children: ReactNode;
};

/** Marco común del aviso de privacidad y de los términos: título, fecha, resumen y secciones en una columna fácil de leer. */
export function DocumentoLegal({ titulo, actualizado, resumen, children }: Props) {
  return (
    <>
      <NavegacionPublica />
      <main className="flex-1">
        <article className="mx-auto w-full max-w-6xl px-4 py-12 lg:py-20">
          <div className="max-w-[35rem]">
            <h1 className="text-4xl font-semibold tracking-tight text-balance break-words sm:text-5xl">{titulo}</h1>
            <p className="mt-3 text-sm text-muted-foreground">Última actualización: {actualizado}</p>
            <div className="mt-8 rounded-xl bg-aviso p-5 text-aviso-texto">{resumen}</div>
            <div className="mt-12 space-y-12 leading-relaxed">{children}</div>
          </div>
        </article>
      </main>
      <Pie />
    </>
  );
}

/** Una sección del documento: su título y su contenido (párrafos y listas). */
export function Seccion({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-4">
      <h2 id={id} className="text-2xl font-semibold tracking-tight text-balance">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

/** Lista con viñetas para el texto legal. */
export function Lista({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">{children}</ul>;
}
