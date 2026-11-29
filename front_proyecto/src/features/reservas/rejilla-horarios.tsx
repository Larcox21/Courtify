import { MensajeError } from "@/components/shared/mensaje-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fechaLarga, hora } from "@/lib/formato";
import type { Bloque } from "./api";
import { estaElegido, MAX_BLOQUES, type Seleccion } from "./seleccion";
import type { EstadoDisponibilidad } from "./use-disponibilidad";

type Props = {
  fecha: string;
  estado: EstadoDisponibilidad;
  seleccion: Seleccion | null;
  alTocar: (bloque: Bloque) => void;
  alReintentar: () => void;
};

/** Horarios del día. Los ocupados o que ya pasaron se ven rayados y no se pueden tocar; nunca se dice quién reservó. */
export function RejillaHorarios({ fecha, estado, seleccion, alTocar, alReintentar }: Props) {
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="text-base font-semibold">
        4. Horario del {fechaLarga(fecha)}{" "}
        <span className="font-normal text-muted-foreground">(1 a {MAX_BLOQUES} bloques seguidos)</span>
      </legend>

      {estado.tipo === "cargando" && (
        <div className="grid grid-cols-3 gap-2" aria-busy="true" aria-label="Cargando horarios">
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} className="h-11" />
          ))}
        </div>
      )}

      {estado.tipo === "error" && <MensajeError mensaje={estado.mensaje} alReintentar={alReintentar} />}

      {estado.tipo === "listo" && (
        <>
          {!estado.bloques.some((b) => b.libre) && (
            <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              No quedan horarios libres este día. Prueba otra fecha u otra cancha.
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {estado.bloques.map((bloque) => {
              const elegido = estaElegido(seleccion, bloque);
              return (
                <Button
                  key={bloque.inicio_min}
                  type="button"
                  variant={elegido ? "default" : "outline"}
                  aria-pressed={elegido}
                  disabled={!bloque.libre}
                  onClick={() => alTocar(bloque)}
                  className="h-auto min-h-11 flex-col gap-0 tabular-nums disabled:border-dashed disabled:bg-[repeating-linear-gradient(135deg,transparent_0_6px,var(--muted)_6px_12px)] disabled:opacity-70"
                >
                  {hora(bloque.inicio_min)}
                  {!bloque.libre && <span className="text-xs font-normal">no disponible</span>}
                </Button>
              );
            })}
          </div>
        </>
      )}
    </fieldset>
  );
}
