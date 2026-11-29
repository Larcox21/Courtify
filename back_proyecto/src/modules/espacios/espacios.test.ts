import { beforeEach, describe, expect, it } from "vitest";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { ErrorApp } from "../../shared/errores.js";
import { listarSedesConEspacios, obtenerEspacio } from "./index.js";

beforeEach(reiniciarBase);

describe("espacios", () => {
  it("lista las 2 sedes demo con sus canchas", async () => {
    const sedes = await listarSedesConEspacios();

    expect(sedes.map((s) => [s.nombre, s.espacios.length])).toEqual([
      ["La Bombonera", 3],
      ["Liga San Andrés Cholula", 4],
    ]);
    expect(sedes[0]?.espacios[0]).toEqual({
      id: 1,
      nombre: "Cancha 1",
      tipo: "futbol_7",
      precio_hora_centavos: 40_000,
    });
  });

  it("devuelve un espacio con el horario de su sede", async () => {
    const espacio = await obtenerEspacio(4);

    expect(espacio.nombre).toBe("Campo 1");
    expect(espacio.sede).toMatchObject({ nombre: "Liga San Andrés Cholula", abre_min: 480, cierra_min: 1320 });
  });

  it("lanza 404 si el espacio no existe", async () => {
    await expect(obtenerEspacio(999)).rejects.toMatchObject({ estado: 404 } satisfies Partial<ErrorApp>);
  });
});
