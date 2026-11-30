/**
 * GET /api/openapi.json: el documento OpenAPI.
 * GET /api/docs: Swagger UI. Sus archivos vienen de un CDN con versión fija (en Vercel, express.static
 * no sirve archivos y Swagger podría salir en blanco). `integrity` hace que el navegador rechace
 * los archivos si alguien los cambiara en el CDN.
 */
import { Router } from "express";
import { crearDocumentoOpenApi } from "./openapi.js";

const VERSION_SWAGGER = "5.36.0";
const CDN = `https://cdn.jsdelivr.net/npm/swagger-ui-dist@${VERSION_SWAGGER}`;
const INTEGRIDAD_CSS = "sha384-z/AtSaOHGn5MJ5auAHXUypohywlIWLBZo1jeGmhdpVIbCnFhxAH92cwdV41oyINc";
const INTEGRIDAD_JS = "sha384-fUpRgC19yPykTqzdrUbdAg8NTiu16NEKf9U12J+IJWCg8/1mEI8f2+PEIz60Wyd+";

const PAGINA_SWAGGER = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>API de reservaciones · Swagger</title>
  <link rel="stylesheet" href="${CDN}/swagger-ui.css" integrity="${INTEGRIDAD_CSS}" crossorigin="anonymous">
</head>
<body>
  <div id="swagger"></div>
  <script src="${CDN}/swagger-ui-bundle.js" integrity="${INTEGRIDAD_JS}" crossorigin="anonymous"></script>
  <script src="/api/docs/iniciar.js"></script>
</body>
</html>`;

// Arranca Swagger. Va en un archivo aparte (no dentro de la página) porque la política de
// seguridad (shared/seguridad.ts) no deja correr scripts escritos dentro del HTML.
// validatorUrl: null evita que Swagger mande nuestro documento a un validador externo.
const INICIAR_SWAGGER = `SwaggerUIBundle({ url: "/api/openapi.json", dom_id: "#swagger", withCredentials: true, validatorUrl: null });`;

// Se arma una sola vez: no cambia mientras la API corre.
const documento = crearDocumentoOpenApi();

export const rutasDocs = Router();

rutasDocs.get("/openapi.json", (_req, res) => {
  res.json(documento);
});

rutasDocs.get("/docs", (_req, res) => {
  res.type("html").send(PAGINA_SWAGGER);
});

rutasDocs.get("/docs/iniciar.js", (_req, res) => {
  res.type("js").send(INICIAR_SWAGGER);
});
