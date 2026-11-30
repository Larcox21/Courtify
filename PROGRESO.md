# PROGRESO

> Léelo al iniciar cada sesión, junto con `CLAUDE.md` y `PLAN.md`.

## Etapa actual

**Etapa 7 (seguridad y calidad) TERMINADA el 2026-11-29. Esperando aprobación para la etapa 8 (despliegue final).** La etapa 6 se dio por aprobada al pedir la 7. Web: <https://courtify-b7sw.vercel.app> · API: <https://courtify-six.vercel.app>.

## Hecho

### Etapa 0: plan
- [x] Leer el documento de la maestra (solo el Proyecto 2, las secciones generales y la rúbrica).
- [x] `CLAUDE.md` con las reglas del proyecto y la forma de trabajar por sesiones.
- [x] `PLAN.md`: requisitos, matriz de cobertura, etapas, estructura, módulos, orden de construcción, dependencias, riesgos, GitHub y respuestas del equipo (§10). Aprobado.
- [x] `PROGRESO.md` y `.gitignore`.
- [x] Repositorio en la rama `main`, publicado en GitHub (`origin/main`).
- [x] Diagrama entidad-relación aprobado en `docs/diagramas/er-diagrama.md` (6 tablas, hecho con `/diagram` a pedido del desarrollador).
- [x] Docker Desktop instalado y funcionando (Docker 29.9.3, Compose v5.7.1).

### Etapa 1: diseño (en `docs/diagramas/`, índice en `docs/diagramas/README.md`)
- [x] Arquitectura: `arquitectura.md` (Mermaid) + `arquitectura.html` (archify) + `img/arquitectura.png`.
- [x] Flujo de reserva con disponibilidad, error 400, empalme simultáneo (409) y cancelación, más el ciclo de estados: `flujo-reserva.md` + `.html` + `img/flujo-reserva.png`.
- [x] Diagrama de tablas: el ER aprobado sin cambios, ahora también en `er-diagrama.html` + `img/er-diagrama.png`.
- [x] Endpoints con el rol que exige cada uno, CSRF, límites, formato de error y códigos HTTP: `endpoints.md`.
- [x] Bocetos de 6 pantallas en celular y escritorio: `bocetos.md` + `bocetos.html` + `img/boceto-*.png`.
- [x] Imágenes PNG listas para el reporte en `docs/diagramas/img/`.
- [x] Commit y push de cada entregable.
- [x] Diagramas y decisiones aprobados por el desarrollador (2026-11-28).

### Etapa 2: base de datos y lógica (en `back_proyecto/`)
- [x] Proyecto TS `strict` con pnpm, `README.md`, `CLAUDE.md` y `.env.example`.
- [x] PostgreSQL 18 en Docker (`docker-compose.yml`, puerto 5433) con `reservas_dev` y `reservas_test`.
- [x] Esquema Drizzle de las 6 tablas del ER, con `CHECK` de horas, estado, rol, tipo y montos (`src/db/schema.ts`).
- [x] Migraciones SQL: `0000_esquema_inicial.sql` (generada) y `0001_reservas_sin_empalme.sql` (a mano: `btree_gist` + `EXCLUDE`).
- [x] Datos demo: 2 sedes y 7 canchas (`pnpm db:seed`). Los usuarios del personal se agregan en la etapa 3.
- [x] `shared`: configuración con Zod, `ErrorApp`, `validar()` y hora de `America/Mexico_City`.
- [x] Módulo `espacios`: listar sedes con canchas y obtener una cancha.
- [x] Módulo `reservas`: disponibilidad (sin datos personales), reservar (código con hash, anticipo simulado del 50 %, 409 por `23P01`) y cancelar con código y correo (2 h antes).
- [x] Criterio de "listo" verificado con `pnpm test` (71 pruebas, todas pasan):

| Caso que pide `PLAN.md` | Prueba |
|---|---|
| Empalme parcial, total y contenido (y el 9:00–11:00 del código de ejemplo) | `reservas.crear.test.ts` › empalmes |
| Contiguas (10–12 y 12–13) | `reservas.crear.test.ts` y `db/restricciones.test.ts` |
| Horas inválidas o invertidas, fuera de horario, bloques | `reservas.validacion.test.ts` › horas |
| Fecha pasada, hora que ya empezó (hora de México, no UTC), más de 30 días | `reservas.validacion.test.ts` › fechas |
| Campos vacíos | `reservas.validacion.test.ts` › campos |
| Cancelada que libera el horario | `reservas.cancelar.test.ts`, `reservas.disponibilidad.test.ts`, `db/restricciones.test.ts` |
| Dos (y diez) solicitudes simultáneas | `reservas.crear.test.ts` › solicitudes simultáneas |

- [x] Comprobación extra: al quitar la restricción `EXCLUDE` de la base de pruebas, fallan las 7 pruebas de empalme; al restaurarla (la base de pruebas se recreó desde las migraciones), vuelven a pasar. Prueba que la base es la que impide los empalmes.
- [x] `pnpm typecheck` sin errores.

