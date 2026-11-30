import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../../db/conexion.js";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { espacios } from "../../db/schema.js";
import { api, crearUsuariosDePrueba, esperarError, iniciarSesionComo, mananaEnMexico } from "../../shared/pruebas-http.js";
import { cancelarConCodigo, crearReserva } from "../reservas/index.js";
import { esquemasReportes } from "./index.js";

const h = (horas: number) => horas * 60;

function reservar(espacio_id: number, inicio: number, fin: number, correo: string, nombre = "Cliente") {
  return crearReserva({
    espacio_id,
    fecha: mananaEnMexico(),
    inicio_min: h(inicio),
    fin_min: h(fin),
    cliente_nombre: nombre,
    cliente_correo: correo,
    acepta_terminos: true,
  });
}

let manana = "";

beforeEach(async () => {
  await reiniciarBase();
  await crearUsuariosDePrueba();
  manana = mananaEnMexico();
  await reservar(1, 10, 12, "ana@ejemplo.com", "Ana"); // 2 h × $400 = $800
  await reservar(2, 10, 11, "ana@ejemplo.com", "Ana López"); // 1 h × $400 = $400
  await reservar(4, 8, 11, "beto@ejemplo.com"); // 3 h × $900 = $2,700
  const cancelada = await reservar(3, 18, 19, "carla@ejemplo.com");
  await cancelarConCodigo({ codigo: cancelada.codigo, correo: "carla@ejemplo.com" });
});

const pedir = async (ruta: string, rol: "admin" | "encargado" | "consulta", query: Record<string, string | number> = {}) => {
  const { cookie } = await iniciarSesionComo(rol);
  return api().get(`/api/admin/reportes/${ruta}`).query(query).set("Cookie", cookie);
};

describe("reportes del panel", () => {
  it("ocupación: horas reservadas contra disponibles, por cancha y por día (sin contar canceladas)", async () => {
    const respuesta = await pedir("ocupacion", "admin", { desde: manana, hasta: manana });
    expect(respuesta.status).toBe(200);
    const reporte = esquemasReportes.ocupacionSchema.parse(respuesta.body);

    expect(reporte.por_espacio).toHaveLength(7);
    expect(reporte.por_espacio[0]).toEqual({
      espacio_id: 1,
      espacio: "Cancha 1",
      sede: "La Bombonera",
      horas_reservadas: 2,
      horas_disponibles: 14, // de 8:00 a 22:00
      porcentaje: 14.3,
    });
    expect(reporte.por_espacio[2]?.horas_reservadas).toBe(0); // la de Carla se canceló
    expect(reporte.por_dia).toEqual([{ fecha: manana, horas_reservadas: 6, horas_disponibles: 98, porcentaje: 6.1 }]);
  });

  it("ingresos: totales y anticipos simulados de las reservas activas, por sede", async () => {
    const reporte = esquemasReportes.ingresosSchema.parse((await pedir("ingresos", "admin", { desde: manana, hasta: manana })).body);
    expect(reporte).toMatchObject({ reservas: 3, total_centavos: 390_000, anticipo_centavos: 195_000 });
    expect(reporte.por_sede.map((s) => [s.sede_id, s.reservas, s.total_centavos])).toEqual([
      [1, 2, 120_000],
      [2, 1, 270_000],
    ]);
  });

  it("clientes frecuentes: agrupados por correo, de más a menos reservas", async () => {
    const reporte = esquemasReportes.clientesFrecuentesSchema.parse(
      (await pedir("clientes-frecuentes", "admin", { desde: manana, hasta: manana })).body,
    );
    expect(reporte.clientes.map((c) => [c.cliente_correo, c.reservas, c.total_centavos])).toEqual([
      ["ana@ejemplo.com", 2, 120_000],
      ["beto@ejemplo.com", 1, 270_000],
    ]);
  });

  it("el encargado solo ve los números de su sede", async () => {
    const respuesta = await pedir("ingresos", "encargado", { desde: manana, hasta: manana, sede_id: 2 });
    expect(respuesta.body).toMatchObject({ reservas: 2, total_centavos: 120_000 });
    expect(respuesta.body.por_sede).toHaveLength(1);
  });

  it("sin fechas usa el mes actual", async () => {
    const respuesta = await pedir("ingresos", "admin");
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.periodo.desde).toMatch(/^\d{4}-\d{2}-01$/);
  });

  it("con una sola fecha, la otra sale del mes de esa fecha (no del mes actual)", async () => {
    const soloDesde = await pedir("ingresos", "admin", { desde: "2030-01-10" });
    expect(soloDesde.status).toBe(200);
    expect(soloDesde.body.periodo).toEqual({ desde: "2030-01-10", hasta: "2030-01-31" });
    const soloHasta = await pedir("ingresos", "admin", { hasta: "2030-02-20" });
    expect(soloHasta.body.periodo).toEqual({ desde: "2030-02-01", hasta: "2030-02-20" });
  });

  it("una cancha desactivada no cuenta en la ocupación por día (no pasa del 100 %)", async () => {
    await db.update(espacios).set({ activo: false }).where(eq(espacios.id, 4)); // tenía 3 h reservadas
    const reporte = esquemasReportes.ocupacionSchema.parse((await pedir("ocupacion", "admin", { desde: manana, hasta: manana })).body);
    expect(reporte.por_espacio).toHaveLength(6);
    expect(reporte.por_dia).toEqual([{ fecha: manana, horas_reservadas: 3, horas_disponibles: 84, porcentaje: 3.6 }]);
  });

  it("el rol consulta no puede ver reportes (403)", async () => {
    esperarError(await pedir("ingresos", "consulta"), 403, "PROHIBIDO");
  });

  it("rechaza periodos invertidos o de más de 366 días (400)", async () => {
    esperarError(await pedir("ocupacion", "admin", { desde: "2030-03-10", hasta: "2030-03-01" }), 400, "DATOS_INVALIDOS");
    esperarError(await pedir("ocupacion", "admin", { desde: "2030-01-01", hasta: "2031-06-01" }), 400, "DATOS_INVALIDOS");
  });
});
