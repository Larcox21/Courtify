// Lo que otros módulos (y las rutas de la etapa 3) pueden usar de "reservas".
export { cancelarConCodigo, crearReserva, obtenerDisponibilidad } from "./reservas.service.js";
export type { Bloque, ReservaCreada } from "./reservas.service.js";
export { cancelarReservaSchema, crearReservaSchema, disponibilidadSchema } from "./reservas.schemas.js";