### Etapa 3: API, auth, reportes, Swagger y front mínimo
- [x] Express 5: `src/app.ts` (export por defecto, entrada en Vercel), `src/local.ts` (`pnpm dev`, puerto 4000), manejador de errores con formato común y 500 sin detalles.
- [x] Rutas públicas: `GET /api/salud`, `GET /api/sedes`, `GET /api/disponibilidad`, `POST /api/reservas`, `POST /api/reservas/cancelar`.
- [x] Módulo `auth`: login con bcryptjs (mismo 401 si falla el correo o la contraseña), sesión en `sesiones` (token con hash, 8 h) y cookie `HttpOnly; Secure; SameSite=Lax`, CSRF (token por sesión + `Origin`), límites en `limites` (login 10 cada 15 min, reservar 10 por hora, cancelar 10 cada 15 min) con la IP real, permisos por rol y sede.
- [x] Panel: `GET /api/admin/reservas` (los 3 roles, filtrado por sede) y `PATCH /api/admin/reservas/:id/cancelar` (admin y encargado, con CSRF).
- [x] Módulo `reportes`: ocupación (por cancha y por día), ingresos (anticipos simulados) y clientes frecuentes; por defecto, el mes actual.
- [x] Usuarios demo en el seed (`admin@`, `encargado@` y `consulta@reservas.example`), con contraseñas desde `DEMO_PASSWORD_*`. Ya están en la base de desarrollo (contraseñas aleatorias en `back_proyecto/.env`).
- [x] OpenAPI 3.1 desde Zod (`z.toJSONSchema`) en `/api/openapi.json` y Swagger UI en `/api/docs` (CDN con versión fija e integridad).
- [x] `front_proyecto`: Next.js 16 + Tailwind 4, reenvío de `/api/:path*` a `API_URL`, `src/proxy.ts` con la IP del visitante y el secreto, tipos generados en `src/lib/api/esquema.d.ts` y una página temporal con el aviso escolar. `pnpm build` funciona.
- [x] Probado en local **a través de la web** (`pnpm start` en :3000 → API en :4000): salud, Swagger, login con cookie, sesión, y logout con 403 sin CSRF y 204 con CSRF. La API anotó la IP que mandó la web y rechazó una IP inventada (tanto por la web como directo).
- [x] Pruebas: **126 pasan** (55 nuevas). `pnpm typecheck` sin errores en los dos proyectos.

| Criterio de "listo" (`PLAN.md` §4) | Estado |
|---|---|
| La API pasa las pruebas | ✅ 126/126 (`pnpm test` en `back_proyecto`) |
| Swagger carga en la URL pública | ✅ `https://courtify-six.vercel.app/api/docs` y por la web |
| El login funciona a través del dominio de la web | ✅ en local y en Vercel: Swagger en `courtify-b7sw.vercel.app/api/docs`, `POST /api/auth/login` → 200 y `GET /api/auth/sesion` → 200 (2026-11-29) |

### Etapa 3: primer despliegue de prueba (2026-11-29)
- [x] El equipo siguió `docs/despliegue.md`: Neon, migración y datos demo desde su terminal, y dos proyectos en Vercel con sus variables.
- [x] 2026-11-29: primer build de la API en Vercel falló con `TS2688: Cannot find type definition file for 'node'`. Causa: Vercel compila con un `tsconfig` temporal en `/tmp` que extiende el nuestro, y `types` se buscaba desde ahí. Arreglo: `typeRoots: ["./node_modules/@types"]` en `back_proyecto/tsconfig.json` (reproducido y comprobado en local). Con el arreglo, la API compila con TypeScript 7 en Vercel y las 126 pruebas siguen pasando.
- [x] 2026-11-29: API desplegada en `https://courtify-six.vercel.app`: `/api/salud` responde `{"ok":true}`, `/api/docs` y `/api/openapi.json` responden 200.
- [x] 2026-11-29: los dos proyectos de Vercel deben estar en la cuenta del **dueño del repositorio** (`marco-alejandro`); desde otra cuenta Vercel no conecta `Larcox21/Courtify` (creaba una copia con "Initial commit" y los push no le llegaban). El intento `courtify-beta` se descarta.
- [x] 2026-11-29: web desplegada en `https://courtify-b7sw.vercel.app`: `/` responde 200 (Next.js) y el reenvío funciona (`/api/salud` → `{"ok":true}`, `/api/docs` → Swagger). Swagger carga sus archivos del CDN (200). `/reservar` y `/admin` dan 404 a propósito: son de la etapa 4 en adelante.
- [x] `ORIGENES_PERMITIDOS` = `https://courtify-b7sw.vercel.app,https://courtify-six.vercel.app`. Antes de volver a desplegar, el login por la web daba 403 "Origen no permitido"; después, 401 con datos falsos y 200 con el admin.
- [x] IP real: se mandaron logins fallidos con IP falsas (por la web, `X-Forwarded-For` y `x-ip-visitante` = 203.0.113.7; directo a la API, `x-ip-visitante` = 198.51.100.9 con un secreto inventado). En Neon, `limites` solo tiene `login:<IP pública real del equipo>`. Eso confirma que la API no cree IP falsas y que el `SECRETO_REENVIO` coincide en los dos proyectos (si no coincidiera, por la web se anotaría la IP del servidor de Vercel).
- [x] Pruebas: 126/126 y `typecheck` sin errores en los dos proyectos, después del cambio del `tsconfig`.

