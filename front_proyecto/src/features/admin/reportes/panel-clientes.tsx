"use client";

import { useState } from "react";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { capitalizar, dinero, fechaCorta } from "@/lib/formato";
import { obtenerClientesFrecuentes, type ClientesFrecuentes } from "../api";
import { useConsulta } from "../use-consulta";
import { aFiltrosReporte, FiltrosPeriodo, periodoInicial } from "./filtros-periodo";

function Lista({ clientes }: { clientes: ClientesFrecuentes["clientes"] }) {
  if (clientes.length === 0) {
    return <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No hubo reservas en este periodo.</p>;
  }
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Correo</TableHead>
              <TableHead className="text-right">Reservas</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Última reserva</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientes.map((c) => (
              <TableRow key={c.cliente_correo}>
                <TableCell className="max-w-56 font-medium break-words whitespace-normal">{c.cliente_nombre}</TableCell>
                <TableCell className="max-w-64 wrap-anywhere whitespace-normal">{c.cliente_correo}</TableCell>
                <TableCell className="text-right tabular-nums">{c.reservas}</TableCell>
                <TableCell className="text-right tabular-nums">{dinero(c.total_centavos)}</TableCell>
                <TableCell>{capitalizar(fechaCorta(c.ultima_fecha))}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="grid gap-3 md:hidden">
        {clientes.map((c) => (
          <li key={c.cliente_correo}>
            <Card>
              <CardContent className="space-y-1 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 font-semibold break-words">{c.cliente_nombre}</p>
                  <p className="shrink-0 tabular-nums">{c.reservas === 1 ? "1 reserva" : `${c.reservas} reservas`}</p>
                </div>
                <p className="wrap-anywhere text-muted-foreground">{c.cliente_correo}</p>
                <p className="text-muted-foreground tabular-nums">
                  Total {dinero(c.total_centavos)} · última: {fechaCorta(c.ultima_fecha)}
                </p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Sección "Clientes frecuentes" (CRM básico): clientes agrupados por correo, de más a menos reservas. */
export function PanelClientes() {
  const [periodo, setPeriodo] = useState(periodoInicial);
  const filtros = aFiltrosReporte(periodo);
  const { estado, recargar } = useConsulta(() => obtenerClientesFrecuentes(filtros), JSON.stringify(filtros));

  return (
    <section aria-labelledby="titulo-clientes" className="space-y-5">
      <div>
        <h1 id="titulo-clientes" className="text-2xl font-semibold">
          Clientes frecuentes
        </h1>
        <p className="text-sm text-muted-foreground">Hasta 50 clientes, de más a menos reservas activas.</p>
      </div>
      <FiltrosPeriodo periodo={periodo} alCambiar={setPeriodo} />
      {estado.tipo === "cargando" && <Skeleton className="h-48 w-full" aria-label="Cargando clientes" />}
      {estado.tipo === "error" && <MensajeError mensaje={estado.mensaje} alReintentar={recargar} />}
      {estado.tipo === "listo" && <Lista clientes={estado.datos.clientes} />}
    </section>
  );
}
