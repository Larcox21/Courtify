# Prompt inicial v3: TypeScript, back_proyecto y front_proyecto

Copia lo que está debajo de la línea, hasta antes de "Mensajes para las siguientes etapas", y pégalo en Claude Code.

---

**ANTES DE ESCRIBIR CÓDIGO VAMOS A TRABAJAR CON UN PLAN.** En esta primera sesión no escribas código, no instales dependencias ni generes la estructura de las aplicaciones. Primero analiza, propón el plan y espera mi aprobación. Todo el proyecto será en **TypeScript**, separado en dos carpetas, `back_proyecto` y `front_proyecto`, y con una arquitectura modular.

Vamos a construir un proyecto escolar de la materia Introducción a las TIC (TIP-1017, Instituto Tecnológico de Puebla): **Proyecto 2, página web de reservaciones de canchas o salones**. El documento de la maestra está en `docs/` (.docx). **Solo nos toca el Proyecto 2: ignora por completo los proyectos 1, 3, 4 y 5** (sus requisitos, herramientas, código base y entregables). No los incluyas en el plan, los diagramas, el código ni el reporte. Sí aplican la sección "Proyecto 2", las secciones generales (estructura por fases, evidencias, prácticas y consejos finales) y la rúbrica de evaluación; en las tablas generales usa solo lo que corresponda al Proyecto 2.

El proyecto es de mi hermano y yo lo apoyo; soy desarrollador. Él tiene que exponerlo y defenderlo, así que el código debe ser simple y legible, y al cerrar cada etapa me explicas en lenguaje sencillo qué hiciste y por qué, de forma que él también lo entienda.

## Objetivo
Una aplicación publicada gratis en Internet con:
1. **Landing** (`/`): qué problema resuelve, cómo funciona y botón para reservar.
2. **PWA de reservas** (`/reservar`): ver disponibilidad, reservar sin empalmes y cancelar con un código de reserva más el correo. Instalable en celular, tablet y computadora.
3. **Panel de administrador** (`/admin`): login, ver y gestionar reservas, reporte de ocupación e ingresos e historial de clientes frecuentes (CRM/ERP básico).
4. **API REST** (`/api/...`) con **documentación Swagger** en `/api/docs`.
5. **Base de datos** real e interactiva: lo que se reserva desde un dispositivo se ve en el panel desde otro.

La PWA y la landing no las pide el documento; son un extra nuestro. Nunca deben quitar tiempo a los requisitos obligatorios.

## Stack (decidido por el equipo)
Las herramientas y el código de ejemplo del documento no aplican: **usa únicamente el stack de esta sección**, aunque el documento sugiera otro. Del documento toma los requisitos, entregables y la rúbrica. Anota en `PROGRESO.md`: `[PENDIENTE: confirmar con la maestra que se permite usar nuestro stack y su base de datos]`.

- **Todo en TypeScript**, front y back, con `strict: true`. El código de la aplicación, las pruebas, los scripts y el service worker se escriben en TypeScript. Evita `any`. Solo se permite otro formato donde la herramienta lo exija (JSON, CSS, migraciones SQL o archivos generados).
- **Frontend (`front_proyecto`):** Next.js (App Router) + React + Tailwind CSS + shadcn/ui. Aquí viven la landing, la PWA y el panel.
- **Backend (`back_proyecto`):** Express, ligero. No uses NestJS. La lógica de negocio y el acceso a la base viven solo aquí.
- **Validación y Swagger:** esquemas Zod en el back; genera el documento OpenAPI a partir de ellos y muéstralo con Swagger UI. El front genera sus tipos desde ese documento (por ejemplo con `openapi-typescript`), sin copiarlos a mano ni importar código del back.
- **Base de datos:** PostgreSQL en Neon, con Drizzle y migraciones SQL versionadas. Una rama o base aparte para pruebas.
- **Pruebas:** Vitest + Supertest en el back, contra Postgres real.
- Usa pnpm y versiones estables actuales. Consulta la documentación oficial antes de configurar cada herramienta. Pocas dependencias; justifica cada una.

## Estructura de carpetas y modularidad
Un solo repositorio con dos proyectos independientes, cada uno con su `package.json`, `tsconfig.json`, `.env.example` y `README.md`. Esta es la base; ajústala en el plan si hay una razón y explícala:

