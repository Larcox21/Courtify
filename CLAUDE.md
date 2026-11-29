# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Contexto

Proyecto escolar de Introducción a las TIC (TIP-1017, Instituto Tecnológico de Puebla): **Proyecto 2, página web de reservaciones de canchas o salones**. El documento de la maestra está en `docs/Proyectos_Introduccion_a_las_TICs.docx`.

- Solo aplica el **Proyecto 2**, las secciones generales (estructura por fases, evidencias, prácticas y consejos finales) y la rúbrica. **Ignora por completo los proyectos 1, 3, 4 y 5**: no aparecen en el plan, los diagramas, el código ni el reporte.
- El proyecto es de un alumno que lo expone y lo defiende; lo apoya un desarrollador. El código debe ser **simple y legible**. Al cerrar cada etapa, explica en lenguaje sencillo qué hiciste y por qué, de forma que el alumno lo entienda.
- Archivos de control: `PLAN.md` (etapas, matriz de requisitos, módulos, decisiones) y `PROGRESO.md` (estado actual, pendientes y siguiente paso). **Léelos al iniciar cada sesión.** El prompt original está en `docs/prompt-v3-typescript-reservaciones.md`.

## Sesiones (una por etapa)

Cada etapa se trabaja en una sesión nueva (después de `/clear`). Al empezar:

1. Lee `CLAUDE.md`, `PLAN.md` y `PROGRESO.md` y revisa el estado real del repositorio (`git status`, `git log`).
2. Ejecuta **solo** la etapa que te pidan. Muestra primero el plan corto.
3. Al terminar: verifica el criterio de "listo", actualiza `PROGRESO.md`, haz commit y push, explica en lenguaje sencillo qué hiciste y detente.

Si una sesión se cortó a media etapa: revisa `git status` y los últimos commits, corre las pruebas y reporta qué quedó incompleto **antes** de continuar.

Los diagramas Mermaid se revisan en GitHub (la vista previa de VS Code parpadea), así que haz push después de cada commit con diagramas.

## Forma de trabajar

- **Plan primero, código después.** No escribas código de la aplicación hasta que estén aprobados el plan (etapa 0) y los diagramas (etapa 1).
- **Una sola etapa por sesión.** Al terminarla, detente y espera aprobación. No adelantes trabajo de la siguiente.
- Antes de cada etapa, muestra un plan corto con los archivos que vas a crear o cambiar.
- Trabaja en tareas pequeñas y haz un commit por cada una que funcione.
- Una etapa está terminada solo si cumple su criterio de "listo" (ver `PLAN.md`), las pruebas existentes pasan, `PROGRESO.md` está actualizado y hay commit.
- Actualiza `PROGRESO.md` **durante** la etapa, no solo al final. Debe permitir retomar el trabajo desde una sesión nueva: etapa actual, lo hecho, lo pendiente, las decisiones, cómo ejecutar y el siguiente paso exacto.
- Si la etapa resulta demasiado grande o queda poco contexto, divídela, deja el proyecto funcionando y anota dónde quedaste.
- Usa las skills solo en la etapa donde `PLAN.md` las indica. Si alguna no está disponible, avisa y sigue sin ella.
- Cada carpeta nueva (`back_proyecto`, `front_proyecto`) lleva su propio `CLAUDE.md` corto con sus reglas y comandos.
- Consulta la documentación oficial antes de configurar cada herramienta. Usa versiones estables actuales y pnpm. Usa pocas dependencias y justifica cada una en `PLAN.md`.

## Stack (fijo, decidido por el equipo)

Las herramientas y el código de ejemplo del documento (Python, Flask, SQLite) **no aplican**. Del documento se toman los requisitos, los entregables y la rúbrica.

