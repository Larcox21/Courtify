import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { DATOS_INVALIDOS, HOY, h, reservar } from "./pruebas.js";

beforeEach(reiniciarBase);

describe("campos vacíos o mal escritos", () => {
  it.each([
    ["nombre vacío", { cliente_nombre: "" }, "cliente_nombre"],
    ["nombre con solo espacios", { cliente_nombre: "   " }, "cliente_nombre"],
    ["correo vacío", { cliente_correo: "" }, "cliente_correo"],
    ["correo sin @", { cliente_correo: "cliente.ejemplo.com" }, "cliente_correo"],
    ["fecha vacía", { fecha: "" }, "fecha"],
    ["fecha que no existe", { fecha: "2030-02-30" }, "fecha"],
    ["hora como texto (como en el código de ejemplo)", { inicio_min: "10:00" }, "inicio_min"],
    ["hora con decimales", { inicio_min: 600.5 }, "inicio_min"],
    ["hora mayor a 24:00", { fin_min: 1500 }, "fin_min"],
    ["teléfono con letras", { cliente_telefono: "222-ABC" }, "cliente_telefono"],
    ["sin aceptar los términos", { acepta_terminos: false }, "acepta_terminos"],
    ["sin cancha", { espacio_id: undefined }, "espacio_id"],
  ])("rechaza %s con 400 e indica el campo", async (_caso, cambios, campo) => {
    await expect(reservar(cambios)).rejects.toMatchObject({
      ...DATOS_INVALIDOS,
      detalles: { [campo]: expect.any(Array) },
    });
  });

  it("acepta reservar sin teléfono (es opcional)", async () => {
    await expect(reservar({ cliente_telefono: undefined })).resolves.toBeDefined();
  });
});

describe("horas inválidas o invertidas", () => {
  it("rechaza horas invertidas (12:00-10:00)", async () => {
    await expect(reservar({ inicio_min: h(12), fin_min: h(10) })).rejects.toMatchObject({
      ...DATOS_INVALIDOS,
      detalles: { fin_min: expect.any(Array) },
    });
  });

  it("rechaza una reserva que empieza y termina a la misma hora", async () => {
    await expect(reservar({ inicio_min: h(10), fin_min: h(10) })).rejects.toMatchObject(DATOS_INVALIDOS);
  });

  it.each([
    ["antes de abrir (7:00-8:00)", h(7), h(8)],
    ["después de cerrar (21:00-23:00)", h(21), h(23)],
    ["que no empieza en un bloque (10:30-11:30)", h(10, 30), h(11, 30)],
    ["que no dura bloques completos (10:00-10:45)", h(10), h(10, 45)],
    ["de más de 3 bloques (10:00-14:00)", h(10), h(14)],
  ])("rechaza un horario %s", async (_caso, inicio, fin) => {
    await expect(reservar({ inicio_min: inicio, fin_min: fin })).rejects.toMatchObject(DATOS_INVALIDOS);
  });

  it("acepta de 1 a 3 bloques dentro del horario (8:00-9:00 y 19:00-22:00)", async () => {
    await expect(reservar({ inicio_min: h(8), fin_min: h(9) })).resolves.toBeDefined();
    await expect(reservar({ inicio_min: h(19), fin_min: h(22) })).resolves.toBeDefined();
  });
});

describe("fechas y horas pasadas (hora de la Ciudad de México)", () => {
  // En las pruebas "ahora" son las 9:30 del 2030-03-10 en México (15:30 en UTC).

  it("rechaza una fecha pasada", async () => {
    await expect(reservar({ fecha: "2030-03-09" })).rejects.toMatchObject(DATOS_INVALIDOS);
  });

  it("rechaza un horario de hoy que ya empezó (9:00-10:00)", async () => {
    await expect(reservar({ fecha: HOY, inicio_min: h(9), fin_min: h(10) })).rejects.toMatchObject(DATOS_INVALIDOS);
  });

  it("acepta un horario de hoy que todavía no empieza (10:00), aunque en UTC ya sean las 15:30", async () => {
    await expect(reservar({ fecha: HOY, inicio_min: h(10), fin_min: h(11) })).resolves.toBeDefined();
  });

  it("acepta hasta 30 días adelante y rechaza el día 31", async () => {
    await expect(reservar({ fecha: "2030-04-09" })).resolves.toBeDefined();
    await expect(reservar({ fecha: "2030-04-10" })).rejects.toMatchObject(DATOS_INVALIDOS);
  });
});

describe("cancha", () => {
  it("responde 404 si la cancha no existe", async () => {
    await expect(reservar({ espacio_id: 999 })).rejects.toMatchObject({ estado: 404 });
  });
});
