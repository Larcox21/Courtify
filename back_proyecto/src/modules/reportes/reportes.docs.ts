import type { RutaDoc } from "../../shared/documentacion.js";
import { clientesFrecuentesSchema, filtrosReporteSchema, ingresosSchema, ocupacionSchema } from "./reportes.schemas.js";

const comun = {
  metodo: "get",
  etiqueta: "Reportes",
  acceso: "sesion",
  consulta: filtrosReporteSchema,
  errores: [400, 401, 403],
} as const;

export const documentacionReportes: RutaDoc[] = [
  {
    ...comun,
    ruta: "/api/admin/reportes/ocupacion",
    resumen: "Ocupación: horas reservadas contra disponibles, por cancha y por día (admin, encargado)",
    respuesta: { estado: 200, descripcion: "Ocupación del periodo", esquema: ocupacionSchema },
  },
  {
    ...comun,
    ruta: "/api/admin/reportes/ingresos",
    resumen: "Ingresos: totales y anticipos SIMULADOS de las reservas activas (admin, encargado)",
    respuesta: { estado: 200, descripcion: "Ingresos del periodo", esquema: ingresosSchema },
  },
  {
    ...comun,
    ruta: "/api/admin/reportes/clientes-frecuentes",
    resumen: "Clientes frecuentes agrupados por correo (admin, encargado)",
    respuesta: { estado: 200, descripcion: "Hasta 50 clientes, de más a menos reservas", esquema: clientesFrecuentesSchema },
  },
];