### Etapa 4: interfaz (en `front_proyecto/`)
- [x] shadcn/ui (Radix, preset Nova) con 13 componentes; botones, campos y horarios de 44 px. Colores (verde "cancha") y tipografía solo en `globals.css`; el modo oscuro sigue al sistema.
- [x] Cliente de la API con `openapi-fetch` y los tipos generados (`src/lib/api/cliente.ts`): manda el token CSRF y convierte cualquier error, incluido "sin conexión", en un mensaje para la pantalla.
- [x] `/reservar`: sede, cancha, calendario de hoy a 30 días (hoy en México), horarios de 1 a 3 bloques seguidos (los ocupados o pasados se ven rayados), resumen con total y anticipo simulado (barra fija abajo en celular, tercera columna en laptop), datos del cliente con errores por campo, aviso de pago simulado y confirmación con el código (se muestra una vez, botón para copiarlo).
- [x] Si otra persona gana el horario mientras el cliente llena sus datos (409), regresa al paso 1 con aviso y recarga los horarios.
- [x] `/reservar/cancelar`: código + correo; si no coinciden, mensaje genérico.
- [x] `/admin`: login (mensaje genérico si falla), sesión en la cookie y token CSRF en memoria; si una llamada responde 401, vuelve al login.
- [x] Panel de reservas: atajos Hoy, Esta semana y Próximas; filtros de fechas, sede (solo admin), cancha y estado; tabla en laptop y tarjetas en celular (dos columnas en tablet); estado "pasada"; cancelar con diálogo de confirmación.
- [x] Reportes (ocupación total, por cancha y por día con una gráfica sencilla en CSS; anticipos simulados, total y por sede) y clientes frecuentes. El rol `consulta` no los ve ni tiene botón Cancelar.
- [x] Estados de carga (esqueletos), vacío y error con "Reintentar" en cada lista.
- [x] `/break-ui`: datos extremos reales (nombre de 98 caracteres, correo de 87, emoji, diacríticos, texto con `<b>`, 500 reservas). Se corrigieron 5 detalles (horario partido, cancha y sede, correos con `break-all`, columna Cliente angosta y pestaña a 320 px). El texto con HTML se muestra tal cual.
- [x] Página temporal de inicio con enlaces a reservar, cancelar y el panel (la landing es de la etapa 5).

| Criterio de "listo" (`PLAN.md` §4) | Estado |
|---|---|
| Flujo completo probado a 360, 768, 1024 y 1440 px | ✅ Con Chrome automatizado (scripts fuera del repositorio): reservar (pasos 1 y 2) sin desplazamiento horizontal en los 4 anchos; errores por campo, empalme 409, código y cancelación a 360 px; panel con admin en los 4 anchos (reservas, cancelar con diálogo, reportes y clientes); rol consulta; cerrar sesión; peor caso también a 320 px y en modo oscuro |
| Estados de carga, vacío y error | ✅ En sedes, horarios, reservas del panel, reportes y clientes |
| Pruebas existentes | ✅ 126/126 en el back; `typecheck` sin errores en los dos proyectos; `pnpm build` de la web correcto |

Notas:
- No hay pruebas automáticas del front en el repositorio (el plan solo pide Vitest + Supertest en el back). Las revisiones de pantalla se hicieron con scripts de Playwright en una carpeta temporal.
- No se revisó en un celular real ni con un lector de pantalla real; los anchos se simularon en Chrome. Conviene que el alumno lo pruebe en su celular.
- La tabla del panel junta en una celda fecha y horario, el cliente (nombre, correo y teléfono) y los montos, en lugar de una columna por dato como el boceto de 1440 px: así cabe desde 1024 px con el menú lateral.

### Etapa 5: landing, aviso de privacidad y términos (en `front_proyecto/`, con `/hallmark`)
- [x] Landing en `/` (`features/landing`): portada "Reserva tu cancha sin llamar" con **horas libres de hoy en vivo** (o de mañana si la sede ya cerró) por sede y cancha, sacadas de `/api/disponibilidad`; sedes con canchas, horario y precio sacados de `/api/sedes` (marcados "de ejemplo"); cómo se reserva (3 pasos reales); reglas del negocio; cierre con la acción de reservar; pie con enlaces.
- [x] Sin testimonios, logos, fotos de banco ni cifras inventadas: todo número sale de la base o de las reglas del sistema.
- [x] Las sedes se piden en el servidor de Next (`lib/api/servidor.ts`) y la página se regenera cada 5 min; las horas libres las pide el navegador. Si la API no responde, la landing se ve igual, sin la sección de sedes.
- [x] "Elegir hora" y "Reservar en …" abren `/reservar?cancha=ID&fecha=…` con la cancha y el día ya elegidos (se ignoran si no son válidos). Probado: `?cancha=4` abre en Liga San Andrés Cholula, Campo 1.
- [x] `/privacidad`: aviso de privacidad integral con los 6 elementos del art. 15 de la LFPDPPP vigente (DOF 20-03-2025, última reforma DOF 14-11-2025; texto revisado en <https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf>). Describe solo lo que el sistema hace de verdad: datos de clientes y del personal, IP en `limites`, hash del código y de la contraseña, cookie de sesión, proveedores (Vercel y Neon como encargados), derechos ARCO con los plazos del art. 31 y la Secretaría Anticorrupción y Buen Gobierno (arts. 2 fr. XV y 40).
- [x] Aviso de privacidad **simplificado** en el paso 2 de `/reservar` (art. 16 fr. II: se pide cuando los datos se recaban en línea).
- [x] `/terminos`: demo escolar, reglas de reserva (con las constantes del código), anticipo simulado sin tarjeta, cancelación, uso permitido y sin garantías.
- [x] Mismo sistema visual: colores y letra solo en `globals.css` (solo se tiñeron 3 blancos puros con 0.005 de croma, no se nota). Se agregaron `overflow-x: clip`, el estilo `enlace`, selección y barra de desplazamiento con los colores del tema, y movimiento reducido. El botón de shadcn ya no usa `transition-all`.
- [x] 2026-11-29: el equipo dio los datos del responsable (Marco Alejandro Ortega Ortega, Puebla, Puebla, alejandromarco163@gmail.com) y eligió el nombre **Courtify**. Están en un solo archivo, `front_proyecto/src/lib/sitio.ts`, y se usan en el aviso de privacidad, el aviso simplificado, los términos, la barra, el pie y el título de las pestañas.
- [x] `/hallmark`: `sloplint` con capturas reales. Landing: **0 FAIL** (queda un aviso descartado por escrito: la ventana de 93 palabras incluye los enlaces del pie). En las páginas legales se descartaron por escrito las reglas de portada (títulos grandes, secciones con imagen) porque son documentos largos; sí se corrigió el ancho de línea (35rem). Se corrigió un error real que encontró: en celular se veían "Cancelar una reserva" y "Personal" en el menú (`hidden` perdía contra `inline-flex`).