```
/
├── CLAUDE.md  PLAN.md  PROGRESO.md  .gitignore
├── docs/                     documento, diagramas y reporte
├── back_proyecto/
│   └── src/
│       ├── modules/
│       │   ├── auth/
│       │   ├── espacios/
│       │   ├── reservas/
│       │   └── reportes/     (incluye clientes frecuentes)
│       ├── shared/           config, errores, middlewares, utilidades
│       ├── db/               conexión, esquema, migraciones, datos demo
│       ├── docs/             OpenAPI y Swagger
│       ├── app.ts            arma Express y lo exporta por defecto (entrada en Vercel)
│       └── local.ts          importa app y usa listen, solo en local
└── front_proyecto/
    ├── public/               iconos y archivos estáticos
    └── src/
        ├── app/              rutas: /, /reservar, /admin, legales, manifest.ts
        ├── features/         landing, reservas, admin, auth
        ├── components/ui/    shadcn/ui
        ├── components/shared/
        ├── lib/              cliente de la API, tipos generados, utilidades
        └── pwa/              service worker, registro y estado sin conexión
```

Reglas de modularidad:
- En el back, cada módulo separa `routes`, `controller`, `service`, `repository`, `schemas` y sus pruebas. Crea solo los archivos que el módulo necesite.
- El flujo es rutas → controlador → servicio → repositorio. El controlador no contiene reglas de negocio y solo el repositorio consulta la base.
- En el front, cada feature agrupa sus componentes, hooks, llamadas a la API y tipos propios. Las páginas de `app/` solo componen features.
- Un módulo o feature no accede a los archivos internos de otro: usa lo que este exporta. Lo común va en `shared`, `lib` o `components`.
- Archivos pequeños y con una sola responsabilidad. Si uno pasa de unas 200 líneas, revisa si conviene dividirlo (los generados no cuentan).
- Modular no significa sobrediseñar: no agregues capas, abstracciones ni paquetes que no se usen.

## Diseño responsivo
- La web y la PWA son para **todos los dispositivos**, no solo celular. Diseña desde la pantalla chica y adapta de verdad a pantallas grandes: no estires la vista móvil.
- Revisa como mínimo a 360, 768, 1024 y 1440 px de ancho, sin desplazamiento horizontal de la página.
- Ejemplos: en el panel, tabla en escritorio y tarjetas en celular; en la reserva, calendario y horarios lado a lado cuando haya espacio.
- Todo debe funcionar con dedo, mouse y teclado, con foco visible, contraste suficiente y sin depender de hover.
- Usa los componentes de shadcn/ui y define colores y tipografía en un solo lugar.

## Hosting (gratis y sin tarjeta)
- `front_proyecto` y `back_proyecto`: **dos proyectos en Vercel, plan Hobby**, desde el mismo repositorio, cada uno con su carpeta como directorio raíz. Base de datos: **Neon, plan gratuito**.
- Vercel Hobby es solo para uso personal no comercial. Esta es una demo escolar; si se vendiera o se entregara a un negocio, habría que cambiar de plan o de hosting. Antes de desplegar, revisa términos y límites vigentes.
- La web debe reenviar `/api/:path*` a la API con `rewrites` de Next.js (URL en variable de entorno). Así el navegador usa un solo dominio y la cookie de sesión no es de terceros.
- La API corre como función en Vercel: exporta la app de Express y usa `listen` solo en local. Comprueba en la documentación que Vercel reconozca `src/app.ts` como entrada. No guardes sesiones, contadores ni archivos en memoria o disco local; usa la base de datos. Usa la conexión con pool de Neon.
- En Vercel `express.static()` no sirve archivos; usa `public/`. Swagger UI puede salir en blanco al desplegar aunque funcione en local: resuelve sus archivos estáticos (por ejemplo, desde un CDN con versión fija) y verifícalo en la URL pública.
- Plan B si la API da problemas en Vercel: Render gratuito con la misma base en Neon (se duerme tras 15 minutos sin tráfico). No uses el Postgres gratuito de Render. No cambies de hosting sin consultarme.

## Reglas de negocio y de seguridad (obligatorias)
- Tablas mínimas: `espacios`, `reservas`, `usuarios` (administradores), más las de sesiones o límites que hagan falta. Las reservas tienen estado (activa/cancelada); una cancelada libera el horario.
- El código de ejemplo del documento **no se copia ni se traduce.** Evita las fallas que ya le encontramos: comparando horas como texto, con una reserva de 10:00 a 12:00 aceptó otra de `9:00` a 11:00 encima; también aceptó horas invertidas y campos vacíos. Además revisa el empalme e inserta en pasos separados, así que dos solicitudes simultáneas podrían pasar.
- Guarda `fecha` como `date` y las horas como minutos enteros (`inicio_min`, `fin_min`) con un `CHECK` de rango y orden.
- **Los empalmes se impiden en la base de datos**, en una migración SQL:
  ```sql
  CREATE EXTENSION IF NOT EXISTS btree_gist;
  ALTER TABLE reservas ADD CONSTRAINT reservas_sin_empalme
    EXCLUDE USING gist (espacio_id WITH =, fecha WITH =, int4range(inicio_min, fin_min) WITH &&)
    WHERE (estado = 'activa');
  ```
  La API convierte el error `23P01` en una respuesta 409 "Horario no disponible".
