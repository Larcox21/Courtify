import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "../db/pruebas/ayudantes.js";
import { config } from "../shared/config.js";
import { api } from "../shared/pruebas-http.js";
import { RUTAS_DOCUMENTADAS } from "./openapi.js";

beforeEach(reiniciarBase);

// La lista aprobada en docs/diagramas/endpoints.md (sin las 2 rutas de documentación).
const ENDPOINTS_APROBADOS = [
  "get /api/salud",
  "get /api/sedes",
  "get /api/disponibilidad",
  "post /api/reservas",
  "post /api/reservas/cancelar",
  "post /api/auth/login",
  "post /api/auth/logout",
  "get /api/auth/sesion",
  "get /api/admin/reservas",
  "patch /api/admin/reservas/{id}/cancelar",
  "get /api/admin/reportes/ocupacion",
  "get /api/admin/reportes/ingresos",
  "get /api/admin/reportes/clientes-frecuentes",
];

describe("documentación OpenAPI y Swagger", () => {
  it("documenta exactamente los endpoints aprobados", () => {
    expect(RUTAS_DOCUMENTADAS.map((r) => `${r.metodo} ${r.ruta}`).sort()).toEqual([...ENDPOINTS_APROBADOS].sort());
  });

  it("cada ruta documentada existe de verdad en la API", async () => {
    for (const ruta of RUTAS_DOCUMENTADAS) {
      const respuesta = await api()[ruta.metodo](ruta.ruta.replace("{id}", "1"));
      expect(respuesta.body?.error?.codigo, `${ruta.metodo} ${ruta.ruta}`).not.toBe("RUTA_NO_ENCONTRADA");
    }
  });

  it("GET /api/openapi.json es OpenAPI 3.1 con las rutas del panel protegidas por la cookie", async () => {
    const { status, body } = await api().get("/api/openapi.json");
    expect(status).toBe(200);
    expect(body.openapi).toBe("3.1.0");
    expect(Object.keys(body.paths)).toHaveLength(ENDPOINTS_APROBADOS.length);
    expect(body.paths["/api/admin/reservas"].get.security).toEqual([{ cookieSesion: [] }]);
    expect(body.paths["/api/admin/reservas/{id}/cancelar"].patch.security).toEqual([{ cookieSesion: [], tokenCsrf: [] }]);
    expect(body.paths["/api/disponibilidad"].get.security).toEqual([]);
    expect(body.paths["/api/disponibilidad"].get.parameters.map((p: { name: string }) => p.name)).toEqual(["espacio_id", "fecha"]);
  });

  it("no muestra secretos ni cadenas de conexión", async () => {
    const { text } = await api().get("/api/openapi.json");
    expect(text).not.toContain(config.urlBaseDeDatos);
    expect(text).not.toMatch(/postgres(ql)?:\/\//);
    expect(text).not.toContain(String(config.secretoReenvio));
    expect(text).not.toMatch(/DEMO_PASSWORD|password_hash/);
  });

  it("GET /api/docs sirve Swagger UI desde el CDN con versión fija e integridad", async () => {
    const respuesta = await api().get("/api/docs");
    expect(respuesta.status).toBe(200);
    expect(respuesta.headers["content-type"]).toMatch(/text\/html/);
    expect(respuesta.text).toMatch(/swagger-ui-dist@\d+\.\d+\.\d+\/swagger-ui-bundle\.js" integrity="sha384-/);
  });

  it("Swagger no tiene scripts escritos dentro del HTML (la CSP los bloquearía); arranca desde un archivo", async () => {
    const pagina = await api().get("/api/docs");
    expect(pagina.text).not.toMatch(/<script>/);
    const inicio = await api().get("/api/docs/iniciar.js");
    expect(inicio.status).toBe(200);
    expect(inicio.headers["content-type"]).toMatch(/javascript/);
    expect(inicio.text).toContain('url: "/api/openapi.json"');
  });
});