| Criterio de "listo" (`PLAN.md` §4) | Estado |
|---|---|
| Responsiva | ✅ Sin desplazamiento horizontal en `/`, `/privacidad` y `/terminos` a 320, 360, 768, 1024 y 1440 px (Chrome automatizado); también 1920 px en la landing. Revisado en modo claro y oscuro |
| Accesible | ✅ Con Tab, todos los enlaces y botones de la landing muestran foco visible; controles de 44 px; títulos en orden (h1 → h2 → h3); el selector de sede usa `aria-pressed`; nada depende de hover |
| Sin testimonios ni cifras inventadas | ✅ Ninguno. El único dato real que falta (cuándo se borran los datos) aparece como `[PENDIENTE: …]` visible |
| Pruebas existentes | ✅ 126/126 en el back; `typecheck` sin errores; `pnpm build` de la web correcto |

Notas:
- No se revisó en un celular real ni con lector de pantalla. Los scripts de revisión y `puppeteer-core` viven en una carpeta temporal, fuera del repositorio.
- `/reservar` a **320 px** (menos que el mínimo de 360 que pide el proyecto): el calendario de la etapa 4 mide 350 px. Antes provocaba desplazamiento horizontal; con `overflow-x: clip` ya no, pero la flecha de "mes siguiente" queda recortada unos 17 px. A 360 px y más está bien.

### Etapa 6: PWA (en `front_proyecto/`, con `/mobile-native`)
- [x] Manifiesto `src/app/manifest.ts` → `/manifest.webmanifest`: nombre Courtify, `scope: "/"`, abre en `/reservar`, `display: standalone`, colores del tema.
- [x] Iconos propios (una cancha vista desde arriba, verde del tema): 192, 512 y 512 *maskable* en `public/iconos/`, `app/apple-icon.png` (180) e `app/icon.svg` (pestaña; reemplaza el `favicon.ico` de la plantilla). Fuente en `src/pwa/iconos/*.svg`, exportados con Chrome sin instalar nada.
- [x] Service worker en TypeScript (`src/pwa/sw.ts`, con `tsconfig.sw.json` y los tipos de WebWorker), compilado con `tsc` a `public/sw.js` dentro de `pnpm build` (Vercel lo hace solo). Sin librería: Serwist evaluado y descartado (ver `PLAN.md` §7).
- [x] Qué guarda: solo `/sin-conexion` (con su CSS y JS), los iconos y `/_next/static`. **Nunca** `/api`, `/admin` ni páginas con datos. Sin conexión, cualquier página (incluido `/admin`) muestra `/sin-conexion`.
- [x] Sin conexión no se puede reservar y la app lo avisa: franja "Sin conexión" en todas las páginas (`role="status"`) y los botones de reservar y cancelar se apagan y dicen "Sin conexión"; lo escrito en el formulario no se pierde. Al volver el Internet, todo regresa solo.
- [x] Encabezados de `/sw.js` según la guía de Next.js (`no-cache`, tipo y CSP). El service worker solo se registra en producción; en `pnpm dev` se quita.
- [x] `/mobile-native` (solo lo táctil): `theme-color` claro y oscuro (color de la franja escolar), `viewport-fit=cover` con márgenes `safe-area` (cuerpo y barra fija del resumen), sin destello gris al tocar, `touch-action: manipulation`, campos de 16 px en pantallas táctiles (evita el zoom de iPhone/iPad; el zoom nunca se bloquea), `hover` del estilo `enlace` solo con mouse, `appleWebApp` para iPhone. En escritorio no cambia nada (los márgenes `safe-area` valen 0).

