# PROGRESO

> Léelo al iniciar cada sesión, junto con `CLAUDE.md` y `PLAN.md`.

## Etapa actual

**Etapa 0, plan.** Preguntas respondidas y diagrama entidad-relación propuesto. **En espera de la aprobación final** del plan y del diagrama.

## Hecho

- [x] Leer el documento de la maestra (solo el Proyecto 2, las secciones generales y la rúbrica).
- [x] `CLAUDE.md` con las reglas del proyecto.
- [x] `PLAN.md`: requisitos, matriz de cobertura, etapas, estructura, módulos, orden de construcción, dependencias, riesgos y pasos para GitHub.
- [x] `PROGRESO.md` y `.gitignore`.
- [x] `git init` (rama `main`) y commits. El remoto `origin` ya está enlazado (lo hizo el desarrollador).
- [x] Respuestas del equipo anotadas en `PLAN.md` §10 (sedes, roles, Docker, anticipación y cancelación).
- [x] Diagrama entidad-relación propuesto en `docs/diagramas/er-diagrama.md` (6 tablas; lo pidió el desarrollador antes de la etapa 1, con `/diagram`).

## Pendiente de esta etapa

- [ ] Que el desarrollador apruebe el plan y el diagrama entidad-relación.
- [x] Primer push a `origin/main` (lo hizo el desarrollador; verificado el 2026-11-28). Los diagramas se revisan en GitHub, porque la vista previa de VS Code parpadea con Mermaid.

## Pendientes para el alumno o la maestra

- [PENDIENTE: confirmar con la maestra que se permite usar nuestro stack y su base de datos]
- [PENDIENTE: el alumno documenta, con sus propias notas, la visita a La Bombonera y a la Liga San Andrés Cholula (cómo reservan hoy y qué problemas tienen). Cuenta como visita al sector productivo. No se debe inventar su contenido]
- [PENDIENTE: el alumno confirma con los dueños los datos reales que quieran usar (nombres de canchas, horario, precios); mientras tanto se usan datos de ejemplo]
- [PENDIENTE: el alumno muestra el sistema terminado al dueño del negocio y documenta su opinión]

## Decisiones

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-11-28 | Stack: TypeScript, Next.js + shadcn/ui, Express, Zod + OpenAPI, PostgreSQL + Drizzle, Vitest + Supertest, Vercel Hobby | Lo decidió el equipo (ver `CLAUDE.md`) |
| 2026-11-28 | Se mantiene la estructura base de carpetas; solo se detalla qué va dentro de cada una | No hubo razón para cambiarla |
| 2026-11-28 | Dos sedes reales: La Bombonera (3 canchas F7) y Liga San Andrés Cholula (4 campos F11) → tabla `sedes` | Respuesta del equipo |
| 2026-11-28 | 3 roles: `admin` global, `encargado` y `consulta` por sede | Respuesta del equipo (máximo 3 roles) |
| 2026-11-28 | PostgreSQL en Docker para desarrollo y pruebas (visible en pgAdmin); Neon en producción | Respuesta del equipo; Neon sigue siendo el hosting gratuito |
| 2026-11-28 | Sin cronograma ni reparto de tareas en el plan; sin máquina virtual | Respuesta del equipo |
| 2026-11-28 | Propuestas en revisión: horas en minutos, dinero en centavos, código de reserva con hash, clientes frecuentes por consulta, sesiones y límites en la base, service worker sin librería | Ver `PLAN.md` §7 y §8 |

## Cómo ejecutar

Todavía no hay código. Se documentará en el `README.md` de cada carpeta a partir de la etapa 2.

Docker Desktop está instalado (Docker 29.9.3, Compose v5.7.1, servicio corriendo; revisado el 2026-11-28). Si una terminal abierta antes de instalarlo no encuentra `docker`, hay que abrir una nueva.

## Siguiente paso exacto

1. El desarrollador aprueba `PLAN.md` y `docs/diagramas/er-diagrama.md`, o pide cambios.
2. En una sesión nueva: ejecutar la **Etapa 1 (diseño)** con `/archify`, partiendo del diagrama entidad-relación ya propuesto.