- Dos reservas contiguas (10-12 y 12-13) sí son válidas.
- No permitir fechas u horas pasadas ni fuera del horario de atención. Usa la zona `America/Mexico_City`, no la hora del servidor.
- Consultas parametrizadas, contraseñas con hash (argon2 o bcrypt), sesión en cookie `HttpOnly`, `Secure` y `SameSite`, protección CSRF, validación en el servidor (la del navegador no basta), límite de intentos en el login y freno básico contra spam de reservas. Comprueba que el límite use la IP real del visitante a través del reenvío y que no se pueda falsificar llamando directo a la API.
- La API pública de disponibilidad **nunca** devuelve nombres, correos ni códigos de reserva.
- Las rutas de administrador exigen sesión, también cuando se llaman desde Swagger o directo a la API.
- Cadenas de conexión, secretos y contraseña del administrador van en variables de entorno. No se suben a Git ni aparecen en Swagger; incluye `.env.example` sin valores reales.
- Es una demo pública: datos de ejemplo ficticios, un aviso visible de "proyecto escolar, no ingreses datos sensibles", aviso de privacidad y términos y condiciones.
- El pago del anticipo es **simulado** y debe decirlo claramente. Nunca pidas datos de tarjeta.
- PWA (dentro de `front_proyecto`): sigue la guía oficial de PWA de Next.js (`app/manifest.ts` y service worker). El service worker se escribe en TypeScript y se compila. Si propones una librería, evalúa Serwist y explica por qué; no uses `next-pwa`. Iconos 192 y 512, alcance en `/` y página sin conexión. No guardes en caché `/api`, `/admin` ni datos personales. Sin conexión no se puede reservar y la app lo avisa.

## Honestidad académica
- **No inventes** entrevistas, visitas al negocio, opiniones del dueño, resultados de pruebas con personas ni fuentes. Donde falte algo real, escribe `[PENDIENTE: qué debe hacer el alumno]` y anótalo en `PROGRESO.md`.
- Las fuentes de la fundamentación deben ser reales y con enlace; marca las que no hayas podido abrir.
- Si una prueba falla o no pudiste ejecutarla, dilo.

## Forma de trabajar (por etapas)
- **Plan primero, código después:** no escribas código de la aplicación hasta que yo apruebe el plan (etapa 0) y los diagramas (etapa 1).
- Ejecuta **una sola etapa por sesión**. Al terminarla, detente y espera mi aprobación. No adelantes trabajo de la siguiente.
- Antes de cada etapa, muéstrame un plan corto (qué archivos vas a crear o cambiar).
- Trabaja en tareas pequeñas y haz un commit por cada una que funcione.
- Una etapa está terminada solo si: cumple su criterio de "listo", las pruebas existentes pasan, `PROGRESO.md` está actualizado y hay commit.
- `PROGRESO.md` debe permitir retomar desde una sesión nueva: etapa actual, hecho, pendiente, decisiones, cómo ejecutar y siguiente paso exacto. Actualízalo durante la etapa, no solo al final.
- Si la etapa resulta demasiado grande o te queda poco contexto, divídela, deja el proyecto funcionando y anota dónde quedaste.
- Usa las skills solo en la etapa donde se indican. Si alguna no está disponible, avísame y sigue sin ella.