| Criterio de "listo" (`PLAN.md` §4) | Estado |
|---|---|
| Instalable en celular y computadora, verificada en Chrome DevTools › Application | ✅ Con Chrome automatizado (CDP, lo mismo que muestra la pestaña Application), en local (`pnpm build && next start`) **y en <https://courtify-b7sw.vercel.app>**: manifiesto sin errores, **0 errores de instalación**, service worker `activated` con alcance `/` y controlando la página |
| Sin conexión se comporta según la regla | ✅ En los dos: `/reservar`, `/admin` y `/privacidad` sin red → página "Sin conexión" con estilos; `fetch('/api/sedes')` sin red falla (no sale del caché); Cache Storage después de usar `/reservar`, `/admin`, `/admin/reportes` y `/api/sedes` → 0 entradas de `/api` o `/admin`; paso 2 de reservar y cancelar con el botón apagado sin red y encendido al volver |
| Responsiva | ✅ `/sin-conexion` sin desplazamiento horizontal a 360, 768, 1024 y 1440 px |
| Pruebas existentes | ✅ `pnpm typecheck` (web + service worker) y `pnpm build` correctos; el back no cambió (126/126 de la etapa 5) |

Notas:
- **No se instaló en un celular real.** "Instalable" se comprobó con los criterios de Chrome; falta que el alumno lo instale en su celular (Android: menú › Instalar app; iPhone: Compartir › Agregar a inicio) y en su computadora (icono de instalar en la barra de Chrome o Edge). Las reglas de `/mobile-native` (destello, zoom, muesca) solo se ven en un celular de verdad.
- La página sin conexión se guarda al instalar el service worker. Si se cambia esa página, sube `VERSION` en `src/pwa/sw.ts` para que los celulares la vuelvan a guardar.
- En esta computadora había otro servidor de Next en el puerto 3000 (no se tocó); las pruebas locales usaron el 3100. Los scripts de revisión y `puppeteer-core` viven en una carpeta temporal, fuera del repositorio.

### Etapa 7: seguridad y calidad (con `/code-review`; `/security-review` a mano)
- [x] Línea base: 126/126 pruebas y `typecheck` sin errores antes de cambiar nada.
- [x] Revisión de seguridad de todo el código. `/security-review` solo revisa cambios pendientes y el árbol estaba limpio (falló al buscar `origin/HEAD`), así que se hizo a mano con su misma lista. `pnpm audit`: web sin vulnerabilidades; API con 1 moderada solo de desarrollo (`esbuild` viejo dentro de `drizzle-kit`, no llega a producción).
- [x] Sin secretos en el historial de Git (solo los `.env.example`).
- [x] 5 hallazgos de seguridad corregidos (S1–S5): encabezados de seguridad en la web (CSP, anti-iframe) y en la API (`helmet`; Swagger arranca desde `/api/docs/iniciar.js`), límites por bloque /64 en IPv6, `no-store` en panel y sesión, y tope de 20 reservas por día por IP.
- [x] `/code-review high` de `back_proyecto/src` y `front_proyecto/src`: 10 hallazgos; 8 corregidos y 2 documentados (`/api/salud` sin repositorio; el proxy solo es seguro en Vercel). Detalle en `docs/seguridad.md` §2.
- [x] `back_proyecto/src/seguridad.test.ts`: inyección SQL, fraude en el pago simulado y XSS.
- [x] `docs/seguridad.md`: tabla de 17 amenazas → cómo la evitamos → dónde está → qué prueba lo demuestra; hallazgos y riesgos aceptados.
- [x] `CLAUDE.md` de `back_proyecto` y `front_proyecto` con las reglas nuevas (CSP, `grupoDeIp`, excepción de `/api/salud`).

| Criterio de "listo" (`PLAN.md` §4) | Estado |
|---|---|
| Hallazgos corregidos | ✅ S1–S5 y 8 de `/code-review`, cada uno con su prueba. Las de IPv6 y tope diario se comprobaron quitando el arreglo: sin él, fallan |
| Tabla "amenaza → cómo la evitamos" (inyección SQL, robo de contraseñas, fraude en pagos, spam, CSRF, XSS) | ✅ `docs/seguridad.md` (esas 6 y 11 más) |
| Pruebas existentes | ✅ **145/145** en el back (19 nuevas); `typecheck` sin errores en los dos proyectos; `pnpm build` de la web correcto |
| Nada se rompió | ✅ Chrome en local: páginas sin violaciones de CSP, horarios, login del panel, Swagger (13 rutas), iframe de `/admin` bloqueado, fechas imposibles en la URL, cerrar sesión sin red, sin desplazamiento horizontal a 360/768/1024/1440. **En Vercel** (`76c2d6c`): encabezados en la web y en la API, `no-store` en la sesión, Swagger en los dos dominios, páginas sin violaciones de CSP, service worker activo y 0 errores de instalación |

Notas:
- En producción no se probó el login del panel (la contraseña de Neon no está en esta computadora). En local sí funciona con la CSP; conviene que el equipo entre una vez a <https://courtify-b7sw.vercel.app/admin>.
- Para la prueba local se usó una API temporal en el puerto 4100 con `ORIGENES_PERMITIDOS=http://localhost:3200` (variable de la terminal, sin tocar el `.env`). El login por `localhost:3200` con la API normal da 403 "Origen no permitido": es la revisión de `Origin` funcionando.
- Los scripts de Chrome y `puppeteer-core` viven en una carpeta temporal, fuera del repositorio.

## Pendiente

