/** Rutas públicas de reservas por HTTP: formato de las respuestas, privacidad y límites. */
import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { api, esperarError, mananaEnMexico } from "../../shared/pruebas-http.js";
import { esquemasReservas } from "./index.js";

beforeEach(reiniciarBase);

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

describe("GET /api/disponibilidad", () => {
  it("marca el horario reservado como ocupado y NO devuelve datos personales", async () => {
    await api().post("/api/reservas").send(cuerpoReserva()).expect(201);

    const respuesta = await api().get("/api/disponibilidad").query({ espacio_id: 1, fecha: mananaEnMexico() });

    expect(respuesta.status).toBe(200);
    const bloques = esquemasReservas.disponibilidadRespuestaSchema.parse(respuesta.body);
    expect(bloques).toHaveLength(14); // de 8:00 a 22:00
    expect(bloques.filter((b) => !b.libre).map((b) => b.inicio_min)).toEqual([h(10), h(11)]);
    for (const bloque of respuesta.body) {
      expect(Object.keys(bloque).sort()).toEqual(["fin_min", "inicio_min", "libre"]);
    }
    expect(respuesta.text).not.toMatch(/Cliente de Prueba|cliente@ejemplo\.com/);
  });

  it("responde 400 con el detalle por campo si faltan datos", async () => {
    const respuesta = await api().get("/api/disponibilidad").query({ espacio_id: "abc" });
    esperarError(respuesta, 400, "DATOS_INVALIDOS");
    expect(respuesta.body.error.detalles).toHaveProperty("espacio_id");
    expect(respuesta.body.error.detalles).toHaveProperty("fecha");
  });

  it("responde 404 si la cancha no existe", async () => {
    esperarError(await api().get("/api/disponibilidad").query({ espacio_id: 99, fecha: mananaEnMexico() }), 404, "NO_ENCONTRADO");
  });
});

describe("POST /api/reservas", () => {
  it("crea la reserva (201) y devuelve el código una sola vez", async () => {
    const respuesta = await api().post("/api/reservas").send(cuerpoReserva());
    expect(respuesta.status).toBe(201);
    const creada = esquemasReservas.reservaCreadaSchema.parse(respuesta.body);
    expect(creada).toMatchObject({ total_centavos: 80_000, anticipo_centavos: 40_000 });
  });

  it("responde 409 'Horario no disponible' ante un empalme", async () => {
    await api().post("/api/reservas").send(cuerpoReserva()).expect(201);
    const respuesta = await api()
      .post("/api/reservas")
      .send(cuerpoReserva({ inicio_min: h(9), fin_min: h(11), cliente_correo: "otro@ejemplo.com" }));
    esperarError(respuesta, 409, "HORARIO_NO_DISPONIBLE");
    expect(respuesta.body.error.mensaje).toBe("Horario no disponible");
  });

  it("responde 400 con horas invertidas o campos vacíos", async () => {
    esperarError(await api().post("/api/reservas").send(cuerpoReserva({ inicio_min: h(12), fin_min: h(10) })), 400, "DATOS_INVALIDOS");
    esperarError(await api().post("/api/reservas").send(cuerpoReserva({ cliente_nombre: "  " })), 400, "DATOS_INVALIDOS");
    esperarError(await api().post("/api/reservas").send({}), 400, "DATOS_INVALIDOS");
  });
});

describe("POST /api/reservas/cancelar", () => {
  it("cancela con código y correo, y el horario queda libre", async () => {
    const { body } = await api().post("/api/reservas").send(cuerpoReserva()).expect(201);

    const respuesta = await api().post("/api/reservas/cancelar").send({ codigo: body.codigo, correo: "cliente@ejemplo.com" });
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ estado: "cancelada" });

    await api().post("/api/reservas").send(cuerpoReserva()).expect(201);
  });

  it("responde el mismo 404 genérico si el correo no coincide", async () => {
    const { body } = await api().post("/api/reservas").send(cuerpoReserva()).expect(201);
    const respuesta = await api().post("/api/reservas/cancelar").send({ codigo: body.codigo, correo: "otro@ejemplo.com" });
    esperarError(respuesta, 404, "NO_ENCONTRADO");
    expect(respuesta.body.error.mensaje).toBe("No encontramos una reserva con ese código y ese correo");
  });
});

describe("límites de intentos con la IP real", () => {
  const cancelar = () => api().post("/api/reservas/cancelar").send({ codigo: "AAAA-BBBB", correo: "x@ejemplo.com" });

  it("después de 10 intentos de cancelar responde 429", async () => {
    for (let i = 0; i < 10; i++) {
      expect((await cancelar()).status).toBe(404);
    }
    esperarError(await cancelar(), 429, "DEMASIADOS_INTENTOS");
  });

  it("frena el spam de reservas: la 11.ª en una hora responde 429", async () => {
    for (let i = 0; i < 10; i++) {
      await api()
        .post("/api/reservas")
        .send(cuerpoReserva({ inicio_min: h(8 + i), fin_min: h(9 + i) }))
        .expect(201);
    }
    const respuesta = await api().post("/api/reservas").send(cuerpoReserva({ inicio_min: h(20), fin_min: h(21) }));
    esperarError(respuesta, 429, "DEMASIADOS_INTENTOS");
  });

  it("no se puede esquivar el límite inventando la IP sin el secreto de la web", async () => {
    for (let i = 0; i < 10; i++) await cancelar();
    const falsa = await api()
      .post("/api/reservas/cancelar")
      .set("X-IP-Visitante", "203.0.113.50")
      .set("X-Reenvio-Secreto", "secreto-equivocado")
      .send({ codigo: "AAAA-BBBB", correo: "x@ejemplo.com" });
    esperarError(falsa, 429, "DEMASIADOS_INTENTOS");
  });

  it("con el secreto correcto, la IP que manda la web cuenta aparte (otro visitante)", async () => {
    for (let i = 0; i < 10; i++) await cancelar();
    const otroVisitante = await api()
      .post("/api/reservas/cancelar")
      .set("X-IP-Visitante", "203.0.113.50")
      .set("X-Reenvio-Secreto", "secreto-solo-para-pruebas")
      .send({ codigo: "AAAA-BBBB", correo: "x@ejemplo.com" });
    expect(otroVisitante.status).toBe(404);
  });
});
