# PROGRESO

> Léelo al iniciar cada sesión, junto con `CLAUDE.md` y `PLAN.md`.

## Etapa actual

**Etapa 1 (diseño) TERMINADA el 2026-11-28, pendiente de aprobación del desarrollador.** Todavía no hay código de la aplicación. Siguiente: revisar los diagramas en GitHub y, con la aprobación, la **etapa 2**.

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

## Pendiente

### Etapa 1
- [ ] Aprobación del desarrollador: revisar en GitHub `docs/diagramas/` (los Mermaid se dibujan ahí; los `.html` se descargan y se abren en el navegador). Revisar sobre todo las decisiones nuevas marcadas como "por confirmar" en la tabla de decisiones.

### Etapa 2 (no empezar sin aprobación)
- [ ] `back_proyecto` + Docker + base de datos + módulos `espacios` y `reservas` (ver `PLAN.md` §4).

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
| 2026-11-28 | **Por confirmar:** el rol `consulta` ve reservas de su sede, pero no cancela ni ve reportes | Etapa 1; el ER dice "solo ver horarios y reservas" |
| 2026-11-28 | **Por confirmar:** el personal (admin o encargado) puede cancelar cualquier reserva activa de su sede sin la regla de 2 horas, que aplica solo al cliente | Etapa 1 |
| 2026-11-28 | **Por confirmar:** no hay alta ni edición de usuarios ni de canchas desde el panel; se crean con el seed y las contraseñas iniciales vienen de variables de entorno | Etapa 1; no lo pide el documento |
| 2026-11-28 | Una reserva cuya fecha ya pasó sigue `activa` en la base; el panel la muestra como "pasada" | Etapa 1; evita un tercer estado |
| 2026-11-28 | Se agrega `GET /api/salud` para comprobar la API y la base al desplegar | Etapa 1 |

## Cómo ejecutar

Todavía no hay código. Se documentará en el `README.md` de cada carpeta a partir de la etapa 2.

Docker Desktop ya está instalado. Si una terminal que se abrió antes de instalarlo no encuentra `docker`, hay que abrir una nueva.

## Siguiente paso exacto

1. El desarrollador revisa `docs/diagramas/` en GitHub y responde las decisiones "por confirmar".
2. Si hay cambios, se editan las fuentes (ver `docs/diagramas/README.md`) en la misma etapa 1.
3. Con la aprobación, hacer `/clear` y pegar:

```
Lee CLAUDE.md, PLAN.md y PROGRESO.md y revisa el estado real del repositorio. Ejecuta solo la Etapa 2. Muéstrame primero el plan corto. Al terminar, verifica el criterio de "listo", actualiza PROGRESO.md, haz commit, explícame qué hiciste y detente.
```