- **Todo en TypeScript** con `strict: true`: aplicación, pruebas, scripts y service worker. Evita `any`. Solo se permite otro formato donde la herramienta lo exija (JSON, CSS, migraciones SQL o archivos generados).
- **`front_proyecto`:** Next.js (App Router) + React + Tailwind CSS + shadcn/ui. Aquí viven la landing (`/`), la PWA de reservas (`/reservar`), el panel (`/admin`) y las páginas legales.
- **`back_proyecto`:** Express (no NestJS). La lógica de negocio y el acceso a la base de datos viven **solo** aquí.
- **Validación y Swagger:** esquemas Zod en el back → documento OpenAPI generado desde ellos → Swagger UI en `/api/docs`. El front genera sus tipos desde ese OpenAPI (`openapi-typescript`); nunca copies tipos a mano ni importes código del back.
- **Base de datos:** PostgreSQL con Drizzle y migraciones SQL versionadas. En desarrollo y pruebas corre en **Docker** (`docker compose`), con una base aparte para pruebas, y el desarrollador la revisa en pgAdmin. En producción corre en **Neon**.
- **Pruebas:** Vitest + Supertest en el back, contra Postgres real.

## Arquitectura y modularidad

- Un repositorio con dos proyectos independientes, cada uno con su `package.json`, `tsconfig.json`, `.env.example` y `README.md`.
- **Back:** `src/modules/{auth,espacios,reservas,reportes}`, `src/shared` (config, errores, middlewares, utilidades), `src/db` (conexión, esquema, migraciones, datos demo), `src/docs` (OpenAPI y Swagger). `src/app.ts` arma Express y lo exporta por defecto (entrada en Vercel); `src/local.ts` importa la app y llama a `listen`, solo en local.
- Cada módulo del back separa `routes`, `controller`, `service`, `repository`, `schemas` y sus pruebas; crea solo los archivos que necesite. El flujo es **rutas → controlador → servicio → repositorio**: el controlador no contiene reglas de negocio y solo el repositorio consulta la base.
- **Front:** `src/app` (rutas), `src/features/{landing,reservas,admin,auth}`, `src/components/ui` (shadcn/ui), `src/components/shared`, `src/lib` (cliente de la API, tipos generados, utilidades), `src/pwa`. Cada feature agrupa sus componentes, hooks, llamadas a la API y tipos. Las páginas de `app/` solo componen features.
- Un módulo o feature no accede a los archivos internos de otro: usa lo que ese módulo exporta. Lo común va en `shared`, `lib` o `components`.
- Archivos pequeños y con una sola responsabilidad. Si uno pasa de unas 200 líneas, revisa si conviene dividirlo (los archivos generados no cuentan).
- Modular no significa sobrediseñar: no agregues capas, abstracciones ni paquetes que no se usen.

## Reglas de negocio y seguridad (obligatorias)

- Modelo aprobado (`docs/diagramas/er-diagrama.md`): `sedes`, `espacios`, `reservas`, `usuarios`, `sesiones` y `limites`. Hay dos sedes: La Bombonera (3 canchas de fútbol 7) y Liga San Andrés Cholula (4 campos de fútbol 11). Las reservas tienen estado `activa` o `cancelada`; una cancelada libera el horario. El cliente no tiene cuenta: cancela con su código y su correo.
- Hay **máximo 3 roles**: `admin` (global, `sede_id` vacío), `encargado` (gestiona su sede) y `consulta` (solo ve su sede). Toda consulta de personal se filtra por la sede del usuario, salvo para el admin.
- El código de ejemplo del documento **no se copia ni se traduce**. Tiene estas fallas conocidas: compara las horas como texto (con 10:00–12:00 aceptó `9:00`–11:00 encima), acepta horas invertidas y campos vacíos, y revisa el empalme e inserta en pasos separados, así que dos solicitudes simultáneas pueden pasar.
- Guarda `fecha` como `date` y las horas como minutos enteros (`inicio_min`, `fin_min`), con un `CHECK` de rango y orden.
- **Los empalmes se impiden en la base de datos** con `btree_gist` y la restricción `EXCLUDE` `reservas_sin_empalme` (`espacio_id =`, `fecha =`, `int4range(inicio_min, fin_min) &&`, `WHERE estado = 'activa'`), creada en una migración SQL. La API convierte el error `23P01` en un 409 "Horario no disponible". Dos reservas contiguas (10–12 y 12–13) sí son válidas.
- No se permiten fechas u horas pasadas ni fuera del horario de atención. Usa la zona `America/Mexico_City`, nunca la hora del servidor.
- Consultas parametrizadas; contraseñas con hash (argon2 o bcrypt); sesión en una cookie `HttpOnly`, `Secure` y `SameSite`; protección CSRF; validación en el servidor (la del navegador no basta); límite de intentos en el login y freno básico contra spam de reservas. El límite debe usar la IP real del visitante a través del reenvío, y esa IP no debe poder falsificarse llamando directo a la API.
- La API pública de disponibilidad **nunca** devuelve nombres, correos ni códigos de reserva.
- Las rutas de administrador exigen sesión, también cuando se llaman desde Swagger o directo a la API.
- Secretos, cadenas de conexión y la contraseña del administrador van en variables de entorno. Nunca se suben a Git ni aparecen en Swagger. Incluye un `.env.example` sin valores reales.
- Es una demo pública: datos de ejemplo ficticios, un aviso visible de "proyecto escolar, no ingreses datos sensibles", aviso de privacidad y términos y condiciones.
- El pago del anticipo es **simulado** y debe decirlo claramente. Nunca pidas datos de tarjeta.

