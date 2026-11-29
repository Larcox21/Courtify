import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { HORARIO_NO_DISPONIBLE, HOY, MANANA, h, reservar } from "./pruebas.js";

beforeEach(reiniciarBase);

describe("crear una reserva", () => {
  it("guarda la reserva y devuelve el código, el total y el anticipo simulado del 50 %", async () => {
    const reserva = await reservar();

    expect(reserva.codigo).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(reserva.total_centavos).toBe(80_000); // 2 h × $400
    expect(reserva.anticipo_centavos).toBe(40_000); // 50 %
    expect(reserva.resumen).toEqual({
      sede: "La Bombonera",
      espacio: "Cancha 1",
      fecha: MANANA,
      inicio_min: h(10),
      fin_min: h(12),
    });
  });

  it("cada reserva recibe un código distinto", async () => {
    const a = await reservar({ inicio_min: h(8), fin_min: h(9) });
    const b = await reservar({ inicio_min: h(9), fin_min: h(10) });
    expect(a.codigo).not.toBe(b.codigo);
  });
});

describe("empalmes (los impide la base de datos)", () => {
  beforeEach(async () => {
    await reservar({ inicio_min: h(10), fin_min: h(12) }); // ya existe 10:00-12:00
  });

  it("rechaza un empalme parcial (11:00-13:00)", async () => {
    await expect(reservar({ inicio_min: h(11), fin_min: h(13) })).rejects.toMatchObject(HORARIO_NO_DISPONIBLE);
  });

  it("rechaza el caso que el código de ejemplo dejaba pasar (9:00-11:00 sobre 10:00-12:00)", async () => {
    await expect(reservar({ inicio_min: h(9), fin_min: h(11) })).rejects.toMatchObject(HORARIO_NO_DISPONIBLE);
  });

  it("rechaza un empalme total (el mismo horario)", async () => {
    await expect(reservar({ inicio_min: h(10), fin_min: h(12) })).rejects.toMatchObject(HORARIO_NO_DISPONIBLE);
  });

  it("rechaza una reserva contenida (10:00-11:00 dentro de 10:00-12:00)", async () => {
    await expect(reservar({ inicio_min: h(10), fin_min: h(11) })).rejects.toMatchObject(HORARIO_NO_DISPONIBLE);
  });

  it("rechaza una reserva que contiene a otra (9:00-12:00)", async () => {
    await expect(reservar({ inicio_min: h(9), fin_min: h(12) })).rejects.toMatchObject(HORARIO_NO_DISPONIBLE);
  });

  it("acepta reservas contiguas (12:00-13:00 y 9:00-10:00)", async () => {
    await expect(reservar({ inicio_min: h(12), fin_min: h(13) })).resolves.toBeDefined();
    await expect(reservar({ inicio_min: h(9), fin_min: h(10) })).resolves.toBeDefined();
  });

  it("acepta el mismo horario en otra cancha o en otra fecha", async () => {
    await expect(reservar({ espacio_id: 2 })).resolves.toBeDefined();
    await expect(reservar({ fecha: HOY })).resolves.toBeDefined();
  });
});

describe("solicitudes simultáneas", () => {
  it("de 10 solicitudes al mismo tiempo por el mismo horario, solo 1 se guarda", async () => {
    const resultados = await Promise.allSettled(Array.from({ length: 10 }, () => reservar()));

    const guardadas = resultados.filter((r) => r.status === "fulfilled");
    const rechazadas = resultados.filter((r) => r.status === "rejected");
    expect(guardadas).toHaveLength(1);
    expect(rechazadas).toHaveLength(9);
    for (const r of rechazadas) {
      expect(r.reason).toMatchObject(HORARIO_NO_DISPONIBLE);
    }
  });

  it("dos solicitudes simultáneas con horarios empalmados (10-12 y 11-13): solo 1 se guarda", async () => {
    const resultados = await Promise.allSettled([
      reservar({ inicio_min: h(10), fin_min: h(12) }),
      reservar({ inicio_min: h(11), fin_min: h(13) }),
    ]);

    expect(resultados.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(resultados.find((r) => r.status === "rejected")?.reason).toMatchObject(HORARIO_NO_DISPONIBLE);
  });
});
