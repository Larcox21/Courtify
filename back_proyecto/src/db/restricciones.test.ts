/**
 * Pruebas DIRECTAS contra la base de datos, sin pasar por el servicio.
 * Demuestran que la base protege los datos aunque alguien se salte la API.
 */
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "./conexion.js";
import { reiniciarBase } from "./pruebas/ayudantes.js";
import { reservas } from "./schema.js";

beforeEach(reiniciarBase);

let siguiente = 0;
function fila(inicio_min: number, fin_min: number, cambios: Partial<typeof reservas.$inferInsert> = {}) {
  siguiente += 1;
  return {
    espacio_id: 1,
    fecha: "2030-03-11",
    inicio_min,
    fin_min,
    cliente_nombre: "Prueba",
    cliente_correo: "prueba@ejemplo.com",
    codigo_hash: `hash-${siguiente}`,
    total_centavos: 40_000,
    anticipo_centavos: 20_000,
    ...cambios,
  };
}

/** Código de PostgreSQL del error (Drizzle lo guarda en `cause`). */
async function codigoDeError(promesa: Promise<unknown>): Promise<string | undefined> {
  try {
    await promesa;
    return undefined;
  } catch (error) {
    const causa = error instanceof Error ? error.cause : undefined;
    return causa instanceof Error && "code" in causa ? String(causa.code) : undefined;
  }
}

describe("restricción EXCLUDE reservas_sin_empalme", () => {
  it("rechaza un empalme con el error 23P01", async () => {
    await db.insert(reservas).values(fila(600, 720)); // 10:00-12:00
    expect(await codigoDeError(db.insert(reservas).values(fila(660, 780)))).toBe("23P01"); // 11:00-13:00
  });

  it("permite reservas contiguas (10-12 y 12-13)", async () => {
    await db.insert(reservas).values(fila(600, 720));
    await expect(db.insert(reservas).values(fila(720, 780))).resolves.toBeDefined();
  });

  it("una reserva cancelada no bloquea el horario", async () => {
    const [primera] = await db.insert(reservas).values(fila(600, 720)).returning({ id: reservas.id });
    await db
      .update(reservas)
      .set({ estado: "cancelada", cancelada_en: new Date() })
      .where(eq(reservas.id, primera!.id));

    await expect(db.insert(reservas).values(fila(600, 720))).resolves.toBeDefined();
  });

  it("no deja reactivar una cancelada si su horario ya se ocupó", async () => {
    const [vieja] = await db
      .insert(reservas)
      .values(fila(600, 720, { estado: "cancelada", cancelada_en: new Date() }))
      .returning({ id: reservas.id });
    await db.insert(reservas).values(fila(600, 720));

    const reactivar = db
      .update(reservas)
      .set({ estado: "activa", cancelada_en: null })
      .where(eq(reservas.id, vieja!.id));
    expect(await codigoDeError(reactivar)).toBe("23P01");
  });
});

describe("restricciones CHECK", () => {
  it.each([
    ["horas invertidas", fila(720, 600)],
    ["inicio igual al fin", fila(600, 600)],
    ["hora negativa", fila(-60, 600)],
    ["fin después de las 24:00", fila(1380, 1500)],
    ["estado desconocido", fila(600, 720, { estado: "pendiente" })],
    ["anticipo mayor que el total", fila(600, 720, { anticipo_centavos: 99_999 })],
  ])("rechaza %s con el error 23514", async (_caso, valores) => {
    expect(await codigoDeError(db.insert(reservas).values(valores))).toBe("23514");
  });
});
