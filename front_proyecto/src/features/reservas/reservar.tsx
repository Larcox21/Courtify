"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Skeleton } from "@/components/ui/skeleton";
import { ahoraEnMexico, esFechaReal, sumarDias } from "@/lib/fecha-mx";
import { obtenerSedes, type Bloque, type ReservaCreada, type Sede } from "./api";
import { Confirmacion } from "./confirmacion";
import { PasoDatos } from "./paso-datos";
import { PasoElegir } from "./paso-elegir";
import type { DatosResumen } from "./resumen-reserva";
import { DIAS_DE_ANTICIPACION, alternarBloque, totalEstimado, type Seleccion } from "./seleccion";
import { useDisponibilidad } from "./use-disponibilidad";

type Paso = "elegir" | "datos" | "listo";

type EstadoSedes = { tipo: "cargando" } | { tipo: "error"; mensaje: string } | { tipo: "listo"; sedes: Sede[] };

/** Cancha y fecha que llegan en la URL (p. ej. desde la landing). Si no sirven, se ignoran. */
export type ReservaInicial = { canchaId?: number; fecha?: string };

/** La fecha de la URL solo se usa si es un día real entre hoy y 30 días adelante (hoy en México). */
function fechaInicial(fecha: string | undefined): string {
  const hoy = ahoraEnMexico().fecha;
  const valida = fecha !== undefined && esFechaReal(fecha) && fecha >= hoy && fecha <= sumarDias(hoy, DIAS_DE_ANTICIPACION);
  return valida ? fecha : hoy;
}

/** Flujo completo para reservar: elegir → datos → confirmación. */
export function Reservar({ inicial = {} }: { inicial?: ReservaInicial }) {
  const [sedes, setSedes] = useState<EstadoSedes>({ tipo: "cargando" });
  const [intento, setIntento] = useState(0);
  const [sedeId, setSedeId] = useState<number | null>(null);
  const [canchaId, setCanchaId] = useState<number | null>(null);
  const [fecha, setFecha] = useState(() => fechaInicial(inicial.fecha));
  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);
  const [paso, setPaso] = useState<Paso>("elegir");
  const [reserva, setReserva] = useState<ReservaCreada | null>(null);
  const { estado: disponibilidad, recargar } = useDisponibilidad(canchaId, fecha);

  useEffect(() => {
    obtenerSedes().then((r) => {
      if (!r.ok) return setSedes({ tipo: "error", mensaje: r.mensaje });
      // Una sede sin canchas activas no se muestra: no habría nada que reservar en ella.
      const conCanchas = r.datos.filter((s) => s.espacios.length > 0);
      setSedes({ tipo: "listo", sedes: conCanchas });
      // Si la URL trae una cancha que existe, se abre en esa; si no, en la primera.
      const pedida = conCanchas.find((s) => s.espacios.some((c) => c.id === inicial.canchaId));
      const sede = pedida ?? conCanchas[0];
      setSedeId(sede?.id ?? null);
      setCanchaId(pedida ? (inicial.canchaId ?? null) : (sede?.espacios[0]?.id ?? null));
    });
  }, [intento, inicial.canchaId]);

  // Al cambiar de paso, se regresa arriba para que se vea el inicio de la pantalla nueva.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [paso]);

  if (sedes.tipo === "cargando") return <Skeleton className="h-96 w-full" aria-label="Cargando sedes" />;
  if (sedes.tipo === "error") return <MensajeError mensaje={sedes.mensaje} alReintentar={() => setIntento((i) => i + 1)} />;
  if (sedes.sedes.length === 0 || sedeId === null || canchaId === null) {
    return <p className="text-muted-foreground">Por ahora no hay canchas disponibles para reservar.</p>;
  }

  const sede = sedes.sedes.find((s) => s.id === sedeId);
  const cancha = sede?.espacios.find((c) => c.id === canchaId);
  const resumen: DatosResumen | null =
    sede && cancha && seleccion
      ? { sede: sede.nombre, cancha: cancha.nombre, fecha, seleccion, totalCentavos: totalEstimado(cancha.precio_hora_centavos, seleccion) }
      : null;

  function elegirSede(id: number) {
    if (sedes.tipo !== "listo") return;
    setSedeId(id);
    setCanchaId(sedes.sedes.find((s) => s.id === id)?.espacios[0]?.id ?? null);
    setSeleccion(null);
  }

  function tocarBloque(bloque: Bloque) {
    if (disponibilidad.tipo === "listo") setSeleccion((s) => alternarBloque(s, bloque, disponibilidad.bloques));
  }

  function conflicto(mensaje: string) {
    toast.error(`${mensaje}. Alguien lo reservó antes; elige otro.`);
    setSeleccion(null);
    setPaso("elegir");
    recargar();
  }

  function reservarOtra() {
    setReserva(null);
    setSeleccion(null);
    setPaso("elegir");
    recargar();
  }

  if (paso === "listo" && reserva) return <Confirmacion reserva={reserva} alReservarOtra={reservarOtra} />;

  if (paso === "datos" && resumen) {
    return (
      <PasoDatos
        espacioId={canchaId}
        resumen={resumen}
        alVolver={() => setPaso("elegir")}
        alCrear={(r) => {
          setReserva(r);
          setPaso("listo");
        }}
        alConflicto={conflicto}
      />
    );
  }

  return (
    <PasoElegir
      sedes={sedes.sedes}
      sedeId={sedeId}
      canchaId={canchaId}
      fecha={fecha}
      seleccion={seleccion}
      disponibilidad={disponibilidad}
      resumen={resumen}
      alElegirSede={elegirSede}
      alElegirCancha={(id) => {
        setCanchaId(id);
        setSeleccion(null);
      }}
      alElegirFecha={(f) => {
        setFecha(f);
        setSeleccion(null);
      }}
      alTocarBloque={tocarBloque}
      alReintentar={recargar}
      alContinuar={() => setPaso("datos")}
    />
  );
}
