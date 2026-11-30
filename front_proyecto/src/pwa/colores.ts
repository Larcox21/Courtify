/**
 * Colores del manifiesto y de la barra del sistema (barra de estado del celular, barra del navegador).
 * El manifiesto y la etiqueta theme-color no aceptan variables CSS, así que aquí van en hexadecimal.
 * Son los MISMOS colores de src/app/globals.css convertidos de oklch a hex: si cambian allá, se cambian aquí.
 */
export const COLORES_PWA = {
  /** --primary (claro): fondo de los iconos. */
  primario: "#036a34",
  /** --background (claro): fondo de la pantalla de inicio de la app instalada. */
  fondoClaro: "#f8fbf9",
  /** --aviso: la franja de "proyecto escolar" es lo primero que se ve arriba, así que la barra la continúa. */
  barraClara: "#fff1c4",
  barraOscura: "#412805",
} as const;
