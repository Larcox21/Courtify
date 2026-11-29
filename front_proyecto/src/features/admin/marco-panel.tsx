"use client";

import { LogOutIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useSesion, useUsuario } from "@/features/auth";
import { cn } from "@/lib/utils";
import { nombreRol } from "@/lib/formato";

const secciones = [
  { href: "/admin", etiqueta: "Reservas", corta: "Reservas", soloGestion: false },
  { href: "/admin/reportes", etiqueta: "Reportes", corta: "Reportes", soloGestion: true },
  { href: "/admin/clientes", etiqueta: "Clientes frecuentes", corta: "Clientes", soloGestion: true },
] as const;

/**
 * Estructura del panel. Celular y tablet: barra arriba con pestañas.
 * Laptop o más: menú lateral con el usuario y "Cerrar sesión" abajo.
 * El rol "consulta" no ve Reportes ni Clientes (la API también se lo impide).
 */
export function MarcoPanel({ children }: { children: ReactNode }) {
  const usuario = useUsuario();
  const { salir } = useSesion();
  const ruta = usePathname();
  const visibles = secciones.filter((s) => !s.soloGestion || usuario.rol !== "consulta");
  const quien = `${nombreRol(usuario.rol)} · ${usuario.sede?.nombre ?? "Todas las sedes"}`;

  const enlaces = (vertical: boolean) =>
    visibles.map((s) => {
      const activa = ruta === s.href;
      return (
        <Link
          key={s.href}
          href={s.href}
          aria-current={activa ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
            vertical ? "hover:bg-muted" : "border-b-2 border-transparent rounded-none",
            activa && (vertical ? "bg-accent text-accent-foreground" : "border-primary text-foreground"),
            !activa && !vertical && "text-muted-foreground",
          )}
        >
          {/* En las pestañas del celular, el nombre corto para que quepan a 320 px. */}
          {vertical ? s.etiqueta : s.corta}
        </Link>
      );
    });

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* Celular y tablet */}
      <header className="border-b bg-card lg:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-2">
          <div className="min-w-0">
            <p className="font-semibold">Panel</p>
            <p className="truncate text-xs text-muted-foreground">{quien}</p>
          </div>
          <Button variant="ghost" onClick={salir}>
            <LogOutIcon data-icon="inline-start" /> Salir
          </Button>
        </div>
        <nav aria-label="Secciones del panel" className="flex overflow-x-auto px-2">
          {enlaces(false)}
        </nav>
      </header>

      {/* Laptop y escritorio */}
      <aside className="hidden w-60 shrink-0 flex-col border-r bg-card p-4 lg:flex">
        <p className="mb-4 px-3 text-lg font-semibold">Panel</p>
        <nav aria-label="Secciones del panel" className="flex flex-col gap-1">
          {enlaces(true)}
        </nav>
        <div className="mt-auto space-y-3 border-t pt-4">
          <div className="px-3 text-sm">
            <p className="font-medium break-words">{usuario.nombre}</p>
            <p className="text-muted-foreground">{quien}</p>
          </div>
          <Button variant="outline" className="w-full" onClick={salir}>
            <LogOutIcon data-icon="inline-start" /> Cerrar sesión
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 lg:px-8">{children}</main>
    </div>
  );
}

/** Para las secciones que el rol "consulta" no puede ver. */
export function SoloGestion({ children }: { children: ReactNode }) {
  const usuario = useUsuario();
  if (usuario.rol === "consulta") {
    return <p className="text-muted-foreground">Tu rol (consulta) solo puede ver las reservas de tu sede.</p>;
  }
  return children;
}
