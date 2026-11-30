# Lista de endpoints de la API

> **Estado: aprobado el 2026-11-28 (etapa 1).** Se implementan en las etapas 2 y 3. Swagger (`/api/docs`) se generará desde los esquemas Zod y debe coincidir con esta lista; si algo cambia, se actualiza aquí.

Todas las rutas empiezan con `/api`. El navegador las llama en el dominio de la web y Next.js las reenvía a la API (ver `arquitectura.md`).

## Quién puede llamar cada ruta

| Etiqueta | Significa |
|---|---|
| **Público** | Cualquiera, sin sesión |
| **Sesión** | Cualquier usuario del personal con sesión iniciada |
| **admin** | Administrador global: ve todas las sedes |
| **encargado** | Gestiona solo su sede |
| **consulta** | Solo ve su sede (la "extranet" para una liga o un socio) |

Para `encargado` y `consulta`, la API **siempre** filtra por la sede del usuario, aunque pidan otra en la URL. Las rutas de personal responden **401** sin sesión y **403** si el rol no alcanza, también desde Swagger o con llamadas directas.

## Endpoints

### Públicos (cliente sin cuenta)

| Método | Ruta | Quién | Para qué | Envía | Responde |
|---|---|---|---|---|---|
| GET | `/api/salud` | Público | Comprobar que la API y la base responden (útil al desplegar) | — | 200 `{ ok: true }` |
| GET | `/api/sedes` | Público | Sedes con su horario y sus canchas activas con precio | — | 200 lista de sedes con sus espacios |
| GET | `/api/disponibilidad` | Público | Bloques libres y ocupados de una cancha en una fecha | `?espacio_id=1&fecha=2026-12-05` | 200 `[{ inicio_min, fin_min, libre }]`. **Nunca** nombres, correos ni códigos. 400 fecha fuera de rango, 404 cancha |
| POST | `/api/reservas` | Público · anti-spam | Crear una reserva con anticipo simulado | `espacio_id, fecha, inicio_min, fin_min, cliente_nombre, cliente_correo, cliente_telefono?, acepta_terminos` | 201 `{ codigo, total_centavos, anticipo_centavos, resumen }`. El código se muestra **una sola vez**. 400, 404, **409 Horario no disponible**, 429 |
| POST | `/api/reservas/cancelar` | Público · límite de intentos | Cancelar con código + correo | `codigo, correo` | 200 cancelada. 404 si no coincide (mensaje genérico, sin decir cuál dato falló), 409 si faltan menos de 2 h o ya estaba cancelada, 429 |

### Sesión del personal (módulo `auth`)

| Método | Ruta | Quién | Para qué | Envía | Responde |
|---|---|---|---|---|---|
| POST | `/api/auth/login` | Público · límite de intentos | Iniciar sesión | `correo, password` | 200 `{ usuario: { nombre, rol, sede }, csrfToken }` + cookie de sesión. 401 genérico ("correo o contraseña incorrectos"), 429 |
| POST | `/api/auth/logout` | Sesión · CSRF | Cerrar sesión (borra la sesión en la base y la cookie) | — | 204 |
| GET | `/api/auth/sesion` | Sesión | Saber quién está conectado al abrir el panel | — | 200 `{ usuario, csrfToken }`, 401 |

### Panel (módulos `reservas` y `reportes`)

| Método | Ruta | Quién | Para qué | Envía | Responde |
|---|---|---|---|---|---|
| GET | `/api/admin/reservas` | admin, encargado, consulta | Listar reservas con datos del cliente | `?desde&hasta&sede_id&espacio_id&estado` (todos opcionales) | 200 lista |
| PATCH | `/api/admin/reservas/:id/cancelar` | admin, encargado · CSRF | Cancelar una reserva desde el panel | — | 200; 403 otra sede; 404; 409 ya cancelada |
| GET | `/api/admin/reportes/ocupacion` | admin, encargado | Horas reservadas contra horas disponibles, por cancha y por día | `?desde&hasta&sede_id` | 200 |
| GET | `/api/admin/reportes/ingresos` | admin, encargado | Suma de anticipos (simulados) y totales de las reservas activas | `?desde&hasta&sede_id` | 200 |
| GET | `/api/admin/reportes/clientes-frecuentes` | admin, encargado | Clientes agrupados por correo con su número de reservas | `?desde&hasta&sede_id` | 200 |

### Documentación (módulo `docs`)

| Método | Ruta | Quién | Para qué |
|---|---|---|---|
| GET | `/api/openapi.json` | Público | Documento OpenAPI generado desde Zod (el front genera sus tipos con él) |
| GET | `/api/docs` | Público | Swagger UI. Ver la documentación es público; **probar** una ruta del panel exige sesión igual que siempre |

> Etapa 7: Swagger arranca con `/api/docs/iniciar.js` (un archivo de la propia página, no un endpoint de datos), porque la política de seguridad (CSP) no deja correr scripts escritos dentro del HTML.

## Reglas comunes

- **Validación:** cada entrada se valida con Zod en el servidor. Fechas `YYYY-MM-DD`; horas en minutos desde las 00:00 (`600` = 10:00).
- **CSRF:** toda petición del panel que cambia algo (`POST`, `PATCH`, `DELETE` con sesión) lleva el encabezado `X-CSRF-Token` con el token de `/api/auth/login` o `/api/auth/sesion`, y además se revisa el encabezado `Origin`.
- **Cookie de sesión:** `HttpOnly; Secure; SameSite=Lax; Path=/`. El navegador no puede leerla con JavaScript.
- **Límites:** guardados en la tabla `limites` por clave (`login:IP`, `reservar:IP`, `reservar-dia:IP`, `cancelar:IP`) con la IP real del visitante. Login 10 cada 15 min; reservar 10 por hora **y** 20 por día; cancelar 10 cada 15 min. En IPv6 se cuenta por bloque /64 (etapa 7).
- **Formato de error**, igual en todas las rutas:

  ```json
  { "error": { "codigo": "HORARIO_NO_DISPONIBLE", "mensaje": "Horario no disponible" } }
  ```

| Código | Cuándo |
|---|---|
| 400 | Datos inválidos: campos vacíos, horas invertidas, fecha pasada o fuera del horario |
| 401 | Sin sesión o con la sesión vencida; login incorrecto |
| 403 | El rol no alcanza o la reserva es de otra sede; CSRF u `Origin` inválido |
| 404 | No existe (o el código y el correo no coinciden) |
| 409 | Horario no disponible (empalme, error `23P01`), ya cancelada o fuera del plazo de cancelación |
| 429 | Demasiados intentos |
| 500 | Error inesperado (sin detalles internos en la respuesta) |

## Fuera del alcance (por ahora)

- **Alta y edición de usuarios del personal y de canchas desde el panel:** los usuarios y las canchas se crean con el seed. Las contraseñas iniciales salen de variables de entorno. Si se necesita, se agrega después de lo obligatorio.
- **Correo de confirmación** (opcional "nivel wow", RF13): después de la etapa 9, si sobra tiempo.
