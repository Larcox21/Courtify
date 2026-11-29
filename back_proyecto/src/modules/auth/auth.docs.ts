import type { RutaDoc } from "../../shared/documentacion.js";
import { loginSchema, sesionRespuestaSchema } from "./auth.schemas.js";

export const documentacionAuth: RutaDoc[] = [
  {
    metodo: "post",
    ruta: "/api/auth/login",
    etiqueta: "Sesión",
    resumen: "Iniciar sesión del personal",
    descripcion:
      "Deja la sesión en una cookie HttpOnly (el navegador la manda sola en las siguientes llamadas). " +
      "Guarda el csrfToken: las rutas del panel que cambian algo lo piden en X-CSRF-Token (botón Authorize). " +
      "Máximo 10 intentos cada 15 minutos por IP.",
    acceso: "publico",
    cuerpo: loginSchema,
    respuesta: { estado: 200, descripcion: "Sesión iniciada", esquema: sesionRespuestaSchema },
    errores: [400, 401, 403, 429],
  },
  {
    metodo: "post",
    ruta: "/api/auth/logout",
    etiqueta: "Sesión",
    resumen: "Cerrar sesión",
    acceso: "sesion+csrf",
    respuesta: { estado: 204, descripcion: "Sesión cerrada" },
    errores: [401, 403],
  },
  {
    metodo: "get",
    ruta: "/api/auth/sesion",
    etiqueta: "Sesión",
    resumen: "Quién está conectado",
    acceso: "sesion",
    respuesta: { estado: 200, descripcion: "Usuario y token CSRF de la sesión", esquema: sesionRespuestaSchema },
    errores: [401],
  },
];
