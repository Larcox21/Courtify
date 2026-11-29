// Lo que otros módulos (y src/app.ts) pueden usar de "reservas". No importes sus archivos internos.
export { cancelarConCodigo, crearReserva, obtenerDisponibilidad } from "./reservas.service.js";
export type { Bloque, ReservaCreada } from "./reservas.service.js";
export { rutasReservas } from "./reservas.routes.js";
export * as esquemasReservas from "./reservas.schemas.js";
export * as esquemasPanelReservas from "./reservas.admin.schemas.js";
export { documentacionReservas } from "./reservas.docs.js";
