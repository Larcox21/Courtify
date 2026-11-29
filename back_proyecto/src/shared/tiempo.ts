/**
 * Utilidades de fecha y hora. "Hoy" y "ahora" siempre se calculan en la zona de México,
 * nunca con la hora del servidor (en Vercel el servidor usa UTC).
 * Las fechas se manejan como texto "AAAA-MM-DD" y las horas como minutos desde las 00:00.
 */
export const ZONA_HORARIA = "America/Mexico_City";

const MINUTOS_POR_DIA = 24 * 60;
const MS_POR_DIA = MINUTOS_POR_DIA * 60 * 1000;

const formato = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_HORARIA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export type MomentoLocal = {
  /** Fecha en México, p. ej. "2026-12-05" */
  fecha: string;
  /** Minutos desde las 00:00 en México, p. ej. 600 = 10:00 */
  minutos: number;
};

/** Convierte un instante (por defecto, ahora) a fecha y minutos de la Ciudad de México. */
export function momentoEnMexico(instante: Date = new Date()): MomentoLocal {
  const partes: Record<string, string> = {};
  for (const parte of formato.formatToParts(instante)) {
    partes[parte.type] = parte.value;
  }
  return {
    fecha: `${partes.year}-${partes.month}-${partes.day}`,
    minutos: Number(partes.hour) * 60 + Number(partes.minute),
  };
}

/** Días enteros de `desde` a `hasta` (negativo si `hasta` es anterior). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((Date.parse(hasta) - Date.parse(desde)) / MS_POR_DIA);
}

/** Minutos que faltan desde `ahora` hasta `fecha` a la hora `minutos` (negativo si ya pasó). */
export function minutosHasta(ahora: MomentoLocal, fecha: string, minutos: number): number {
  return diasEntre(ahora.fecha, fecha) * MINUTOS_POR_DIA + minutos - ahora.minutos;
}

/** 600 → "10:00". Solo para mensajes legibles. */
export function minutosATexto(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return `${horas}:${String(resto).padStart(2, "0")}`;
}