- [ ] Aprobación de la etapa 7 por el equipo. Después, etapa 8 (despliegue final; ver `PLAN.md`).
- [ ] [PENDIENTE: el alumno instala Courtify en su celular y en su computadora y lo prueba en modo avión]
- [ ] (Opcional, de la etapa 4) Ajustar el calendario de `/reservar` para que quepa completo a 320 px.
- [x] 2026-11-29: se borraron de la base de **desarrollo** (Docker) las 490 reservas "Cliente de carga". Quedan 15 reservas de prueba, entre ellas las 7 "peor caso" (sirven para volver a probar el panel con datos extremos). Neon (producción) no se tocó.

## Pendientes para el alumno o la maestra

- [PENDIENTE: confirmar con la maestra que se permite usar nuestro stack y su base de datos]
- [PENDIENTE: el alumno documenta, con sus propias notas, la visita a La Bombonera y a la Liga San Andrés Cholula (cómo reservan hoy y qué problemas tienen). Cuenta como visita al sector productivo. No se debe inventar su contenido]
- [PENDIENTE: el alumno confirma con los dueños los datos reales que quieran usar (nombres de canchas, horario, precios); mientras tanto se usan datos de ejemplo]
- [PENDIENTE: el alumno muestra el sistema terminado al dueño del negocio y documenta su opinión]
- [PENDIENTE: la rúbrica pide un cronograma en la Planeación; el equipo lo llena en el reporte (etapa 9)]
- [PENDIENTE: cuándo se borran los datos de la demo (por ejemplo, al terminar el semestre), para la sección "Cuánto tiempo los guardamos"]
- [PENDIENTE: confirmar con La Bombonera y la Liga San Andrés Cholula que se puede usar su nombre en la demo pública]

