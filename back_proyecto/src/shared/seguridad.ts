/**
 * Encabezados de seguridad de todas las respuestas de la API (con `helmet`) y la regla
 * de no guardar en caché las respuestas con datos personales.
 */
import type { RequestHandler } from "express";
import helmet from "helmet";

/** De aquí carga Swagger UI sus archivos (src/docs/docs.routes.ts). */
const CDN_SWAGGER = "https://cdn.jsdelivr.net";

/**
 * `helmet` agrega encabezados que le dicen al navegador qué NO permitir. Los más importantes aquí:
 * - Content-Security-Policy: solo se ejecutan scripts de la propia API y del CDN de Swagger
 *   (si alguien lograra meter un <script> en una página, no correría).
 * - frame-ancestors 'none' y X-Frame-Options: ninguna página puede mostrar la API dentro de un iframe.
 * - Strict-Transport-Security: el navegador siempre usa HTTPS.
 * - X-Content-Type-Options: el navegador no "adivina" el tipo de un archivo.
 * `upgrade-insecure-requests` se quita porque rompe Swagger en http://localhost; en Vercel todo es HTTPS.
 */
export const encabezadosDeSeguridad = helmet({
  contentSecurityPolicy: {
    directives: {
      "script-src": ["'self'", CDN_SWAGGER],
      "frame-ancestors": ["'none'"],
      "upgrade-insecure-requests": null,
    },
  },
  frameguard: { action: "deny" },
});

/**
 * Las respuestas del panel y de la sesión traen datos personales y el token CSRF:
 * ni el navegador ni ningún servidor intermedio deben guardarlas.
 */
export const sinCache: RequestHandler = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};
