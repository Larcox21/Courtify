# PROGRESO

> Léelo al iniciar cada sesión, junto con `CLAUDE.md` y `PLAN.md`.

## Etapa actual

**Etapa 2 (base de datos y lógica) TERMINADA el 2026-11-28, pendiente de aprobación.** Existe `back_proyecto` con la base, las migraciones, los datos demo y la lógica de `espacios` y `reservas`; 71 pruebas pasan. Todavía no hay rutas HTTP ni `front_proyecto`. Siguiente: **Etapa 3**, sin empezar.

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

## Pendiente

### Etapa 3 (no empezada)
- [ ] API Express (rutas y controladores de `espacios` y `reservas`), manejador de errores que convierte `ErrorApp` en `{ error: { codigo, mensaje } }`.
- [ ] Módulo `auth` (usuarios del seed con contraseñas de variables de entorno, sesión, CSRF, límites) y módulo `reportes`.
- [ ] Swagger desde los esquemas Zod, `front_proyecto` mínimo con el reenvío de `/api` y primer despliegue de prueba (ver `PLAN.md` §4).

## Pendientes para el alumno o la maestra

- [PENDIENTE: confirmar con la maestra que se permite usar nuestro stack y su base de datos]
- [PENDIENTE: el alumno documenta, con sus propias notas, la visita a La Bombonera y a la Liga San Andrés Cholula (cómo reservan hoy y qué problemas tienen). Cuenta como visita al sector productivo. No se debe inventar su contenido]
- [PENDIENTE: el alumno confirma con los dueños los datos reales que quieran usar (nombres de canchas, horario, precios); mientras tanto se usan datos de ejemplo]
- [PENDIENTE: el alumno muestra el sistema terminado al dueño del negocio y documenta su opinión]
- [PENDIENTE: la rúbrica pide un cronograma en la Planeación; el equipo lo llena en el reporte (etapa 9)]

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

## Cómo ejecutar

Ver `back_proyecto/README.md`. Resumen:

```bash
cd back_proyecto
pnpm install
cp .env.example .env    # cambiar la contraseña (ya existe un .env local, no se sube a Git)
pnpm db:up && pnpm db:migrate && pnpm db:seed
pnpm test
```

pgAdmin: `localhost:5433`, usuario y contraseña del `.env`. Si una terminal no encuentra `docker`, hay que abrir una nueva (se abrió antes de instalar Docker Desktop).

## Siguiente paso exacto

1. El desarrollador revisa y aprueba la etapa 2 (código en `back_proyecto/`, pruebas con `pnpm test`).
2. Hacer `/clear` y pegar:

```
Lee CLAUDE.md, PLAN.md y PROGRESO.md y revisa el estado real del repositorio. Ejecuta solo la Etapa 3. Muéstrame primero el plan corto. Al terminar, verifica el criterio de "listo", actualiza PROGRESO.md, haz commit, explícame qué hiciste y detente.
```
