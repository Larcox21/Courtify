import { fechaCorta } from "@/lib/formato";
import type { Ocupacion } from "../api";

/** Barra horizontal de ocupación por cancha: nombre, porcentaje y horas. */
export function OcupacionPorCancha({ filas }: { filas: Ocupacion["por_espacio"] }) {
  if (filas.length === 0) return <p className="text-sm text-muted-foreground">No hay canchas en este periodo.</p>;
  return (
    <ul className="space-y-4">
      {filas.map((f) => (
        <li key={f.espacio_id} className="space-y-1.5">
          <div className="flex justify-between gap-3 text-sm">
            <span className="min-w-0 break-words">
              {f.espacio} <span className="text-muted-foreground">· {f.sede}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {f.porcentaje} % <span className="text-muted-foreground">({f.horas_reservadas} de {f.horas_disponibles} h)</span>
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-muted" aria-hidden>
            <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(f.porcentaje, 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Gráfica sencilla de ocupación por día (barras verticales con CSS, sin librerías).
 * Cada barra lleva su texto para el lector de pantalla.
 */
export function OcupacionPorDia({ filas }: { filas: Ocupacion["por_dia"] }) {
  if (filas.length === 0) return <p className="text-sm text-muted-foreground">No hay días en este periodo.</p>;
  const maximo = Math.max(...filas.map((f) => f.porcentaje), 1);
  // Con muchos días (un mes), el número se muestra cada 5 días para que no se encimen.
  const cadaCuanto = filas.length > 14 ? 5 : 1;
  return (
    <div className="overflow-x-auto">
      <ul className="flex h-44 min-w-full items-end gap-px" style={{ minWidth: `${filas.length * 10}px` }}>
        {filas.map((f, i) => (
          <li key={f.fecha} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className="sr-only">
              {fechaCorta(f.fecha)}: {f.porcentaje} % ({f.horas_reservadas} h)
            </span>
            <div
              aria-hidden
              title={`${fechaCorta(f.fecha)}: ${f.porcentaje} %`}
              className="w-full max-w-8 rounded-t-sm bg-primary"
              style={{ height: `${(f.porcentaje / maximo) * 85}%`, minHeight: f.porcentaje > 0 ? "2px" : "0" }}
            />
            <span aria-hidden className="text-[10px] leading-none text-muted-foreground tabular-nums">
              {i % cadaCuanto === 0 ? Number(f.fecha.slice(8)) : " "}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
