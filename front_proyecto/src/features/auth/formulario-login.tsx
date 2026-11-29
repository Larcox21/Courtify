"use client";

import { useState, type FormEvent } from "react";
import { Campo } from "@/components/shared/campo";
import { MensajeError } from "@/components/shared/mensaje-error";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { iniciarSesion } from "./api";
import { useSesion } from "./sesion";

/** Login del personal. Si falla, el mensaje no dice si fue el correo o la contraseña. */
export function FormularioLogin({ aviso }: { aviso?: string }) {
  const { entrar } = useSesion();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setError(null);
    setEnviando(true);
    const r = await iniciarSesion(String(form.get("correo") ?? ""), String(form.get("password") ?? ""));
    setEnviando(false);
    if (r.ok) return entrar(r.datos);
    setError(r.estado === 400 ? "Escribe tu correo y tu contraseña." : r.mensaje);
  }

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">Panel del personal</CardTitle>
        <CardDescription>Solo para el administrador y los encargados de cada sede.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={enviar} noValidate className="space-y-4">
          {aviso && !error && <p className="rounded-lg bg-muted p-3 text-sm">{aviso}</p>}
          <Campo id="correo" name="correo" etiqueta="Correo" type="email" autoComplete="username" required />
          <Campo id="password" name="password" etiqueta="Contraseña" type="password" autoComplete="current-password" required />
          {error && <MensajeError titulo="No se pudo entrar" mensaje={error} />}
          <Button type="submit" size="lg" className="w-full" disabled={enviando}>
            {enviando ? "Entrando…" : "Entrar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
