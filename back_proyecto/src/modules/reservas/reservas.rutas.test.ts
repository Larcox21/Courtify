/** Rutas públicas de reservas por HTTP: formato de las respuestas, privacidad y límites. */
import { like, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../../db/conexion.js";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { limites } from "../../db/schema.js";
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

  it("frena el spam de reservas por día: la 21.ª en 24 horas responde 429 aunque haya pasado la hora", async () => {
    const reservar = (espacio_id: number, hora: number) =>
      api().post("/api/reservas").send(cuerpoReserva({ espacio_id, inicio_min: h(hora), fin_min: h(hora + 1) }));
    // Simula que ya pasó la hora: el tope por hora vuelve a empezar, el diario no.
    const pasaUnaHora = () =>
      db.update(limites).set({ ventana_inicio: sql`now() - interval '2 hours'` }).where(like(limites.clave, "reservar:%"));

    for (let i = 0; i < 10; i++) expect((await reservar(1, 8 + i)).status).toBe(201);
    await pasaUnaHora();
    for (let i = 0; i < 10; i++) expect((await reservar(2, 8 + i)).status).toBe(201);
    await pasaUnaHora();

    esperarError(await reservar(3, 8), 429, "DEMASIADOS_INTENTOS");
  });

  it("en IPv6, todas las direcciones del mismo bloque /64 comparten el límite", async () => {
    const desde = (ip: string) =>
      api()
        .post("/api/reservas/cancelar")
        .set("X-IP-Visitante", ip)
        .set("X-Reenvio-Secreto", "secreto-solo-para-pruebas")
        .send({ codigo: "AAAA-BBBB", correo: "x@ejemplo.com" });
    for (let i = 1; i <= 10; i++) expect((await desde(`2001:db8:1:2::${i}`)).status).toBe(404);

    esperarError(await desde("2001:db8:1:2:aaaa:bbbb:cccc:dddd"), 429, "DEMASIADOS_INTENTOS");
    expect((await desde("2001:db8:1:3::1")).status).toBe(404); // otro bloque: otro visitante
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
