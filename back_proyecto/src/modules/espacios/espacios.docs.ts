import type { RutaDoc } from "../../shared/documentacion.js";
import { listaSedesSchema } from "./espacios.schemas.js";

export const documentacionEspacios: RutaDoc[] = [
  {
    metodo: "get",
    ruta: "/api/sedes",
    etiqueta: "Público",
    resumen: "Sedes con su horario y sus canchas activas",
    acceso: "publico",
    respuesta: { estado: 200, descripcion: "Lista de sedes", esquema: listaSedesSchema },
    errores: [],
  },
];
