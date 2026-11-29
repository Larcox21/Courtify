import { describe, expect, it } from "vitest";
import { diasEntre, minutosATexto, minutosHasta, momentoEnMexico } from "./tiempo.js";

describe("tiempo en America/Mexico_City", () => {
  it("usa la hora de México y no la del servidor (UTC)", () => {
    // 03:30 UTC del día 11 todavía son las 21:30 del día 10 en México (UTC-6).
    expect(momentoEnMexico(new Date("2030-03-11T03:30:00Z"))).toEqual({ fecha: "2030-03-10", minutos: 21 * 60 + 30 });
  });

  it("cuenta días entre fechas, también al cambiar de mes y de año", () => {
    expect(diasEntre("2030-03-10", "2030-04-09")).toBe(30);
    expect(diasEntre("2030-12-31", "2031-01-01")).toBe(1);
    expect(diasEntre("2030-03-10", "2030-03-09")).toBe(-1);
  });

  it("calcula los minutos que faltan para una fecha y hora", () => {
    const ahora = { fecha: "2030-03-10", minutos: 9 * 60 };
    expect(minutosHasta(ahora, "2030-03-10", 11 * 60)).toBe(120);
    expect(minutosHasta(ahora, "2030-03-11", 8 * 60)).toBe(23 * 60);
    expect(minutosHasta(ahora, "2030-03-10", 8 * 60)).toBe(-60);
  });

  it("muestra los minutos como hora legible", () => {
    expect(minutosATexto(600)).toBe("10:00");
    expect(minutosATexto(545)).toBe("9:05");
  });
});
