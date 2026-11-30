import type { MetadataRoute } from "next";
import { COLORES_PWA } from "@/pwa";
import { NOMBRE_SITIO } from "@/lib/sitio";

/**
 * Manifiesto de la PWA (Next.js lo sirve en /manifest.webmanifest y agrega la etiqueta <link> solo).
 * Con él y el service worker, Chrome y Edge permiten instalar Courtify en el celular o la computadora.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${NOMBRE_SITIO}: reserva de canchas`,
    short_name: NOMBRE_SITIO,
    description: "Reserva canchas de fútbol sin llamadas ni empalmes. Proyecto escolar con datos ficticios.",
    lang: "es-MX",
    // La app instalada abre directo en reservar; el alcance es todo el sitio (landing, legales y panel).
    start_url: "/reservar",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: COLORES_PWA.fondoClaro,
    theme_color: COLORES_PWA.barraClara,
    categories: ["sports"],
    icons: [
      { src: "/iconos/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // "maskable": Android recorta el icono en círculo o gota; esta versión deja margen para el recorte.
      { src: "/iconos/icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
