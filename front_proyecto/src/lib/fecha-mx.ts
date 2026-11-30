/**
 * "Hoy" y "ahora" en la zona de México (America/Mexico_City), no en la del navegador.
 * Así un visitante con el reloj en otra zona ve los mismos días que la API.
 * Solo sirven para la pantalla: la API vuelve a revisar todas las fechas y horas.
 */
const ZONA = "America/Mexico_City";
const MS_POR_DIA = 24 * 60 * 60 * 1000;

const formato = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Fecha ("AAAA-MM-DD") y minutos desde las 00:00 en México en este momento. */
export function ahoraEnMexico(): { fecha: string; minutos: number } {
  const p: Record<string, string> = {};
  for (const parte of formato.formatToParts(new Date())) {
    p[parte.type] = parte.value;
  }
  return { fecha: `${p.year}-${p.month}-${p.day}`, minutos: Number(p.hour) * 60 + Number(p.minute) };
}

/** "2026-12-31" + 1 → "2027-01-01" */
export function sumarDias(fecha: string, dias: number): string {
  return new Date(Date.parse(fecha) + dias * MS_POR_DIA).toISOString().slice(0, 10);
}

/** Primer y último día del mes de `fecha`. */
export function mesDe(fecha: string): { desde: string; hasta: string } {
  const [anio, mes] = fecha.split("-").map(Number);
  const ultimo = new Date(Date.UTC(anio ?? 0, mes ?? 0, 0)).toISOString().slice(0, 10);
  return { desde: `${fecha.slice(0, 7)}-01`, hasta: ultimo };
}

/** Lunes y domingo de la semana de `fecha`. */
export function semanaDe(fecha: string): { desde: string; hasta: string } {
  const diaSemana = new Date(`${fecha}T12:00:00Z`).getUTCDay(); // 0 = domingo
  const desde = sumarDias(fecha, -((diaSemana + 6) % 7));
  return { desde, hasta: sumarDias(desde, 6) };
}

// El calendario (react-day-picker) trabaja con objetos Date en la hora local del navegador.
// Estas dos funciones lo traducen a texto "AAAA-MM-DD" sin que cambie el día.

export function textoAFecha(fecha: string): Date {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(a ?? 0, (m ?? 1) - 1, d ?? 1);
}

export function fechaATexto(fecha: Date): string {
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${m}-${d}`;
}

/** "2026-11-30" sí; "2026-11-40" o "2026-02-30" no (ese día no existe). */
export function esFechaReal(fecha: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) && fechaATexto(textoAFecha(fecha)) === fecha;
}
