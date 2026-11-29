"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { obtenerDisponibilidad, type Cancha, type Sede } from "@/features/reservas";
import { ahoraEnMexico, sumarDias } from "@/lib/fecha-mx";
import { fechaLarga, hora, tipoCancha } from "@/lib/formato";

const HORAS_A_LA_VISTA = 6; // en cada cancha se muestran las primeras horas libres; el resto, en /reservar

type Fila = { cancha: Cancha; libres: number[] };
type Estado =
  | { tipo: "cargando" }
  | { tipo: "error"; mensaje: string }
  | { tipo: "listo"; fecha: string; esHoy: boolean; filas: Fila[] };

/**
 * Hoy, o mañana si la sede ya no tiene horas por empezar. Se calcula en el navegador (al abrir la página),
 * no al compilar, para que siempre sea el día real en México.
 */
function diaAConsultar(sede: Sede): { fecha: string; esHoy: boolean } {
  const ahora = ahoraEnMexico();
  const ultimoInicio = sede.cierra_min - sede.bloque_min;
  return ahora.minutos < ultimoInicio ? { fecha: ahora.fecha, esHoy: true } : { fecha: sumarDias(ahora.fecha, 1), esHoy: false };
}

/** Portada: las horas libres de cada cancha de una sede, en vivo desde la API (sin datos de nadie). */
export function HorariosLibres({ sedes }: { sedes: Sede[] }) {
  const [sedeId, setSedeId] = useState(sedes[0]?.id ?? 0);
  const [estado, setEstado] = useState<Estado>({ tipo: "cargando" });
  const [intento, setIntento] = useState(0);
  const sede = sedes.find((s) => s.id === sedeId) ?? sedes[0];

  useEffect(() => {
    if (!sede) return;
    let vigente = true; // si cambian de sede antes de que llegue la respuesta, se ignora la vieja
    const { fecha, esHoy } = diaAConsultar(sede);
    setEstado({ tipo: "cargando" });
    Promise.all(sede.espacios.map((c) => obtenerDisponibilidad(c.id, fecha))).then((respuestas) => {
      if (!vigente) return;
      const fallo = respuestas.find((r) => !r.ok);
      if (fallo && !fallo.ok) return setEstado({ tipo: "error", mensaje: fallo.mensaje });
      const filas = sede.espacios.map((cancha, i) => {
        const r = respuestas[i];
        const libres = r?.ok ? r.datos.filter((b) => b.libre).map((b) => b.inicio_min) : [];
        return { cancha, libres };
      });
      setEstado({ tipo: "listo", fecha, esHoy, filas });
    });
    return () => {
      vigente = false;
    };
  }, [sede, intento]);

  return (
    // Es la "imagen" de la portada: un recuadro con datos reales en lugar de una foto de banco.
    <figure aria-labelledby="horarios-titulo" className="min-w-0 rounded-2xl border bg-card p-4 shadow-sm sm:p-6 xl:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="horarios-titulo" className="text-xl font-semibold">
          Horas libres
        </h2>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {estado.tipo === "listo" ? `${estado.esHoy ? "Hoy" : "Mañana"}, ${fechaLarga(estado.fecha)}` : "Consultando…"}
        </p>
      </div>

      {sedes.length > 1 && (
        <div role="group" aria-label="Sede" className="mt-4 grid gap-1 rounded-lg bg-muted p-1 sm:grid-cols-2">
          {sedes.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === sedeId}
              onClick={() => setSedeId(s.id)}
              className="min-h-11 rounded-md px-2 py-1 text-sm leading-tight text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px aria-pressed:bg-primary aria-pressed:font-medium aria-pressed:text-primary-foreground"
            >
              {s.nombre}
            </button>
          ))}
        </div>
      )}

      <div className="mt-2">
        {estado.tipo === "cargando" && (
          <div className="space-y-3 py-3" aria-label="Cargando horas libres">
            {(sede?.espacios ?? []).map((c) => (
              <Skeleton key={c.id} className="h-16 w-full" />
            ))}
          </div>
        )}
        {estado.tipo === "error" && (
          <div className="py-3">
            <MensajeError mensaje={estado.mensaje} alReintentar={() => setIntento((n) => n + 1)} />
          </div>
        )}
        {estado.tipo === "listo" && (
          <ul className="divide-y">
            {estado.filas.map((fila) => (
              <FilaCancha key={fila.cancha.id} fila={fila} fecha={estado.fecha} />
            ))}
          </ul>
        )}
      </div>

      <p className="mt-2 border-t pt-3 text-sm text-muted-foreground">
        Datos de la demo al abrir esta página. Al reservar se vuelve a revisar cada hora.
      </p>
    </figure>
  );
}

function FilaCancha({ fila, fecha }: { fila: Fila; fecha: string }) {
  const { cancha, libres } = fila;
  const visibles = libres.slice(0, HORAS_A_LA_VISTA);
  const restantes = libres.length - visibles.length;

  return (
    <li className="grid gap-3 py-4 xl:py-6 sm:grid-cols-[minmax(0,8rem)_minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <p className="font-medium break-words">{cancha.nombre}</p>
        <p className="text-sm text-muted-foreground">{tipoCancha(cancha.tipo)}</p>
      </div>
      {libres.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sin horas libres este día</p>
      ) : (
        <ul aria-label={`Horas libres en ${cancha.nombre}`} className="flex min-w-0 flex-wrap gap-1.5">
          {visibles.map((inicio) => (
            <li key={inicio} className="rounded-md bg-accent px-2 py-1 text-sm text-accent-foreground tabular-nums">
              {hora(inicio)}
            </li>
          ))}
          {restantes > 0 && <li className="px-1 py-1 text-sm text-muted-foreground">y {restantes} más</li>}
        </ul>
      )}
      {libres.length > 0 && (
        <Button variant="outline" asChild className="w-full sm:w-auto">
          <Link href={`/reservar?cancha=${cancha.id}&fecha=${fecha}`}>
            Elegir hora<span className="sr-only"> en {cancha.nombre}</span>
          </Link>
        </Button>
      )}
    </li>
  );
}
