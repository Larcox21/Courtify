"use client";

import { es } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { ahoraEnMexico, fechaATexto, sumarDias, textoAFecha } from "@/lib/fecha-mx";
import { DIAS_DE_ANTICIPACION } from "./seleccion";

type Props = {
  fecha: string;
  alElegir: (fecha: string) => void;
};

/** Calendario de hoy a 30 días (hoy en México). Los días fuera de ese rango no se pueden elegir. */
export function CalendarioReserva({ fecha, alElegir }: Props) {
  const hoy = ahoraEnMexico().fecha;
  const primero = textoAFecha(hoy);
  const ultimo = textoAFecha(sumarDias(hoy, DIAS_DE_ANTICIPACION));

  return (
    <fieldset className="space-y-2">
      <legend className="text-base font-semibold">
        3. Fecha <span className="font-normal text-muted-foreground">(hoy a {DIAS_DE_ANTICIPACION} días)</span>
      </legend>
      <Calendar
        mode="single"
        required
        locale={es}
        selected={textoAFecha(fecha)}
        onSelect={(dia) => alElegir(fechaATexto(dia))}
        defaultMonth={textoAFecha(fecha)}
        startMonth={primero}
        endMonth={ultimo}
        disabled={[{ before: primero }, { after: ultimo }]}
        // Días de 44 px para tocarlos con el dedo; 40 px en laptop, donde hay tres columnas.
        className="rounded-xl border bg-card p-3 [--cell-size:--spacing(11)] lg:[--cell-size:--spacing(10)]"
      />
    </fieldset>
  );
}