## Decisiones

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-11-28 | Stack: TypeScript, Next.js + shadcn/ui, Express, Zod + OpenAPI, PostgreSQL + Drizzle, Vitest + Supertest, Vercel Hobby | Lo decidió el equipo (ver `CLAUDE.md`) |
| 2026-11-28 | Se mantiene la estructura base de carpetas; solo se detalla qué va dentro de cada una | No hubo razón para cambiarla |
| 2026-11-28 | Dos sedes: La Bombonera (3 canchas F7) y Liga San Andrés Cholula (4 campos F11) → tabla `sedes` | Respuesta del equipo |
| 2026-11-28 | 3 roles: `admin` global, `encargado` y `consulta` por sede | Respuesta del equipo (máximo 3 roles) |
| 2026-11-28 | PostgreSQL en Docker para desarrollo y pruebas (visible en pgAdmin); Neon en producción | Respuesta del equipo; Neon sigue siendo el hosting gratuito |
| 2026-11-28 | Sin cronograma ni reparto de tareas en el plan; sin máquina virtual | Respuesta del equipo |
| 2026-11-28 | Horas en minutos, dinero en centavos, código de reserva con hash, clientes frecuentes por consulta, sesiones y límites en la base, service worker sin librería (Serwist se evalúa en E6) | Aprobado con el plan (`PLAN.md` §7 y §8) |
| 2026-11-28 | Se actualiza `PLAN.md` en lugar de crear un `PLAN2.md` | Una sola fuente de verdad para las sesiones nuevas |
| 2026-11-28 | Los diagramas se revisan en GitHub: push después de cada commit con diagramas | La vista previa de VS Code parpadea con Mermaid |
| 2026-11-28 | Cada diagrama en dos formatos: Mermaid en `.md` (GitHub) y HTML de archify con fuente en `fuentes/*.json` (exportable); PNG en `img/` | Revisión en GitHub e imágenes para el reporte |
| 2026-11-28 | Los recibos técnicos de archify y `.impeccable/` no se suben (`.gitignore`) | Se regeneran; no aportan al repositorio |
| 2026-11-28 | Endpoints (`endpoints.md`): 5 públicos, 3 de sesión, 5 del panel y 2 de documentación. Cancelar del cliente es `POST /api/reservas/cancelar` (código + correo en el cuerpo, no en la URL) | Etapa 1 |
| 2026-11-28 | **Confirmado:** el rol `consulta` ve reservas de su sede, pero no cancela ni ve reportes | Etapa 1; el ER dice "solo ver horarios y reservas" |
| 2026-11-28 | **Confirmado:** el personal (admin o encargado) puede cancelar cualquier reserva activa de su sede sin la regla de 2 horas, que aplica solo al cliente | Etapa 1 |
| 2026-11-28 | **Confirmado:** no hay alta ni edición de usuarios ni de canchas desde el panel; se crean con el seed y las contraseñas iniciales vienen de variables de entorno | Etapa 1; no lo pide el documento |
| 2026-11-28 | Una reserva cuya fecha ya pasó sigue `activa` en la base; el panel la muestra como "pasada" | Etapa 1; evita un tercer estado |
| 2026-11-28 | Se agrega `GET /api/salud` para comprobar la API y la base al desplegar | Etapa 1 |
| 2026-11-28 | Postgres de Docker en el puerto **5433** | El 5432 ya lo usa un PostgreSQL 18 instalado en Windows |
| 2026-11-28 | Driver `pg`; Drizzle estable 0.45 (no la 1.0 `rc`); TypeScript 7; sin `dotenv` (Node 24 lee `.env`) | Etapa 2; ver `PLAN.md` §7 |
| 2026-11-28 | Las columnas usan los nombres del ER en `snake_case`, también en el código | Un solo nombre para cada dato en la base, la API y el reporte |
| 2026-11-28 | El controlador (E3) valida con Zod y el servicio recibe datos ya validados; los servicios reciben `instante` ("ahora") para poder probarlos con una hora fija | Etapa 2 |
| 2026-11-28 | Código de reserva de 8 caracteres (`XXXX-XXXX`, sin 0/O/1/I), guardado como SHA-256; se acepta en minúsculas y sin guion | Etapa 2; el código solo sirve junto con el correo y con límite de intentos (E3) |
| 2026-11-28 | Una reserva debe empezar en un bloque exacto desde la apertura (8:00, 9:00…) y durar de 1 a 3 bloques | Etapa 2, según §10 del plan |
| 2026-11-28 | Precio de ejemplo de fútbol 11: $900 MXN/h; direcciones marcadas "de ejemplo" | `PLAN.md` §10 dejaba el precio al seed |
| 2026-11-28 | `CHECK` extra: el admin no tiene sede y encargado/consulta sí; `cancelada_en` existe solo si está cancelada; anticipo ≤ total | Etapa 2; refuerza el ER aprobado sin cambiar sus tablas ni columnas |
| 2026-11-28 | Hash con `bcryptjs` (costo 10; 4 en las pruebas), no `argon2` | Etapa 3: JavaScript puro, sin compilar código nativo en Windows ni en Vercel |
| 2026-11-28 | OpenAPI con `z.toJSONSchema` de Zod 4, sin `zod-to-openapi`. Cada módulo describe sus rutas en `*.docs.ts`; los esquemas de **respuesta** también son Zod y las pruebas validan las respuestas reales contra ellos | Etapa 3: una dependencia menos; Swagger y los tipos del front no se desfasan |
| 2026-11-28 | Los middlewares de sesión, rol, CSRF y límites viven en el módulo `auth` (se usan por su `index.ts`), no en `shared` | Etapa 3: consultan `sesiones` y `limites`, y solo un repositorio puede consultar la base |
| 2026-11-28 | Límites por IP: login 10 cada 15 min, reservar 10 por hora y cancelar 10 cada 15 min (ventana fija en la tabla `limites`) | Etapa 3: valores iniciales; se revisan en la E7 |
| 2026-11-28 | Sesión de 8 h: token aleatorio en la cookie y su SHA-256 en la base; el token CSRF se guarda en `sesiones.csrf_token` | Etapa 3, según el ER |
| 2026-11-28 | El `Origin`, si viene, debe estar en `ORIGENES_PERMITIDOS` (login, logout y cambios del panel); el token CSRF se exige en el logout y al cancelar desde el panel | Etapa 3, según `endpoints.md` |
| 2026-11-28 | IP real: la web manda `x-ip-visitante` + `x-reenvio-secreto` desde `src/proxy.ts` y la API solo la cree con el secreto. Sin secreto: `x-forwarded-for` en Vercel; en local, la dirección de la conexión | Etapa 3; `PLAN.md` §8 |
| 2026-11-28 | Usuarios demo con correos `@reservas.example` (dominio reservado) | Etapa 3: datos ficticios que no son de nadie |
| 2026-11-28 | Reportes sin fechas = mes actual en México, con un máximo de 366 días. El panel lista como máximo 500 reservas | Etapa 3 |
| 2026-11-28 | Front con TypeScript 5.9 (el back sigue en 7), sin `cacheComponents` ni ESLint de la plantilla | Etapa 3: Next.js compila con la API clásica de TypeScript; menos piezas que explicar |
| 2026-11-29 | `typeRoots` explícito en el `tsconfig` del back | Vercel extiende nuestro `tsconfig` desde `/tmp`; sin esto no encuentra `@types/node` |
| 2026-11-28 | `src/lib/api/esquema.d.ts` (generado) se sube a Git | Etapa 3: Vercel compila la web sin tener que levantar la API |
| 2026-11-28 | shadcn/ui se instala en la etapa 4 | En la etapa 3 no hay pantallas que lo usen |
| 2026-11-29 | shadcn/ui con Radix y preset Nova; se quitan `next-themes` y `date-fns` que agregó sin usarse | Etapa 4: menos dependencias; el tema sigue al sistema |
| 2026-11-29 | Botones, campos, días del calendario y horarios de 44 px (40 px los días en laptop, donde hay tres columnas) | Etapa 4: regla de diseño táctil de los bocetos |
| 2026-11-29 | `openapi-fetch` + función `pedir()` que convierte todo en un `Resultado` (datos o error con mensaje) | Etapa 4: cada pantalla maneja igual los errores, incluido sin conexión |
| 2026-11-29 | El token CSRF se guarda solo en memoria; al recargar se vuelve a pedir con `GET /api/auth/sesion` | Etapa 4: no se guarda en `localStorage` |
| 2026-11-29 | Elegir horario: el primer toque elige un bloque; tocar otro más adelante o atrás extiende la reserva si todo lo de en medio está libre y no pasa de 3 bloques | Etapa 4: se explica fácil y respeta las reglas del negocio |
| 2026-11-29 | Los bloques que ya empezaron dicen "no disponible" (no "ocupado") | Etapa 4: la API los marca `libre: false` igual que los reservados; decir "ocupado" sería falso |
| 2026-11-29 | Gráfica de ocupación por día con barras de CSS, sin librería | Etapa 4: es el opcional "nivel wow"; salió barato y sin dependencias |
| 2026-11-29 | El panel abre en "Próximas" + "Activas"; reportes y clientes en "Este mes" | Etapa 4: lo que el encargado necesita al llegar |

