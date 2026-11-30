/**
 * Pruebas de las amenazas de docs/seguridad.md que no tenían una prueba propia:
 * inyección SQL, fraude en el pago (simulado) y XSS a través de los datos que escribe el cliente.
 */
import { count } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "./db/conexion.js";
import { reiniciarBase } from "./db/pruebas/ayudantes.js";
import { reservas, usuarios } from "./db/schema.js";
import { api, crearUsuariosDePrueba, esperarError, iniciarSesionComo, mananaEnMexico } from "./shared/pruebas-http.js";

beforeEach(async () => {
  await reiniciarBase();
  await crearUsuariosDePrueba();
});

const h = (horas: number) => horas * 60;

function cuerpoReserva(cambios: Record<string, unknown> = {}) {
  return {
    espacio_id: 1,
    fecha: mananaEnMexico(),
    inicio_min: h(10),
    fin_min: h(12),
    cliente_nombre: "Cliente de Prueba",
    cliente_correo: "cliente@ejemplo.com",
    acepta_terminos: true,
    ...cambios,
  };
}

const contar = async (tabla: typeof reservas | typeof usuarios) => (await db.select({ n: count() }).from(tabla))[0]?.n;

describe("inyección SQL: el texto del usuario nunca se vuelve parte de la consulta", () => {
  it("un login con SQL en el correo o la contraseña no entra", async () => {
    const intento = (correo: string, password: string) => api().post("/api/auth/login").send({ correo, password });
    esperarError(await intento("admin@reservas.example' --", "x"), 400, "DATOS_INVALIDOS");
    esperarError(await intento("admin@reservas.example", "' OR '1'='1"), 401, "CREDENCIALES_INVALIDAS");
  });

  it("cancelar con SQL en el código no cancela nada ni borra tablas", async () => {
    await api().post("/api/reservas").send(cuerpoReserva()).expect(201);
    const cancelar = (codigo: string) => api().post("/api/reservas/cancelar").send({ codigo, correo: "cliente@ejemplo.com" });
    esperarError(await cancelar("' OR '1'='1"), 404, "NO_ENCONTRADO");
    esperarError(await cancelar("x';DROP TABLE x;--"), 404, "NO_ENCONTRADO");
    expect(await db.select({ estado: reservas.estado }).from(reservas)).toEqual([{ estado: "activa" }]);
    expect(await contar(usuarios)).toBe(3);
  });

  it("un número con SQL en la URL se rechaza antes de llegar a la base", async () => {
    const respuesta = await api().get("/api/disponibilidad").query({ espacio_id: "1 OR 1=1", fecha: mananaEnMexico() });
    esperarError(respuesta, 400, "DATOS_INVALIDOS");
  });

  it("el SQL guardado como nombre se queda como texto", async () => {
    const nombre = "Robert'); DROP TABLE reservas; --";
    await api().post("/api/reservas").send(cuerpoReserva({ cliente_nombre: nombre })).expect(201);
    const { cookie } = await iniciarSesionComo("admin");
    const panel = await api().get("/api/admin/reservas").set("Cookie", cookie);
    expect(panel.body[0].cliente_nombre).toBe(nombre);
    expect(await contar(reservas)).toBe(1);
  });
});

describe("fraude en el pago (simulado): el cliente no decide cuánto paga", () => {
  it("si el cliente manda un precio o un anticipo, se ignoran: el servidor los calcula", async () => {
    const respuesta = await api()
      .post("/api/reservas")
      .send(cuerpoReserva({ total_centavos: 1, anticipo_centavos: 0, precio_hora_centavos: 1 }));
    expect(respuesta.status).toBe(201);
    // 2 horas × $400 = $800 de total y $400 de anticipo (50 %).
    expect(respuesta.body).toMatchObject({ total_centavos: 80_000, anticipo_centavos: 40_000 });

    const { cookie } = await iniciarSesionComo("admin");
    const panel = await api().get("/api/admin/reservas").set("Cookie", cookie);
    expect(panel.body[0]).toMatchObject({ total_centavos: 80_000, anticipo_centavos: 40_000 });
  });

  it("no se puede reservar sin aceptar los términos (que dicen que el pago es simulado)", async () => {
    esperarError(await api().post("/api/reservas").send(cuerpoReserva({ acepta_terminos: false })), 400, "DATOS_INVALIDOS");
  });
});

describe("XSS: lo que escribe el cliente nunca se entrega como HTML", () => {
  it("un nombre con <script> se guarda y se devuelve como texto dentro de JSON", async () => {
    const nombre = '<script>alert("hola")</script>';
    await api().post("/api/reservas").send(cuerpoReserva({ cliente_nombre: nombre })).expect(201);
    const { cookie } = await iniciarSesionComo("admin");
    const panel = await api().get("/api/admin/reservas").set("Cookie", cookie);

    expect(panel.headers["content-type"]).toMatch(/^application\/json/);
    expect(panel.headers["x-content-type-options"]).toBe("nosniff"); // el navegador no lo "adivina" como HTML
    expect(panel.body[0].cliente_nombre).toBe(nombre); // la web lo muestra con React, que lo escapa
  });
});
