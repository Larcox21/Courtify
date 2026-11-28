# PROGRESO

> Léelo al iniciar cada sesión, junto con `CLAUDE.md` y `PLAN.md`.

## Etapa actual

**Etapa 0, plan.** Borrador listo, **en espera de aprobación** y de las respuestas a las preguntas abiertas.

## Hecho

- [x] Leer el documento de la maestra (solo el Proyecto 2, las secciones generales y la rúbrica).
- [x] `CLAUDE.md` con las reglas del proyecto.
- [x] `PLAN.md`: requisitos, matriz de cobertura, etapas, estructura, módulos, orden de construcción, dependencias, riesgos y pasos para GitHub.
- [x] `PROGRESO.md` y `.gitignore`.
- [x] `git init` (rama `main`) y primer commit.

## Pendiente de esta etapa

- [ ] Que el desarrollador apruebe el plan.
- [ ] Respuestas a las preguntas abiertas (tipo de espacio, negocio, espacios, horario, bloques, precios, anticipo, fecha de entrega, integrantes, máquina virtual, cuenta de GitHub). Mientras tanto rigen los supuestos de `PLAN.md` §10.
- [ ] Ajustar `PLAN.md` con esas respuestas y hacer commit.
- [ ] Subir el repositorio a GitHub (`PLAN.md` §9).

## Pendientes para el alumno o la maestra

- [PENDIENTE: confirmar con la maestra que se permite usar nuestro stack y su base de datos]
- [PENDIENTE: confirmar con la maestra si pide la práctica de máquina virtual u otra práctica en especial]
- [PENDIENTE: el alumno visita un negocio real (cancha o salón) y entrevista al dueño: cómo reserva hoy y qué problemas tiene. Cuenta como visita al sector productivo]
- [PENDIENTE: el alumno muestra el sistema terminado al dueño del negocio y documenta su opinión]
- [PENDIENTE: definir el cronograma y el reparto de tareas con los integrantes reales del equipo]

## Decisiones

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-11-28 | Stack: TypeScript, Next.js + shadcn/ui, Express, Zod + OpenAPI, Neon + Drizzle, Vitest + Supertest, Vercel Hobby | Lo decidió el equipo (ver `CLAUDE.md`) |
| 2026-11-28 | Se mantiene la estructura base de carpetas; solo se detalla qué va dentro de cada una | No hubo razón para cambiarla |
| 2026-11-28 | Propuestas en revisión: horas en minutos, dinero en centavos, código de reserva con hash, clientes frecuentes por consulta, sesiones y límites en la base, service worker sin librería | Ver `PLAN.md` §7 y §8 |

## Cómo ejecutar

Todavía no hay código. Se documentará en el `README.md` de cada carpeta a partir de la etapa 2.

## Siguiente paso exacto

1. El desarrollador revisa `PLAN.md`, responde las preguntas y aprueba o pide cambios.
2. Se ajusta `PLAN.md` con las respuestas y se hace commit.
3. En una sesión nueva: ejecutar la **Etapa 1 (diseño)** con `/archify`.
