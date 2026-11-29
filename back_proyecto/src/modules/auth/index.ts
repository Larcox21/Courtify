// Lo que otros módulos pueden usar de "auth". No importes sus archivos internos.
export { rutasAuth } from "./auth.routes.js";
export { requiereRol, requiereSesion, revisarCsrf, usuarioDe } from "./auth.middlewares.js";
export { LIMITES, limitarIntentos } from "./limites.js";
export { exigirMismaSede, sedeVisible } from "./permisos.js";
export { hashContrasena } from "./contrasenas.js";
export type { Rol, UsuarioSesion } from "./auth.schemas.js";
export { documentacionAuth } from "./auth.docs.js";
