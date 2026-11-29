# PROGRESO

> Léelo al iniciar cada sesión, junto con `CLAUDE.md` y `PLAN.md`.

## Etapa actual

**Etapa 0 TERMINADA y aprobada (2026-11-28).** Siguiente: **Etapa 1, diseño**, todavía sin empezar.

## Hecho

### Etapa 0: plan
- [x] Leer el documento de la maestra (solo el Proyecto 2, las secciones generales y la rúbrica).
- [x] `CLAUDE.md` con las reglas del proyecto y la forma de trabajar por sesiones.
- [x] `PLAN.md`: requisitos, matriz de cobertura, etapas, estructura, módulos, orden de construcción, dependencias, riesgos, GitHub y respuestas del equipo (§10). Aprobado.
- [x] `PROGRESO.md` y `.gitignore`.
- [x] Repositorio en la rama `main`, publicado en GitHub (`origin/main`).
- [x] Diagrama entidad-relación aprobado en `docs/diagramas/er-diagrama.md` (6 tablas, hecho con `/diagram` a pedido del desarrollador).
- [x] Docker Desktop instalado y funcionando (Docker 29.9.3, Compose v5.7.1).

## Pendiente

### Etapa 1: diseño (en `docs/diagramas/`, con `/archify`)
- [ ] Diagrama de arquitectura: `front_proyecto`, `back_proyecto`, base de datos (Docker en local, Neon en producción) y los módulos de cada uno.
- [ ] Flujo de reserva: incluye empalme, error y cancelación.
- [ ] Diagrama de tablas: partir del ER aprobado (`er-diagrama.md`), sin rediseñarlo.
- [ ] Lista de endpoints, con el rol que exige cada uno (`admin`, `encargado`, `consulta` o público).
- [ ] Bocetos de pantallas en celular y escritorio.
- [ ] Versión exportable a imagen para el reporte.
- [ ] Aprobación del desarrollador (revisa en GitHub, así que hay que hacer push).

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

## Cómo ejecutar

Todavía no hay código. Se documentará en el `README.md` de cada carpeta a partir de la etapa 2.

Docker Desktop ya está instalado. Si una terminal que se abrió antes de instalarlo no encuentra `docker`, hay que abrir una nueva.

## Siguiente paso exacto

Hacer `/clear` y pegar:

```
Lee CLAUDE.md, PLAN.md y PROGRESO.md y revisa el estado real del repositorio. Ejecuta solo la Etapa 1. Muéstrame primero el plan corto. Al terminar, verifica el criterio de "listo", actualiza PROGRESO.md, haz commit, explícame qué hiciste y detente.
```
