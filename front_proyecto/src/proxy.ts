/**
 * Proxy de Next.js (antes "middleware"): corre antes del reenvío de /api hacia la API.
 *
 * Problema: al reenviar, la API podría ver la IP del servidor de la web y no la del visitante,
 * y entonces todos los visitantes compartirían el mismo límite de intentos.
 * Solución: aquí se manda la IP del visitante en `x-ip-visitante` junto con un secreto que solo
 * conocen la web y la API (`SECRETO_REENVIO`). La API solo cree esa IP si el secreto coincide,
 * así que nadie puede inventarla llamando directo a la API.
 */
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const encabezados = new Headers(request.headers);
  // Nunca se reenvía lo que mande el visitante en estos encabezados.
  encabezados.delete("x-ip-visitante");
  encabezados.delete("x-reenvio-secreto");

  // En Vercel, x-forwarded-for lo escribe Vercel (borra el que mande el cliente).
  // OJO: esto solo es seguro en Vercel. En otro hosting, el visitante podría mandar un x-forwarded-for
  // inventado y esta función lo firmaría con el secreto (ver docs/seguridad.md, "condiciones").
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const secreto = process.env.SECRETO_REENVIO;
  if (ip && secreto) {
    encabezados.set("x-ip-visitante", ip);
    encabezados.set("x-reenvio-secreto", secreto);
  }

  return NextResponse.next({ request: { headers: encabezados } });
}

export const config = {
  matcher: "/api/:path*",
};
