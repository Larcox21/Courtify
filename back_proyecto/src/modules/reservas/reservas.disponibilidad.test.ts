import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { validar } from "../../shared/validar.js";
import { disponibilidadSchema } from "./reservas.schemas.js";
import { cancelarConCodigo, obtenerDisponibilidad } from "./reservas.service.js";
import { AHORA, HOY, MANANA, h, reservar } from "./pruebas.js";

beforeEach(reiniciarBase);

// Como llegará desde la URL: ?espacio_id=1&fecha=...
async function disponibilidad(espacio_id: string, fecha: string) {
  return obtenerDisponibilidad(validar(disponibilidadSchema, { espacio_id, fecha }), AHORA);
}

const libres = (bloques: { inicio_min: number; libre: boolean }[]) =>
  bloques.filter((b) => b.libre).map((b) => b.inicio_min / 60);

describe("disponibilidad", () => {
  it("devuelve los 14 bloques de 1 hora entre las 8:00 y las 22:00", async () => {
    const bloques = await disponibilidad("1", MANANA);

    expect(bloques).toHaveLength(14);
    expect(bloques[0]).toEqual({ inicio_min: h(8), fin_min: h(9), libre: true });
    expect(bloques.at(-1)).toEqual({ inicio_min: h(21), fin_min: h(22), libre: true });
  });

  it("marca ocupados los bloques de una reserva activa y libera los de una cancelada", async () => {
    await reservar({ inicio_min: h(10), fin_min: h(12) });
    const { codigo } = await reservar({ inicio_min: h(15), fin_min: h(16) });
    await cancelarConCodigo({ codigo, correo: "cliente@ejemplo.com" }, AHORA);

    const bloques = await disponibilidad("1", MANANA);
    expect(libres(bloques)).toEqual([8, 9, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]);
  });

  it("no muestra como libres los bloques de hoy que ya empezaron (son las 9:30 en México)", async () => {
    const bloques = await disponibilidad("1", HOY);
    expect(libres(bloques)[0]).toBe(10);
  });

  it("nunca devuelve nombres, correos ni códigos", async () => {
    await reservar();
    const bloques = await disponibilidad("1", MANANA);

    for (const bloque of bloques) {
      expect(Object.keys(bloque).sort()).toEqual(["fin_min", "inicio_min", "libre"]);
    }
    expect(JSON.stringify(bloques)).not.toContain("ejemplo.com");
  });

  it("las reservas de otra cancha no afectan", async () => {
    await reservar({ espacio_id: 2 });
    expect(libres(await disponibilidad("1", MANANA))).toHaveLength(14);
  });

  it("rechaza fechas pasadas, de más de 30 días o mal escritas con 400", async () => {
    for (const fecha of ["2030-03-09", "2030-04-10", "10/03/2030"]) {
      await expect(disponibilidad("1", fecha)).rejects.toMatchObject({ estado: 400 });
    }
  });

  it("responde 404 si la cancha no existe y 400 si el id no es un número", async () => {
    await expect(disponibilidad("999", MANANA)).rejects.toMatchObject({ estado: 404 });
    await expect(disponibilidad("uno", MANANA)).rejects.toMatchObject({ estado: 400 });
  });
});
