"use client";

import { useState } from "react";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Skeleton } from "@/components/ui/skeleton";
import { useUsuario } from "@/features/auth";
import { listarReservas, obtenerSedes, type FiltrosReservas } from "../api";
import { useConsulta } from "../use-consulta";
import { FiltrosReservas as Filtros, filtrosIniciales, type Filtros as ValoresFiltros } from "./filtros-reservas";
import { ListaReservas } from "./lista-reservas";

/** Convierte los filtros de la pantalla en los parámetros de la API (sin los vacíos ni "todas"). */
function aConsulta(f: ValoresFiltros): FiltrosReservas {
  return {
    desde: f.desde || undefined,
    hasta: f.hasta || undefined,
    sede_id: f.sede === "todas" ? undefined : Number(f.sede),
    espacio_id: f.cancha === "todas" ? undefined : Number(f.cancha),
    estado: f.estado === "activa" || f.estado === "cancelada" ? f.estado : undefined,
  };
}

/** Sección "Reservas" del panel: filtros + lista. */
export function PanelReservas() {
  const usuario = useUsuario();
  const esAdmin = usuario.rol === "admin";
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const consulta = aConsulta(filtros);
  const reservas = useConsulta(() => listarReservas(consulta), JSON.stringify(consulta));
  const sedes = useConsulta(obtenerSedes, "sedes");
  // Encargado y consulta solo ven las canchas de su sede.
  const sedesDelUsuario =
    sedes.estado.tipo === "listo" ? sedes.estado.datos.filter((s) => esAdmin || s.id === usuario.sede?.id) : [];

  return (
    <section aria-labelledby="titulo-reservas" className="space-y-5">
      <h1 id="titulo-reservas" className="text-2xl font-semibold">
        Reservas
      </h1>
      <Filtros filtros={filtros} sedes={sedesDelUsuario} puedeElegirSede={esAdmin} alCambiar={setFiltros} />

      {reservas.estado.tipo === "cargando" && (
        <div className="space-y-2" aria-busy="true" aria-label="Cargando reservas">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      )}
      {reservas.estado.tipo === "error" && <MensajeError mensaje={reservas.estado.mensaje} alReintentar={reservas.recargar} />}
      {reservas.estado.tipo === "listo" &&
        (reservas.estado.datos.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No hay reservas con estos filtros.</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {reservas.estado.datos.length === 1 ? "1 reserva" : `${reservas.estado.datos.length} reservas`}
              {reservas.estado.datos.length >= 500 && " (se muestran las primeras 500; usa los filtros)"}
            </p>
            <ListaReservas
              reservas={reservas.estado.datos}
              puedeCancelar={usuario.rol !== "consulta"}
              mostrarSede={esAdmin}
              alCambiar={reservas.recargar}
            />
          </>
        ))}
    </section>
  );
}
