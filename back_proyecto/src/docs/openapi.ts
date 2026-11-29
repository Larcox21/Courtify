/**
 * Arma el documento OpenAPI 3.1 a partir de los esquemas Zod de cada módulo (con z.toJSONSchema,
 * que viene con Zod 4: no hace falta otra librería). Si cambia un esquema, cambia el Swagger solo.
 * El front genera sus tipos desde este documento (openapi-typescript).
 */
import { z } from "zod";
import { documentacionAuth } from "../modules/auth/index.js";
import { documentacionEspacios } from "../modules/espacios/index.js";
import { documentacionReportes } from "../modules/reportes/index.js";
import { documentacionReservas } from "../modules/reservas/index.js";
import type { RutaDoc } from "../shared/documentacion.js";

const salud: RutaDoc = {
  metodo: "get",
  ruta: "/api/salud",
  etiqueta: "Público",
  resumen: "Comprobar que la API y la base de datos responden",
  acceso: "publico",
  respuesta: { estado: 200, descripcion: "Todo bien", esquema: z.object({ ok: z.literal(true) }) },
  errores: [500],
};

export const RUTAS_DOCUMENTADAS: RutaDoc[] = [
  salud,
  ...documentacionEspacios,
  ...documentacionReservas,
  ...documentacionAuth,
  ...documentacionReportes,
];

const DESCRIPCION_ERRORES: Record<number, string> = {
  400: "Datos inválidos (campos vacíos, horas invertidas, fecha pasada o fuera de horario)",
  401: "Sin sesión, sesión vencida o login incorrecto",
  403: "El rol no alcanza, la reserva es de otra sede, o falta el token CSRF / el Origin no es válido",
  404: "No existe (o el código y el correo no coinciden)",
  409: "Horario no disponible, ya cancelada o fuera del plazo de cancelación",
  429: "Demasiados intentos",
  500: "Error inesperado (sin detalles internos)",
};

type JsonSchema = { properties?: Record<string, { description?: string }>; required?: string[] };

/** Esquema Zod → JSON Schema. "input" para lo que se envía y "output" para lo que se recibe. */
function aJsonSchema(esquema: z.ZodType, io: "input" | "output") {
  const { $schema: _quitado, ...resto } = z.toJSONSchema(esquema, { io, unrepresentable: "any" });
  return resto;
}

/** Cada propiedad del esquema se vuelve un parámetro de la URL (?campo=valor o /{campo}). */
function parametrosDe(esquema: z.ZodType, ubicacion: "query" | "path") {
  const json = aJsonSchema(esquema, "output") as JsonSchema;
  return Object.entries(json.properties ?? {}).map(([nombre, propiedad]) => ({
    name: nombre,
    in: ubicacion,
    required: ubicacion === "path" || (json.required ?? []).includes(nombre),
    description: propiedad.description,
    schema: propiedad,
  }));
}

const json = (esquema: z.ZodType, io: "input" | "output") => ({
  "application/json": { schema: aJsonSchema(esquema, io) },
});

function operacion(ruta: RutaDoc) {
  const respuestas: Record<string, unknown> = {
    [ruta.respuesta.estado]: {
      description: ruta.respuesta.descripcion,
      ...(ruta.respuesta.esquema && { content: json(ruta.respuesta.esquema, "output") }),
    },
  };
  for (const estado of ruta.errores) {
    respuestas[estado] = { description: DESCRIPCION_ERRORES[estado], content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } };
  }

  const seguridad = { publico: [], sesion: [{ cookieSesion: [] }], "sesion+csrf": [{ cookieSesion: [], tokenCsrf: [] }] };

  return {
    tags: [ruta.etiqueta],
    summary: ruta.resumen,
    description: ruta.descripcion,
    security: seguridad[ruta.acceso],
    parameters: [
      ...(ruta.parametros ? parametrosDe(ruta.parametros, "path") : []),
      ...(ruta.consulta ? parametrosDe(ruta.consulta, "query") : []),
    ],
    ...(ruta.cuerpo && { requestBody: { required: true, content: json(ruta.cuerpo, "input") } }),
    responses: respuestas,
  };
}

const errorSchema = z.object({
  error: z.object({
    codigo: z.string().meta({ example: "HORARIO_NO_DISPONIBLE" }),
    mensaje: z.string().meta({ example: "Horario no disponible" }),
    detalles: z.record(z.string(), z.array(z.string())).optional().meta({ description: "Errores por campo (solo en 400)" }),
  }),
});

export function crearDocumentoOpenApi() {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const ruta of RUTAS_DOCUMENTADAS) {
    paths[ruta.ruta] = { ...paths[ruta.ruta], [ruta.metodo]: operacion(ruta) };
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "API de reservaciones de canchas",
      version: "0.1.0",
      description:
        "Proyecto escolar (TIP-1017, Instituto Tecnológico de Puebla). Demo con datos ficticios: no ingreses datos sensibles. " +
        "El pago del anticipo es SIMULADO. Fechas AAAA-MM-DD; horas en minutos desde las 00:00 (600 = 10:00); dinero en centavos. " +
        "Las rutas del panel exigen sesión: inicia sesión con POST /api/auth/login (la cookie queda en el navegador) " +
        "y, para las que cambian algo, pega el csrfToken en Authorize.",
    },
    tags: [
      { name: "Público", description: "Clientes sin cuenta" },
      { name: "Sesión", description: "Login del personal" },
      { name: "Panel", description: "Gestión de reservas (con sesión)" },
      { name: "Reportes", description: "Ocupación, ingresos y clientes frecuentes (con sesión)" },
    ],
    components: {
      securitySchemes: {
        cookieSesion: { type: "apiKey", in: "cookie", name: "sesion", description: "La pone el login; el navegador la manda sola" },
        tokenCsrf: { type: "apiKey", in: "header", name: "X-CSRF-Token", description: "El csrfToken que devuelve el login" },
      },
      schemas: { Error: aJsonSchema(errorSchema, "output") },
    },
    paths,
  };
}
