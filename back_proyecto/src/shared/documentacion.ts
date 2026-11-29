/**
 * Cómo describe cada módulo sus rutas para Swagger. Cada módulo tiene un `*.docs.ts` con una lista
 * de `RutaDoc` usando sus mismos esquemas Zod; src/docs/openapi.ts las junta en el documento OpenAPI.
 */
import type { z } from "zod";

/** publico: sin sesión · sesion: exige la cookie · sesion+csrf: cookie y encabezado X-CSRF-Token */
export type Acceso = "publico" | "sesion" | "sesion+csrf";

export type RutaDoc = {
  metodo: "get" | "post" | "patch";
  /** Con el formato de OpenAPI: /api/admin/reservas/{id}/cancelar */
  ruta: string;
  etiqueta: string;
  resumen: string;
  descripcion?: string;
  acceso: Acceso;
  /** Datos de la URL después de "?" */
  consulta?: z.ZodType;
  /** Datos dentro de la ruta, como {id} */
  parametros?: z.ZodType;
  cuerpo?: z.ZodType;
  respuesta: { estado: number; descripcion: string; esquema?: z.ZodType };
  /** Códigos de error posibles; todos usan el formato { error: { codigo, mensaje } } */
  errores: readonly number[];
};
