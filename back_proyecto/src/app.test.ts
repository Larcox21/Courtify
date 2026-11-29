import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "./db/pruebas/ayudantes.js";
import { listaSedesSchema } from "./modules/espacios/index.js";
import { api, esperarError } from "./shared/pruebas-http.js";

beforeEach(reiniciarBase);

describe("API: rutas generales", () => {
  it("GET /api/salud confirma que la API y la base responden", async () => {
    const respuesta = await api().get("/api/salud");
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ ok: true });
  });

  it("GET /api/sedes devuelve las sedes con sus canchas, con la forma que dice Swagger", async () => {
    const respuesta = await api().get("/api/sedes");
    expect(respuesta.status).toBe(200);
    const sedes = listaSedesSchema.parse(respuesta.body);
    expect(sedes.map((s) => s.espacios.length)).toEqual([3, 4]);
  });

  it("una ruta que no existe responde 404 con el formato de error común", async () => {
    esperarError(await api().get("/api/no-existe"), 404, "RUTA_NO_ENCONTRADA");
  });

  it("un cuerpo que no es JSON válido responde 400 sin detalles internos", async () => {
    const respuesta = await api().post("/api/reservas").set("Content-Type", "application/json").send("{ roto");
    esperarError(respuesta, 400, "DATOS_INVALIDOS");
    expect(JSON.stringify(respuesta.body)).not.toMatch(/stack|SyntaxError/);
  });

  it("no anuncia que el servidor es Express", async () => {
    const respuesta = await api().get("/api/salud");
    expect(respuesta.headers["x-powered-by"]).toBeUndefined();
  });
});
