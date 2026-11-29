/** Panel: listar y cancelar reservas según el rol y la sede del usuario. */
import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { api, crearUsuariosDePrueba, esperarError, iniciarSesionComo, mananaEnMexico } from "../../shared/pruebas-http.js";
import { crearReserva, esquemasPanelReservas } from "./index.js";

const h = (horas: number) => horas * 60;

/** Reserva de mañana de 10:00 a 11:00 en la cancha indicada (1-3 son de la sede 1, 4-7 de la sede 2). */
function reservarEn(espacio_id: number, correo = "cliente@ejemplo.com") {
  return crearReserva({
    espacio_id,
    fecha: mananaEnMexico(),
    inicio_min: h(10),
    fin_min: h(11),
    cliente_nombre: "Cliente de Prueba",
    cliente_correo: correo,
    acepta_terminos: true,
  });
}

beforeEach(async () => {
  await reiniciarBase();
  await crearUsuariosDePrueba();
  await reservarEn(1); // reserva 1, La Bombonera (sede 1)
  await reservarEn(4); // reserva 2, Liga San Andrés Cholula (sede 2)
});

const listar = (cookie: string, query: Record<string, string | number> = {}) =>
  api().get("/api/admin/reservas").query(query).set("Cookie", cookie);

describe("rutas del panel sin sesión", () => {
  it.each([
    ["get", "/api/admin/reservas"],
    ["patch", "/api/admin/reservas/1/cancelar"],
    ["get", "/api/admin/reportes/ocupacion"],
    ["get", "/api/admin/reportes/ingresos"],
    ["get", "/api/admin/reportes/clientes-frecuentes"],
  ] as const)("%s %s responde 401", async (metodo, ruta) => {
    esperarError(await api()[metodo](ruta), 401, "SIN_SESION");
  });
});

describe("GET /api/admin/reservas", () => {
  it("el admin ve las reservas de todas las sedes, con los datos del cliente", async () => {
    const { cookie } = await iniciarSesionComo("admin");
    const respuesta = await listar(cookie);
    expect(respuesta.status).toBe(200);
    const lista = esquemasPanelReservas.listaReservasPanelSchema.parse(respuesta.body);
    expect(lista.map((r) => r.sede.id)).toEqual([1, 2]);
    expect(lista[0]?.cliente_correo).toBe("cliente@ejemplo.com");
  });

  it("el admin puede filtrar por sede y por estado", async () => {
    const { cookie } = await iniciarSesionComo("admin");
    expect((await listar(cookie, { sede_id: 2 })).body.map((r: { id: number }) => r.id)).toEqual([2]);
    expect((await listar(cookie, { estado: "cancelada" })).body).toEqual([]);
  });

  it("el encargado solo ve su sede, aunque pida otra en la URL", async () => {
    const { cookie } = await iniciarSesionComo("encargado"); // sede 1
    expect((await listar(cookie)).body.map((r: { id: number }) => r.id)).toEqual([1]);
    expect((await listar(cookie, { sede_id: 2 })).body.map((r: { id: number }) => r.id)).toEqual([1]);
  });

  it("el rol consulta ve las reservas de su sede", async () => {
    const { cookie } = await iniciarSesionComo("consulta"); // sede 2
    expect((await listar(cookie, { sede_id: 1 })).body.map((r: { id: number }) => r.id)).toEqual([2]);
  });

  it("responde 400 si 'desde' es después de 'hasta'", async () => {
    const { cookie } = await iniciarSesionComo("admin");
    esperarError(await listar(cookie, { desde: "2030-03-10", hasta: "2030-03-01" }), 400, "DATOS_INVALIDOS");
  });
});

describe("PATCH /api/admin/reservas/:id/cancelar", () => {
  const cancelar = (id: number, cookie: string, csrf?: string, origen?: string) => {
    const peticion = api().patch(`/api/admin/reservas/${id}/cancelar`).set("Cookie", cookie);
    if (csrf) peticion.set("X-CSRF-Token", csrf);
    if (origen) peticion.set("Origin", origen);
    return peticion;
  };

  it("el encargado cancela una reserva de su sede y el horario queda libre", async () => {
    const { cookie, csrf } = await iniciarSesionComo("encargado");
    const respuesta = await cancelar(1, cookie, csrf, "http://localhost:3000");
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ estado: "cancelada" });
    await expect(reservarEn(1, "otro@ejemplo.com")).resolves.toBeDefined();
  });

  it("sin el token CSRF, o desde otro sitio, responde 403", async () => {
    const { cookie, csrf } = await iniciarSesionComo("encargado");
    esperarError(await cancelar(1, cookie), 403, "PROHIBIDO");
    esperarError(await cancelar(1, cookie, "token-inventado"), 403, "PROHIBIDO");
    esperarError(await cancelar(1, cookie, csrf, "https://sitio-malicioso.example"), 403, "PROHIBIDO");
  });

  it("el encargado no puede cancelar reservas de otra sede (403)", async () => {
    const { cookie, csrf } = await iniciarSesionComo("encargado");
    esperarError(await cancelar(2, cookie, csrf), 403, "PROHIBIDO");
  });

  it("el rol consulta no puede cancelar (403)", async () => {
    const { cookie, csrf } = await iniciarSesionComo("consulta");
    esperarError(await cancelar(2, cookie, csrf), 403, "PROHIBIDO");
  });

  it("el admin cancela en cualquier sede; una segunda vez responde 409; una que no existe, 404", async () => {
    const { cookie, csrf } = await iniciarSesionComo("admin");
    expect((await cancelar(2, cookie, csrf)).status).toBe(200);
    esperarError(await cancelar(2, cookie, csrf), 409, "YA_CANCELADA");
    esperarError(await cancelar(999, cookie, csrf), 404, "NO_ENCONTRADO");
  });
});
