import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { validar } from "../../shared/validar.js";
import { cancelarReservaSchema } from "./reservas.schemas.js";
import { cancelarConCodigo } from "./reservas.service.js";
import { AHORA, HOY, h, reservar } from "./pruebas.js";

beforeEach(reiniciarBase);

async function cancelar(codigo: string, correo: string, instante = AHORA) {
  return cancelarConCodigo(validar(cancelarReservaSchema, { codigo, correo }), instante);
}

const NO_COINCIDE = { estado: 404, codigo: "NO_ENCONTRADO" };

describe("cancelar con código y correo", () => {
  it("cancela la reserva", async () => {
    const { codigo } = await reservar();
    await expect(cancelar(codigo, "cliente@ejemplo.com")).resolves.toBeUndefined();
  });

  it("acepta el código en minúsculas, con espacios y el correo con mayúsculas", async () => {
    const { codigo } = await reservar();
    const escritoDistinto = ` ${codigo.toLowerCase().replace("-", " ")} `;
    await expect(cancelar(escritoDistinto, "  Cliente@Ejemplo.COM ")).resolves.toBeUndefined();
  });

  it("la cancelada libera el horario: se puede volver a reservar", async () => {
    const { codigo } = await reservar();
    await cancelar(codigo, "cliente@ejemplo.com");

    await expect(reservar({ cliente_correo: "otra@ejemplo.com" })).resolves.toBeDefined();
  });

  it("responde lo mismo (404) si el correo no coincide o si el código no existe", async () => {
    const { codigo } = await reservar();
    await expect(cancelar(codigo, "otro@ejemplo.com")).rejects.toMatchObject(NO_COINCIDE);
    await expect(cancelar("AAAA-BBBB", "cliente@ejemplo.com")).rejects.toMatchObject(NO_COINCIDE);
  });

  it("no cancela dos veces", async () => {
    const { codigo } = await reservar();
    await cancelar(codigo, "cliente@ejemplo.com");
    await expect(cancelar(codigo, "cliente@ejemplo.com")).rejects.toMatchObject({ estado: 409, codigo: "YA_CANCELADA" });
  });

  it("dos cancelaciones al mismo tiempo: solo una cuenta", async () => {
    const { codigo } = await reservar();
    const resultados = await Promise.allSettled([
      cancelar(codigo, "cliente@ejemplo.com"),
      cancelar(codigo, "cliente@ejemplo.com"),
    ]);
    expect(resultados.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });

  it("rechaza datos vacíos con 400", async () => {
    await expect(cancelar("", "")).rejects.toMatchObject({ estado: 400, codigo: "DATOS_INVALIDOS" });
  });
});

describe("plazo de cancelación (hasta 2 horas antes)", () => {
  // "Ahora" son las 9:30 en México.

  it("permite cancelar cuando faltan más de 2 horas (reserva de hoy a las 12:00)", async () => {
    const { codigo } = await reservar({ fecha: HOY, inicio_min: h(12), fin_min: h(13) });
    await expect(cancelar(codigo, "cliente@ejemplo.com")).resolves.toBeUndefined();
  });

  it("rechaza cancelar cuando faltan menos de 2 horas (reserva de hoy a las 11:00)", async () => {
    const { codigo } = await reservar({ fecha: HOY, inicio_min: h(11), fin_min: h(12) });
    await expect(cancelar(codigo, "cliente@ejemplo.com")).rejects.toMatchObject({ estado: 409, codigo: "FUERA_DE_PLAZO" });
  });

  it("el límite exacto de 2 horas sí se permite (son las 9:00 y la reserva es a las 11:00)", async () => {
    const { codigo } = await reservar({ fecha: HOY, inicio_min: h(11), fin_min: h(12) });
    const nueveEnMexico = new Date("2030-03-10T15:00:00Z");
    await expect(cancelar(codigo, "cliente@ejemplo.com", nueveEnMexico)).resolves.toBeUndefined();
  });
});
