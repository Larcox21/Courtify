/**
 * Cómo se muestran los datos de la API: horas en minutos, dinero en centavos y fechas "AAAA-MM-DD".
 */

/** 600 → "10:00" */
export function hora(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** (600, 720) → "10:00–12:00" */
export function horario(inicio: number, fin: number): string {
  return `${hora(inicio)}–${hora(fin)}`;
}

const pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

/** 40000 → "$400.00" */
export function dinero(centavos: number): string {
  return pesos.format(centavos / 100);
}

// Las fechas "AAAA-MM-DD" se leen al mediodía UTC y se muestran en UTC: así no cambian de día por la zona horaria.
function fechaUtc(fecha: string): Date {
  return new Date(`${fecha}T12:00:00Z`);
}

const largo = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const corto = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** "2026-12-04" → "viernes 4 de diciembre" */
export function fechaLarga(fecha: string): string {
  return largo.format(fechaUtc(fecha));
}

/** "2026-12-04" → "vie, 4 dic" */
export function fechaCorta(fecha: string): string {
  return corto.format(fechaUtc(fecha));
}

/** Tipo de cancha para mostrar: "futbol_7" → "Fútbol 7" */
export function tipoCancha(tipo: "futbol_7" | "futbol_11"): string {
  return tipo === "futbol_7" ? "Fútbol 7" : "Fútbol 11";
}

const nombresRol = { admin: "Administrador", encargado: "Encargado", consulta: "Consulta" } as const;

export function nombreRol(rol: keyof typeof nombresRol): string {
  return nombresRol[rol];
}

/** Primera letra en mayúscula, para fechas al inicio de un renglón: "lun, 30 nov" → "Lun, 30 nov". */
export function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