| 2026-11-29 | Etapa 5 con el sistema visual existente (`globals.css`) en lugar de un tema nuevo de Hallmark | El `CLAUDE.md` pide el mismo sistema visual y los colores en un solo lugar |
| 2026-11-29 | La "imagen" de la portada son las horas libres reales, no fotos de banco | Fotos genéricas harían pensar que son las sedes reales |
| 2026-11-29 | Nombre visible **Courtify** (también en el título de las pestañas: "Página \| Courtify") | Lo decidió el equipo; se cambia en `front_proyecto/src/lib/sitio.ts` |
| 2026-11-29 | El domicilio del aviso de privacidad es "Puebla, Puebla" | Lo decidió el responsable; el art. 15 pide un domicilio y se puede detallar después en `lib/sitio.ts` |
| 2026-11-29 | Aviso de privacidad según la LFPDPPP de 2025 (no la de 2010) | La ley de 2010 se abrogó; la autoridad ahora es la Secretaría Anticorrupción y Buen Gobierno |
| 2026-11-29 | Los datos que faltan del responsable se ven en la página como `[PENDIENTE: …]` | Regla de honestidad: no se inventan nombre, domicilio ni correo |
| 2026-11-29 | Service worker propio en TypeScript, sin Serwist | Etapa 6: Serwist pide 3 paquetes y esbuild; lo nuestro son ~100 líneas que se pueden explicar |
| 2026-11-29 | El service worker no guarda páginas, solo `/sin-conexion`, iconos y `/_next/static` | Etapa 6: los horarios cambian todo el tiempo y no se deben guardar datos personales; mostrar horarios viejos sin conexión engañaría al cliente |
| 2026-11-29 | La app instalada abre en `/reservar`; el alcance es `/` | Etapa 6: lo que el cliente quiere al abrirla es reservar; con alcance `/` la landing, las legales y el panel también abren dentro de la app |
| 2026-11-29 | Detector de conexión propio (`useEnLinea`, eventos `online`/`offline`), no `useOffline` de Next | Etapa 6: el de Next es experimental y pide activar una bandera; el nuestro son 20 líneas |
| 2026-11-29 | Barra del sistema del color de la franja "proyecto escolar" (claro y oscuro); colores en hex en `src/pwa/colores.ts` | Etapa 6: el manifiesto y `theme-color` no aceptan variables CSS; son los mismos colores de `globals.css` |
| 2026-11-29 | `helmet` 8.3.0 en la API, con CSP propia (scripts de la API y de jsDelivr), sin `upgrade-insecure-requests` | Etapa 7: ya estaba previsto en `PLAN.md` §7; esa directiva rompería Swagger en `http://localhost` y en Vercel todo es HTTPS |
| 2026-11-29 | CSP de la web "sin nonces" (con `'unsafe-inline'`) en `next.config.ts` | Etapa 7: con nonces todas las páginas serían dinámicas; la defensa principal contra XSS es React |
| 2026-11-29 | Límites: en IPv6 se cuenta por bloque /64; reservar tiene un segundo tope de 20 por día. Login sigue por IP (sin bloqueo por cuenta) | Etapa 7: revisión de los valores iniciales de la E3. Bloquear la cuenta dejaría a cualquiera dejar al admin fuera |
| 2026-11-29 | El proxy de la web no se condicionó a `VERCEL=1`; se documentó que solo es seguro en Vercel | Etapa 7: si esa variable no llegara al proxy, se apagaría sin aviso el reenvío de la IP real en producción |

## Cómo ejecutar

Ver `back_proyecto/README.md` y `front_proyecto/README.md`. Resumen:

```bash
# API (terminal 1)
cd back_proyecto
pnpm install
cp .env.example .env    # ya existe un .env local (no se sube a Git)
pnpm db:up && pnpm db:migrate && pnpm db:seed
pnpm test
pnpm dev                # http://localhost:4000/api/docs

# Web (terminal 2)
cd front_proyecto
pnpm install
cp .env.example .env.local   # ya existe uno local, con el mismo SECRETO_REENVIO que el back
pnpm dev                     # http://localhost:3000 (reenvía /api a la API)
```

Contraseñas demo locales: `DEMO_PASSWORD_*` en `back_proyecto/.env`. Si cambia un esquema del back: con la API corriendo, `pnpm api:tipos` en el front. Despliegue: `docs/despliegue.md`.

pgAdmin: `localhost:5433`, usuario y contraseña del `.env`. Si una terminal no encuentra `docker`, hay que abrir una nueva (se abrió antes de instalar Docker Desktop).

## Siguiente paso exacto

1. El equipo lee `docs/seguridad.md`, entra una vez al panel en <https://courtify-b7sw.vercel.app/admin> (para confirmar el login en producción con los encabezados nuevos) y aprueba la etapa 7.
2. Siguen pendientes: instalar la app en un celular real y decidir cuándo se borran los datos de la demo (único `[PENDIENTE]` del aviso de privacidad).
3. En una sesión nueva (después de `/clear`): *Lee CLAUDE.md, PLAN.md y PROGRESO.md y haz la etapa 8.*
4. Cada `git push` a `main` vuelve a desplegar los dos proyectos de Vercel; en GitHub se ve el estado de cada uno (`Vercel – courtify-b7sw` y `Vercel`).
