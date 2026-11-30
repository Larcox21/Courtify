"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Campo } from "@/components/shared/campo";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RESPONSABLE } from "@/lib/sitio";
import { useEnLinea } from "@/pwa";
import { crearReserva, type ReservaCreada } from "./api";
import { TarjetaResumen, type DatosResumen } from "./resumen-reserva";

type Props = {
  espacioId: number;
  resumen: DatosResumen;
  alVolver: () => void;
  alCrear: (reserva: ReservaCreada) => void;
  /** El horario se ocupó mientras el cliente llenaba sus datos (409). */
  alConflicto: (mensaje: string) => void;
};

const CAMPOS = ["cliente_nombre", "cliente_correo", "cliente_telefono", "acepta_terminos"] as const;
type Errores = Partial<Record<(typeof CAMPOS)[number], string>>;

/** Paso 2: nombre, correo, teléfono (opcional) y aceptar los términos. El anticipo es simulado. */
export function PasoDatos({ espacioId, resumen, alVolver, alCrear, alConflicto }: Props) {
  const [acepta, setAcepta] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  // Sin conexión no se puede reservar: el botón se apaga y lo dice (CLAUDE.md, PWA).
  const enLinea = useEnLinea();

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setErrorGeneral(null);
    if (!acepta) {
      setErrores({ acepta_terminos: "Debes aceptar el aviso de privacidad y los términos" });
      return;
    }
    setErrores({});
    setEnviando(true);
    const telefono = String(form.get("telefono") ?? "").trim();
    const r = await crearReserva({
      espacio_id: espacioId,
      fecha: resumen.fecha,
      inicio_min: resumen.seleccion.inicio_min,
      fin_min: resumen.seleccion.fin_min,
      cliente_nombre: String(form.get("nombre") ?? ""),
      cliente_correo: String(form.get("correo") ?? ""),
      cliente_telefono: telefono || undefined,
      acepta_terminos: true,
    });
    setEnviando(false);

    if (r.ok) return alCrear(r.datos);
    if (r.estado === 409) return alConflicto(r.mensaje);
    // Errores por campo (400): la API dice cuál campo falló y por qué. Solo se marcan los campos
    // que están en esta pantalla; si falló otro dato (p. ej. la fecha), se muestra el mensaje de la API.
    const porCampo: Errores = {};
    for (const campo of CAMPOS) {
      const mensaje = r.detalles?.[campo]?.[0];
      if (mensaje) porCampo[campo] = mensaje;
    }
    setErrores(porCampo);
    setErrorGeneral(Object.keys(porCampo).length > 0 ? "Revisa los campos marcados en rojo." : r.mensaje);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" onClick={alVolver} className="-ml-3">
          <ArrowLeftIcon data-icon="inline-start" /> Cambiar horario
        </Button>
        <p className="text-sm text-muted-foreground">Paso 2 de 2</p>
      </div>

      <form onSubmit={enviar} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Tus datos</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Campo id="nombre" name="nombre" etiqueta="Nombre" placeholder="Nombre y apellido" autoComplete="name" maxLength={100} required error={errores.cliente_nombre} />
            <Campo id="correo" name="correo" etiqueta="Correo" type="email" placeholder="correo@ejemplo.com" autoComplete="email" maxLength={200} required error={errores.cliente_correo} />
            <Campo id="telefono" name="telefono" etiqueta="Teléfono (opcional)" type="tel" placeholder="10 dígitos" autoComplete="tel" inputMode="tel" maxLength={20} error={errores.cliente_telefono} />
          </div>

          {/* Aviso de privacidad simplificado: la ley (art. 16, fr. II) lo pide donde se recaban los datos en línea. */}
          <p className="text-sm text-muted-foreground">
            {RESPONSABLE.nombre}, responsable de tus datos, usa tu nombre, correo y teléfono para registrar tu reserva,
            dejarte cancelarla y que la vea el personal de la sede; también para los reportes del panel, a lo que puedes
            negarte. No se venden ni se usan para publicidad. Más detalles en el{" "}
            <Link href="/privacidad" target="_blank" className="enlace">aviso de privacidad</Link>.
          </p>

          <div className="space-y-1.5">
            <div className="flex items-start gap-3">
              <Checkbox
                id="acepta"
                checked={acepta}
                onCheckedChange={(v) => setAcepta(v === true)}
                aria-invalid={!!errores.acepta_terminos}
                aria-describedby={errores.acepta_terminos ? "acepta-error" : undefined}
                className="mt-0.5"
              />
              <Label htmlFor="acepta" className="leading-snug font-normal">
                <span>
                  Acepto el{" "}
                  <Link href="/privacidad" target="_blank" className="underline underline-offset-4">aviso de privacidad</Link>{" "}
                  y los{" "}
                  <Link href="/terminos" target="_blank" className="underline underline-offset-4">términos y condiciones</Link>
                </span>
              </Label>
            </div>
            {errores.acepta_terminos && (
              <p id="acepta-error" className="text-sm text-destructive">{errores.acepta_terminos}</p>
            )}
          </div>

          <AvisoPagoSimulado />
          {errorGeneral && <MensajeError titulo="No se pudo reservar" mensaje={errorGeneral} />}
        </div>

        <TarjetaResumen datos={resumen} titulo="Resumen">
          <Button type="submit" size="lg" className="w-full" disabled={enviando || !enLinea}>
            {enviando ? "Reservando…" : enLinea ? "Confirmar y simular anticipo" : "Sin conexión"}
          </Button>
          {!enLinea && (
            <p className="text-sm text-muted-foreground">Necesitas Internet para reservar. Tus datos siguen aquí.</p>
          )}
        </TarjetaResumen>
      </form>
    </div>
  );
}

export function AvisoPagoSimulado() {
  return (
    <p className="rounded-lg border border-dashed border-aviso-texto/50 bg-aviso p-3 text-sm text-aviso-texto">
      <strong>Pago simulado.</strong> Es una demo escolar: no se cobra nada y nunca pedimos datos de tarjeta.
    </p>
  );
}
