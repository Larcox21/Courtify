"use client";

import { SlidersHorizontalIcon } from "lucide-react";
import { useState } from "react";
import { Campo } from "@/components/shared/campo";
import { Button } from "@/components/ui/button";
import { ahoraEnMexico, semanaDe } from "@/lib/fecha-mx";
import type { Sede } from "../api";
import { CampoSeleccion } from "../campo-seleccion";

export type Filtros = { desde: string; hasta: string; sede: string; cancha: string; estado: string };

export function filtrosIniciales(): Filtros {
  return { desde: ahoraEnMexico().fecha, hasta: "", sede: "todas", cancha: "todas", estado: "activa" };
}

type Props = {
  filtros: Filtros;
  sedes: Sede[];
  /** Solo el admin elige sede; encargado y consulta siempre ven la suya. */
  puedeElegirSede: boolean;
  alCambiar: (filtros: Filtros) => void;
};

/** Atajos (Hoy, Semana, Próximas) y filtros. En celular los filtros se abren con un botón. */
export function FiltrosReservas({ filtros, sedes, puedeElegirSede, alCambiar }: Props) {
  const [abiertos, setAbiertos] = useState(false);
  const hoy = ahoraEnMexico().fecha;
  const semana = semanaDe(hoy);
  const atajos = [
    { etiqueta: "Hoy", desde: hoy, hasta: hoy },
    { etiqueta: "Esta semana", desde: semana.desde, hasta: semana.hasta },
    { etiqueta: "Próximas", desde: hoy, hasta: "" },
  ];
  const cambiar = (parcial: Partial<Filtros>) => alCambiar({ ...filtros, ...parcial });
  const sedesVisibles = puedeElegirSede && filtros.sede !== "todas" ? sedes.filter((s) => String(s.id) === filtros.sede) : sedes;
  const canchas = sedesVisibles.flatMap((s) => s.espacios.map((c) => ({ valor: String(c.id), etiqueta: puedeElegirSede ? `${c.nombre} · ${s.nombre}` : c.nombre })));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {atajos.map((a) => {
          const activo = filtros.desde === a.desde && filtros.hasta === a.hasta;
          return (
            <Button key={a.etiqueta} variant={activo ? "default" : "outline"} aria-pressed={activo} className="rounded-full" onClick={() => cambiar({ desde: a.desde, hasta: a.hasta })}>
              {a.etiqueta}
            </Button>
          );
        })}
        <Button variant="outline" className="rounded-full md:hidden" aria-expanded={abiertos} aria-controls="filtros-reservas" onClick={() => setAbiertos((v) => !v)}>
          <SlidersHorizontalIcon data-icon="inline-start" /> Filtros
        </Button>
      </div>

      <div id="filtros-reservas" className={`${abiertos ? "grid" : "hidden"} gap-3 sm:grid-cols-2 md:grid md:grid-cols-3 xl:grid-cols-5`}>
        <Campo id="desde" etiqueta="Desde" type="date" value={filtros.desde} onChange={(e) => cambiar({ desde: e.target.value })} />
        <Campo id="hasta" etiqueta="Hasta" type="date" value={filtros.hasta} min={filtros.desde || undefined} onChange={(e) => cambiar({ hasta: e.target.value })} />
        {puedeElegirSede && (
          <CampoSeleccion
            id="sede"
            etiqueta="Sede"
            valor={filtros.sede}
            opciones={[{ valor: "todas", etiqueta: "Todas" }, ...sedes.map((s) => ({ valor: String(s.id), etiqueta: s.nombre }))]}
            alCambiar={(sede) => cambiar({ sede, cancha: "todas" })}
          />
        )}
        <CampoSeleccion id="cancha" etiqueta="Cancha" valor={filtros.cancha} opciones={[{ valor: "todas", etiqueta: "Todas" }, ...canchas]} alCambiar={(cancha) => cambiar({ cancha })} />
        <CampoSeleccion
          id="estado"
          etiqueta="Estado"
          valor={filtros.estado}
          opciones={[
            { valor: "activa", etiqueta: "Activas" },
            { valor: "cancelada", etiqueta: "Canceladas" },
            { valor: "todas", etiqueta: "Todas" },
          ]}
          alCambiar={(estado) => cambiar({ estado })}
        />
      </div>
    </div>
  );
}
