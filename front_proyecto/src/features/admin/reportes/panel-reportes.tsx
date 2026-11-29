"use client";

import { useState } from "react";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { dinero, fechaCorta } from "@/lib/formato";
import { obtenerIngresos, obtenerOcupacion, type Ingresos, type Ocupacion } from "../api";
import { useConsulta } from "../use-consulta";
import { aFiltrosReporte, FiltrosPeriodo, periodoInicial } from "./filtros-periodo";
import { OcupacionPorCancha, OcupacionPorDia } from "./graficas";

function Cifra({ titulo, valor, nota }: { titulo: string; valor: string; nota?: string }) {
  return (
    <Card>
      <CardContent>
        <p className="text-sm text-muted-foreground">{titulo}</p>
        <p className="text-3xl font-semibold tabular-nums">{valor}</p>
        {nota && <p className="text-xs text-muted-foreground">{nota}</p>}
      </CardContent>
    </Card>
  );
}

function Resumen({ ocupacion, ingresos }: { ocupacion: Ocupacion; ingresos: Ingresos }) {
  const reservadas = ocupacion.por_espacio.reduce((s, f) => s + f.horas_reservadas, 0);
  const disponibles = ocupacion.por_espacio.reduce((s, f) => s + f.horas_disponibles, 0);
  const porcentaje = disponibles > 0 ? Math.round((reservadas / disponibles) * 1000) / 10 : 0;
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Del {fechaCorta(ocupacion.periodo.desde)} al {fechaCorta(ocupacion.periodo.hasta)}
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Cifra titulo="Ocupación" valor={`${porcentaje} %`} nota={`${reservadas} de ${disponibles} horas`} />
        <Cifra titulo="Anticipos (simulados)" valor={dinero(ingresos.anticipo_centavos)} nota="No se cobró nada: es una demo" />
        <Cifra titulo="Total de las reservas" valor={dinero(ingresos.total_centavos)} />
        <Cifra titulo="Reservas activas" valor={String(ingresos.reservas)} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ocupación por cancha</CardTitle>
          </CardHeader>
          <CardContent>
            <OcupacionPorCancha filas={ocupacion.por_espacio} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ocupación por día</CardTitle>
          </CardHeader>
          <CardContent>
            <OcupacionPorDia filas={ocupacion.por_dia} />
          </CardContent>
        </Card>
      </div>
      {ingresos.por_sede.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Por sede</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y text-sm">
              {ingresos.por_sede.map((s) => (
                <li key={s.sede_id} className="flex flex-wrap justify-between gap-2 py-2 tabular-nums">
                  <span className="font-medium">{s.sede}</span>
                  <span>
                    {s.reservas === 1 ? "1 reserva" : `${s.reservas} reservas`} · total {dinero(s.total_centavos)} · anticipos {dinero(s.anticipo_centavos)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/** Sección "Reportes": ocupación e ingresos (ERP básico) del periodo elegido. */
export function PanelReportes() {
  const [periodo, setPeriodo] = useState(periodoInicial);
  const filtros = aFiltrosReporte(periodo);
  const clave = JSON.stringify(filtros);
  const ocupacion = useConsulta(() => obtenerOcupacion(filtros), clave);
  const ingresos = useConsulta(() => obtenerIngresos(filtros), clave);
  const recargar = () => {
    ocupacion.recargar();
    ingresos.recargar();
  };

  return (
    <section aria-labelledby="titulo-reportes" className="space-y-5">
      <h1 id="titulo-reportes" className="text-2xl font-semibold">
        Reportes
      </h1>
      <FiltrosPeriodo periodo={periodo} alCambiar={setPeriodo} />
      {(ocupacion.estado.tipo === "error" || ingresos.estado.tipo === "error") && (
        <MensajeError
          mensaje={ocupacion.estado.tipo === "error" ? ocupacion.estado.mensaje : ingresos.estado.tipo === "error" ? ingresos.estado.mensaje : ""}
          alReintentar={recargar}
        />
      )}
      {(ocupacion.estado.tipo === "cargando" || ingresos.estado.tipo === "cargando") && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="Cargando reportes">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      )}
      {ocupacion.estado.tipo === "listo" && ingresos.estado.tipo === "listo" && (
        <Resumen ocupacion={ocupacion.estado.datos} ingresos={ingresos.estado.datos} />
      )}
    </section>
  );
}