## Diseño responsivo

- La web y la PWA son para todos los dispositivos. Diseña desde la pantalla chica y adapta de verdad a pantallas grandes (no estires la vista móvil). Por ejemplo: tabla en escritorio y tarjetas en celular; calendario y horarios lado a lado cuando haya espacio.
- Revisa como mínimo a 360, 768, 1024 y 1440 px de ancho, sin desplazamiento horizontal.
- Todo debe funcionar con dedo, mouse y teclado, con foco visible, contraste suficiente y sin depender de hover.
- Usa componentes de shadcn/ui y define los colores y la tipografía en un solo lugar.

## PWA

- Sigue la guía oficial de PWA de Next.js (`app/manifest.ts` y service worker). El service worker se escribe en TypeScript y se compila. Si propones una librería, evalúa Serwist y explica por qué; **no uses `next-pwa`**.
- Iconos de 192 y 512, alcance en `/` y página sin conexión. No guardes en caché `/api`, `/admin` ni datos personales. Sin conexión no se puede reservar, y la app lo avisa.

## Hosting (gratis y sin tarjeta)

- Dos proyectos en **Vercel Hobby** desde el mismo repositorio (directorio raíz `front_proyecto` y `back_proyecto`), con la base de datos en **Neon, plan gratuito**. Vercel Hobby es solo para uso personal no comercial; revisa los términos y límites vigentes antes de desplegar.
- La web reenvía `/api/:path*` a la API con `rewrites` de Next.js (la URL va en una variable de entorno). Así el navegador usa un solo dominio y la cookie de sesión no es de terceros.
- La API corre como función: no guardes sesiones, contadores ni archivos en memoria o disco local; usa la base de datos y la conexión con pool de Neon. En Vercel, `express.static()` no sirve archivos: usa `public/`. Swagger UI puede salir en blanco al desplegar; sirve sus archivos desde un CDN con versión fija y verifícalo en la URL pública.
- Plan B para la API: Render gratuito con la misma base en Neon. No uses el Postgres de Render. **No cambies de hosting sin consultar.**

## Honestidad académica

- **No inventes** entrevistas, visitas al negocio, opiniones del dueño, resultados de pruebas con personas ni fuentes. Donde falte algo real, escribe `[PENDIENTE: qué debe hacer el alumno]` y anótalo en `PROGRESO.md`.
- Las fuentes de la fundamentación deben ser reales y llevar enlace; marca las que no hayas podido abrir.
- Si una prueba falla o no se pudo ejecutar, dilo.
- En la landing no pongas testimonios ni cifras inventadas.

## Comandos

Los comandos (instalar, desarrollo, pruebas, migraciones, generar tipos) están en el `CLAUDE.md` y el `README.md` de cada carpeta. Existen `back_proyecto` (desde la etapa 2) y `front_proyecto` (desde la etapa 3). La guía de despliegue está en `docs/despliegue.md`.
