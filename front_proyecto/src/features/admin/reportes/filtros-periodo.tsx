"use client";

import { Campo } from "@/components/shared/campo";
import { Button } from "@/components/ui/button";
import { useUsuario } from "@/features/auth";
import { ahoraEnMexico, mesDe, semanaDe } from "@/lib/fecha-mx";
import { useConsulta } from "../use-consulta";
import { obtenerSedes, type FiltrosReporte } from "../api";
import { CampoSeleccion } from "../campo-seleccion";

export type Periodo = { tipo: "semana" | "mes" | "fechas"; desde: string; hasta: string; sede: string };

export function periodoInicial(): Periodo {
  return { tipo: "mes", ...mesDe(ahoraEnMexico().fecha), sede: "todas" };
}

export function aFiltrosReporte(p: Periodo): FiltrosReporte {
  return {
    desde: p.desde || undefined,
    hasta: p.hasta || undefined,
    sede_id: p.sede === "todas" ? undefined : Number(p.sede),
  };
}

type Props = { periodo: Periodo; alCambiar: (p: Periodo) => void };

/** Semana / Mes / Fechas a elegir, y la sede (solo el admin). */
export function FiltrosPeriodo({ periodo, alCambiar }: Props) {
  const usuario = useUsuario();
  const esAdmin = usuario.rol === "admin";
  const sedes = useConsulta(obtenerSedes, "sedes");
  const hoy = ahoraEnMexico().fecha;
  const opciones = [
    { tipo: "semana" as const, etiqueta: "Esta semana", rango: semanaDe(hoy) },
    { tipo: "mes" as const, etiqueta: "Este mes", rango: mesDe(hoy) },
    { tipo: "fechas" as const, etiqueta: "Fechas…", rango: { desde: periodo.desde, hasta: periodo.hasta } },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <Button
            key={o.tipo}
            variant={periodo.tipo === o.tipo ? "default" : "outline"}
            aria-pressed={periodo.tipo === o.tipo}
            className="rounded-full"
            onClick={() => alCambiar({ ...periodo, tipo: o.tipo, ...o.rango })}
          >
            {o.etiqueta}
          </Button>
        ))}
      </div>
      {(periodo.tipo === "fechas" || esAdmin) && (
        <div className="grid gap-3 sm:grid-cols-3">
          {periodo.tipo === "fechas" && (
            <>
              <Campo id="desde" etiqueta="Desde" type="date" value={periodo.desde} onChange={(e) => alCambiar({ ...periodo, desde: e.target.value })} />
              <Campo id="hasta" etiqueta="Hasta" type="date" value={periodo.hasta} min={periodo.desde || undefined} onChange={(e) => alCambiar({ ...periodo, hasta: e.target.value })} />
            </>
          )}
          {esAdmin && sedes.estado.tipo === "listo" && (
            <CampoSeleccion
              id="sede"
              etiqueta="Sede"
              valor={periodo.sede}
              opciones={[{ valor: "todas", etiqueta: "Todas" }, ...sedes.estado.datos.map((s) => ({ valor: String(s.id), etiqueta: s.nombre }))]}
              alCambiar={(sede) => alCambiar({ ...periodo, sede })}
            />
          )}
        </div>
      )}
    </div>
  );
}
