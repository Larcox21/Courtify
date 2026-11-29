import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ahoraEnMexico } from "@/lib/fecha-mx";
import { capitalizar, dinero, fechaCorta, horario } from "@/lib/formato";
import type { ReservaPanel } from "../api";
import { BotonCancelar } from "./boton-cancelar";

type Props = {
  reservas: ReservaPanel[];
  puedeCancelar: boolean;
  mostrarSede: boolean;
  alCambiar: () => void;
};

type Estado = "activa" | "cancelada" | "pasada";

/** Una reserva activa cuya hora ya terminó se muestra como "pasada" (en la base sigue "activa"). */
function estadoVisible(r: ReservaPanel, ahora: { fecha: string; minutos: number }): Estado {
  if (r.estado === "cancelada") return "cancelada";
  const yaPaso = r.fecha < ahora.fecha || (r.fecha === ahora.fecha && r.fin_min <= ahora.minutos);
  return yaPaso ? "pasada" : "activa";
}

function Etiqueta({ estado }: { estado: Estado }) {
  const variante = estado === "activa" ? "default" : estado === "pasada" ? "secondary" : "outline";
  return <Badge variant={variante}>{estado}</Badge>;
}

/** Laptop o más: tabla. Celular: tarjetas en una columna; tablet: en dos. */
export function ListaReservas({ reservas, puedeCancelar, mostrarSede, alCambiar }: Props) {
  const ahora = ahoraEnMexico();
  const filas = reservas.map((r) => ({ r, estado: estadoVisible(r, ahora) }));
  const accion = (r: ReservaPanel, estado: Estado) =>
    puedeCancelar && estado === "activa" ? <BotonCancelar reserva={r} alCancelar={alCambiar} /> : null;
  const cancha = (r: ReservaPanel) => (mostrarSede ? `${r.espacio.nombre} · ${r.sede.nombre}` : r.espacio.nombre);

  return (
    <>
      <div className="hidden lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha y horario</TableHead>
              <TableHead>Cancha</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead className="text-right">Total / anticipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filas.map(({ r, estado }) => (
              <TableRow key={r.id} className={estado === "activa" ? "" : "text-muted-foreground"}>
                <TableCell className="tabular-nums">
                  <p className="font-medium">{capitalizar(fechaCorta(r.fecha))}</p>
                  <p>{horario(r.inicio_min, r.fin_min)}</p>
                </TableCell>
                <TableCell className="whitespace-normal">
                  <p>{r.espacio.nombre}</p>
                  {mostrarSede && <p className="text-muted-foreground">{r.sede.nombre}</p>}
                </TableCell>
                <TableCell className="max-w-72 min-w-48 whitespace-normal">
                  <p className="font-medium break-words">{r.cliente_nombre}</p>
                  <p className="wrap-anywhere">{r.cliente_correo}</p>
                  {r.cliente_telefono && <p>{r.cliente_telefono}</p>}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  <p>{dinero(r.total_centavos)}</p>
                  <p className="text-muted-foreground">{dinero(r.anticipo_centavos)}</p>
                </TableCell>
                <TableCell>
                  <Etiqueta estado={estado} />
                </TableCell>
                <TableCell className="text-right">{accion(r, estado)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
        {filas.map(({ r, estado }) => (
          <li key={r.id}>
            <Card className={estado === "cancelada" ? "border-dashed" : ""}>
              <CardContent className="space-y-1 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-semibold tabular-nums">
                    {capitalizar(fechaCorta(r.fecha))} ·{" "}
                    <span className="whitespace-nowrap">{horario(r.inicio_min, r.fin_min)}</span>
                  </p>
                  <Etiqueta estado={estado} />
                </div>
                <p>
                  {cancha(r)} · <span className="break-words">{r.cliente_nombre}</span>
                </p>
                <p className="wrap-anywhere text-muted-foreground">{r.cliente_correo}</p>
                {r.cliente_telefono && <p className="text-muted-foreground">{r.cliente_telefono}</p>}
                <p className="tabular-nums text-muted-foreground">
                  Total {dinero(r.total_centavos)} · anticipo {dinero(r.anticipo_centavos)}
                </p>
                {accion(r, estado) && <div className="flex justify-end pt-2">{accion(r, estado)}</div>}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
