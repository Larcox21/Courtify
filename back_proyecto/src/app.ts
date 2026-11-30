/**
 * Arma la aplicación Express y la exporta por defecto: Vercel la usa así como su función.
 * Para correrla en tu computadora se usa src/local.ts (pnpm dev).
 */
import cookieParser from "cookie-parser";
import express from "express";
import { comprobarConexion } from "./db/conexion.js";
import { rutasDocs } from "./docs/docs.routes.js";
import { rutasAuth } from "./modules/auth/index.js";
import { rutasEspacios } from "./modules/espacios/index.js";
import { rutasReportes } from "./modules/reportes/index.js";
import { rutasReservas } from "./modules/reservas/index.js";
import { manejadorDeErrores, rutaNoEncontrada } from "./shared/manejador-errores.js";
import { encabezadosDeSeguridad, sinCache } from "./shared/seguridad.js";

const app = express();

app.disable("x-powered-by"); // no anunciar qué servidor usamos
app.use(encabezadosDeSeguridad);
app.use(express.json({ limit: "10kb" })); // los cuerpos de esta API son pequeños
app.use(cookieParser());

const api = express.Router();

// El panel y la sesión responden con datos personales: nunca se guardan en caché.
api.use(["/admin", "/auth"], sinCache);

api.get("/salud", async (_req, res) => {
  await comprobarConexion();
  res.json({ ok: true });
});
api.use(rutasEspacios);
api.use(rutasReservas);
api.use(rutasAuth);
api.use(rutasReportes);
api.use(rutasDocs);

app.use("/api", api);
app.use(rutaNoEncontrada);
app.use(manejadorDeErrores);

export default app;
