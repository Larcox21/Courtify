"use client";

import { Button } from "@/components/ui/button";
import { tipoCancha } from "@/lib/formato";
import type { Bloque, Sede } from "./api";
import { CalendarioReserva } from "./calendario-reserva";
import { RejillaHorarios } from "./rejilla-horarios";
import { BarraResumen, TarjetaResumen, type DatosResumen } from "./resumen-reserva";
import { SelectorOpciones } from "./selector-opciones";
import type { Seleccion } from "./seleccion";
import type { EstadoDisponibilidad } from "./use-disponibilidad";

type Props = {
  sedes: Sede[];
  sedeId: number;
  canchaId: number;
  fecha: string;
  seleccion: Seleccion | null;
  disponibilidad: EstadoDisponibilidad;
  resumen: DatosResumen | null;
  alElegirSede: (id: number) => void;
  alElegirCancha: (id: number) => void;
  alElegirFecha: (fecha: string) => void;
  alTocarBloque: (bloque: Bloque) => void;
  alReintentar: () => void;
  alContinuar: () => void;
};

/**
 * Paso 1: sede, cancha, fecha y horario.
 * Celular: todo en una columna y el resumen en una barra fija abajo.
 * Tablet: fecha y horarios lado a lado. Laptop o más: además, el resumen en una tercera columna.
 */
export function PasoElegir(p: Props) {
  const sede = p.sedes.find((s) => s.id === p.sedeId);
  const botonContinuar = (
    <Button size="lg" onClick={p.alContinuar} disabled={!p.resumen}>
      Continuar
    </Button>
  );

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-6">
        <SelectorOpciones
          titulo="1. Sede"
          opciones={p.sedes.map((s) => ({ valor: s.id, etiqueta: s.nombre }))}
          elegida={p.sedeId}
          alElegir={p.alElegirSede}
        />
        <SelectorOpciones
          titulo="2. Cancha"
          opciones={(sede?.espacios ?? []).map((c) => ({ valor: c.id, etiqueta: `${c.nombre} · ${tipoCancha(c.tipo)}` }))}
          elegida={p.canchaId}
          alElegir={p.alElegirCancha}
        />
        <CalendarioReserva fecha={p.fecha} alElegir={p.alElegirFecha} />
      </div>

      <RejillaHorarios
        fecha={p.fecha}
        estado={p.disponibilidad}
        seleccion={p.seleccion}
        alTocar={p.alTocarBloque}
        alReintentar={p.alReintentar}
      />

      <aside className="hidden lg:block">
        <div className="sticky top-4">
          <TarjetaResumen datos={p.resumen}>
            <Button size="lg" className="w-full" onClick={p.alContinuar} disabled={!p.resumen}>
              Continuar
            </Button>
          </TarjetaResumen>
        </div>
      </aside>

      {p.resumen && <BarraResumen datos={p.resumen}>{botonContinuar}</BarraResumen>}
    </div>
  );
}