## Etapas
| # | Etapa | Listo cuando | Skills |
|---|---|---|---|
| 0 | **Plan:** leer el documento; crear `CLAUDE.md` (reglas de este mensaje), `PLAN.md` (etapas, requisitos, estructura de carpetas, módulos con su responsabilidad y orden de construcción), `PROGRESO.md`, `.gitignore`; `git init` y pasos para subirlo a GitHub (el documento lo recomienda como evidencia de avance) | Yo aprobé el plan. Hay una matriz: requisito, unidad o entregable del documento y etapa que lo cubre. Sin código | |
| 1 | Diseño: diagrama de arquitectura (`front_proyecto`, `back_proyecto`, Neon y los módulos de cada uno), flujo de reserva (incluye empalme, error y cancelación), diagrama de tablas, lista de endpoints y bocetos de pantallas en celular y escritorio en `docs/diagramas/` | Yo aprobé los diagramas; hay versión exportable a imagen para el reporte | `/archify` |
| 2 | Crear `back_proyecto`, base de datos y lógica de los módulos `espacios` y `reservas`: esquema, migraciones, datos de ejemplo, disponibilidad, reservar, cancelar | Pruebas de: empalme parcial, total y contenido; contiguas; horas inválidas o invertidas; fecha pasada; campos vacíos; cancelada que libera; dos solicitudes simultáneas | |
| 3 | API en `back_proyecto`: endpoints, módulo `auth` y Swagger. Crear `front_proyecto` mínimo con el reenvío de `/api`. Primer despliegue de prueba para detectar problemas pronto | La API pasa pruebas; Swagger carga en la URL pública; el login funciona a través del dominio de la web | `/run` |
| 4 | Interfaz con shadcn/ui: reservar, confirmar, cancelar y panel completo con reportes y clientes frecuentes. Estados de carga, vacío y error | Flujo completo probado a 360, 768, 1024 y 1440 px | `/break-ui` (y `/ask-sonner` si usas Sonner) |
| 5 | Landing, aviso de privacidad y términos, con el mismo sistema visual de la app | Responsiva, accesible y sin testimonios ni cifras inventadas | `/hallmark` |
| 6 | PWA | Instalable en celular y computadora, verificada en la pestaña Application de Chrome DevTools; sin conexión se comporta como dice la regla | `/mobile-native` (solo para mejorar lo táctil, sin empeorar tablet ni escritorio) |
| 7 | Seguridad y calidad | Hallazgos corregidos y tabla "amenaza → cómo la evitamos" (SQL injection, robo de contraseñas, fraude en pagos, spam, CSRF, XSS) | `/security-review`, `/code-review` |
| 8 | Despliegue final: guía paso a paso, variables de entorno, migraciones en producción, respaldo y forma de restaurar los datos demo | Reservo desde un celular y aparece en el panel abierto en una computadora; los datos siguen ahí tras un nuevo despliegue | `/run` |
| 9 | Borradores del reporte y la demo | Ver lista siguiente | `/diagram` (para sacar el diagrama de tablas del código real y compararlo con el de la etapa 1) |

**Etapa 9, contenido:** reporte con las 4 fases (Fundamentación con marco teórico, conceptual, contextual y legal, diagnóstico, sistemas de reservaciones existentes y normativa mexicana de datos personales; Planeación con requerimientos, recursos, cronograma y reparto de tareas; Ejecución; Evaluación y reflexión) y modelo de negocio; cuadro sinóptico U1 (áreas de aplicación, ventajas, desventajas, problemas legales y éticos, impacto social); U2 (tipos de software y tabla libre vs propietario con nuestras herramientas reales, por ejemplo PostgreSQL vs Oracle); U3 (Internet / Intranet / Extranet aplicado al sistema, servicio web y tecnología móvil); U4 (cuadro del modelo de negocio, amenazas e infografía de impacto social); diagrama de tablas y bocetos; guion de demo de 5 a 8 minutos; plan para grabar un video de respaldo; preguntas probables de la maestra con respuestas.

Los opcionales (correo de confirmación, gráfica de ocupación por día) van después de la etapa 9 o si sobra tiempo. El pago simulado puede entrar en la etapa 4 porque el modelo de negocio habla de anticipo. Para el correo, verifica primero que haya un servicio gratuito sin tarjeta y que sirva desde el hosting elegido.

## Ahora
Ejecuta **solo la Etapa 0, que es el plan**. Al crear cada carpeta en etapas posteriores, agrégale un `CLAUDE.md` corto con sus reglas y comandos. Después, hazme en un solo mensaje las preguntas que cambien el diseño, como mínimo:
- ¿Canchas o salones? ¿Negocio real o ficticio, y qué nombre?
- ¿Cuántos espacios, qué horario, qué duración de bloques, qué precios y anticipo?
- ¿Fecha de entrega y cuántos integrantes tiene el equipo?
- ¿La maestra pide máquina virtual u otra práctica en especial?

Si no sé alguna respuesta, propón un valor por defecto, déjalo configurable y márcalo como supuesto. No escribas código todavía. Termina presentándome el resumen del plan y detente hasta que lo apruebe.

---

# Mensajes para las siguientes etapas

Al aprobar una etapa, escribe `/clear` y pega esto cambiando el número:

```
Lee CLAUDE.md, PLAN.md y PROGRESO.md y revisa el estado real del repositorio. Ejecuta solo la Etapa N. Muéstrame primero el plan corto. Al terminar, verifica el criterio de "listo", actualiza PROGRESO.md, haz commit, explícame qué hiciste y detente.
```

Si se corta a media etapa:

```
Lee CLAUDE.md, PLAN.md y PROGRESO.md. Revisa git status y los últimos commits, corre las pruebas y dime qué quedó incompleto de la etapa actual antes de continuarla.
```
