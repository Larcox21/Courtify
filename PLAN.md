# PLAN: Sistema de reservaciones (Proyecto 2, TIP-1017)

> Estado: **APROBADO el 2026-11-28.** Las respuestas del equipo están en la sección 10 y el diagrama entidad-relación aprobado en `docs/diagramas/er-diagrama.md`. La etapa 1 (diseño en `docs/diagramas/`) también está aprobada. El avance por etapas está en `PROGRESO.md`. Si algo cambia, se edita este archivo (no se crea otra versión) y se anota en `PROGRESO.md`.

## 1. Qué vamos a construir

Una aplicación web publicada gratis en Internet para que un negocio de canchas o salones deje de tomar reservas por llamada o WhatsApp, donde hay empalmes, olvidos y desorden.

| Parte | Ruta | Para quién | ¿Lo pide el documento? |
|---|---|---|---|
| Landing | `/` | Visitante | No (extra nuestro) |
| PWA de reservas | `/reservar` | Cliente | Sí (reservar). Lo de PWA es extra |
| Panel de administrador | `/admin` | Dueño o encargado | Sí |
| API REST + Swagger | `/api/...`, `/api/docs` | Front, Swagger, "socios" | Sí ("ruta que devuelve JSON"). Swagger es extra |
| Base de datos | Neon (PostgreSQL) | — | Sí |

Los extras (landing, PWA y Swagger) se hacen **después** de lo obligatorio y nunca deben quitarle tiempo.

## 2. Requisitos

### 2.1 Funcionales (salen del documento)

| ID | Requisito | Fuente en el documento |
|---|---|---|
| RF1 | Ver la disponibilidad por espacio y fecha | P2 › Planeación ("ver disponibilidad") |
| RF2 | Reservar eligiendo fecha y horario, **sin empalmes** | P2 › Descripción, Ejecución y código base |
| RF3 | Cancelar una reserva (con el código de reserva y el correo) | P2 › Planeación ("cancelar") |
| RF4 | Login de administrador | P2 › Planeación y Ejecución ("panel del administrador con login") |
| RF5 | Ver y gestionar todas las reservas desde el panel | P2 › Descripción |
| RF6 | Reporte de ocupación e ingresos (ERP básico) | P2 › Modelo de negocio (CRM/ERP) y Planeación ("reporte") |
| RF7 | Historial de clientes frecuentes (CRM) | P2 › Modelo de negocio (CRM) |
| RF8 | Pago de anticipo **simulado** | P2 › Modelo de negocio (B2C con anticipo), U4 y opcional "nivel wow" |
| RF9 | Páginas de reserva: calendario o formulario, confirmación y panel | P2 › Ejecución |
| RF10 | Ruta que consulta la disponibilidad y devuelve JSON | P2 › Clasificación U3 (servicios web) |
| RF11 | Diseño responsivo para celular | P2 › Clasificación U3 (tecnología móvil) y Evaluación ("uso desde celular") |
| RF12 | Aviso de privacidad y términos y condiciones | P2 › Clasificación U1 (aspectos legales y éticos) |
| RF13 | Opcionales: correo de confirmación y gráfica de ocupación por día | P2 › Ejecución ("nivel wow") |

### 2.2 No funcionales y de seguridad (documento + reglas del equipo)

| ID | Requisito | Fuente |
|---|---|---|
| RNF1 | Contraseñas con hash | P2 › Ejecución |
| RNF2 | Validar en el servidor todo lo que escribe el usuario | P2 › Ejecución |
| RNF3 | Consultas parametrizadas (evitar inyección SQL) | P2 › Código base (nota) y U4 |
| RNF4 | Empalmes impedidos por la base de datos (`EXCLUDE`), también con solicitudes simultáneas | Reglas del equipo (corrige las fallas del código base) |
| RNF5 | Sesión en cookie `HttpOnly` + `Secure` + `SameSite`, CSRF, límite de intentos en el login y freno contra spam con la IP real | Reglas del equipo; U4 (robo de contraseñas, fraude) |
| RNF6 | La disponibilidad pública no expone datos personales | Reglas del equipo; U1 (datos personales) |
| RNF7 | Zona horaria `America/Mexico_City`; sin fechas pasadas ni horas fuera del horario | Reglas del equipo |
| RNF8 | Todo en TypeScript `strict`; código simple y modular | Reglas del equipo; rúbrica ("código ordenado") |
| RNF9 | Responsivo de verdad a 360, 768, 1024 y 1440 px, accesible con dedo, mouse y teclado | Reglas del equipo |
| RNF10 | Hosting gratis y sin tarjeta; datos persistentes entre despliegues | Reglas del equipo |
| RNF11 | Demo pública: datos ficticios y aviso de "proyecto escolar" | Reglas del equipo |

## 3. Matriz de cobertura: requisito → documento → etapa

Etapas: E0 plan · E1 diseño · E2 base de datos y lógica · E3 API, auth y Swagger · E4 interfaz · E5 landing y legales · E6 PWA · E7 seguridad · E8 despliegue · E9 reporte y demo.

### 3.1 Requisitos del sistema

| Requisito | Unidad o entregable del documento | Etapa |
|---|---|---|
| RF1 Ver disponibilidad | Planeación; U3 servicio web | E2 (lógica), E3 (API), E4 (pantalla) |
| RF2 Reservar sin empalmes | Ejecución, código base; Evaluación ("dos reservas al mismo horario") | E2, E3, E4 |
| RF3 Cancelar | Planeación | E2, E3, E4 |
| RF4 Login de administrador | Planeación; Ejecución | E3 (auth), E4 (pantalla) |
| RF5 Gestionar reservas | Descripción del proyecto | E3, E4 |
| RF6 Ocupación e ingresos | U4 ERP; Planeación ("reporte") | E3 (módulo `reportes`), E4 |
| RF7 Clientes frecuentes | U4 CRM | E3, E4 |
| RF8 Anticipo simulado | U4 comercio electrónico (B2C) | E4 |
| RF9 Calendario, confirmación y panel | Ejecución | E4 |
| RF10 Ruta JSON de disponibilidad | U3 servicios web | E3 (+ Swagger) |
| RF11 Responsivo | U3 tecnología móvil; Evaluación | E4, E5, E6 |
| RF12 Privacidad y términos | U1 aspectos legales y éticos | E5 |
| RF13 Correo y gráfica (opcionales) | Ejecución "nivel wow" | Después de E9, si sobra tiempo |
| RNF1–RNF3 Hash, validación, parametrizadas | Ejecución; U4 amenazas | E2, E3, revisión en E7 |
| RNF4 Empalmes en la base | Ejecución; Evaluación (casos límite) | E2 |
| RNF5 Sesión, CSRF y límites | U4 amenazas | E3, revisión en E7 |
| RNF6 Sin datos personales en público | U1 datos personales | E3, revisión en E7 |
| RNF7 Zona horaria y fechas válidas | Evaluación ("horarios inválidos") | E2 |
| RNF9 Responsivo y accesible | Evaluación ("uso desde celular") | E4–E6 |
| RNF10 Hosting y persistencia | Entregable "sitio funcionando" | E3 (prueba), E8 (final) |

### 3.2 Entregables, evidencias, prácticas y rúbrica

| Elemento del documento | Qué haremos | Etapa |
|---|---|---|
| Entregable: documento con las 4 fases | Borrador de Fundamentación, Planeación, Ejecución, Evaluación y reflexión | E9 |
| Entregable: diagrama de tablas | Diagrama en E1; se compara con el esquema real usando `/diagram` | E1, E9 |
| Entregable: bocetos de pantallas | Bocetos de celular y escritorio | E1 |
| Entregable: sitio funcionando y código fuente | URL pública + repositorio en GitHub | E8 (+ E0 para GitHub) |
| Entregable: cuadro Internet / Intranet / Extranet | Internet = `/reservar`; Intranet = `/admin`; Extranet = consulta de horarios vía API pública para ligas o socios | E9 (la API ya existe desde E3) |
| Entregable: síntesis de amenazas y cómo las evitamos | Tabla "amenaza → cómo la evitamos" | E7, integrada en E9 |
| Entregable: presentación con demo en vivo | Guion de 5 a 8 min, plan de video de respaldo y preguntas probables | E9 (presenta el alumno) |
| Evidencia U1: cuadro sinóptico | Áreas de aplicación, ventajas, desventajas, aspectos legales y éticos, impacto social | E9 |
| Evidencia U2: tipos de software + libre vs propietario | Con nuestras herramientas reales (p. ej. PostgreSQL vs Oracle, VS Code, Node, Linux de Vercel) | E9 |
| Evidencia U3: Internet / Intranet / Extranet, servicio web y móvil | Cuadro + API/Swagger + PWA | E9 (usa E3 y E6) |
| Evidencia U4: modelo de negocio, amenazas e infografía | Cuadro del modelo B2C/B2B, síntesis de amenazas e infografía de impacto social | E9 |
| U1 componentes cliente–servidor | Diagrama de arquitectura: navegador → web → API → base de datos | E1, E9 |
| Fundamentación: visita y entrevista al dueño | `[PENDIENTE: el alumno visita el negocio y entrevista al dueño]`. Cuenta como práctica de visita al sector productivo | Alumno; se integra en E9 |
| Fundamentación: sistemas existentes y normativa de datos personales | Investigación con fuentes reales y enlaces | E9 |
| Planeación: requerimientos, tablas, bocetos, cronograma y reparto de tareas | Este plan + E1 + cronograma con fechas reales | E0, E1, E9 |
| Evaluación: casos límite | Pruebas automáticas (empalmes, horas inválidas, simultáneas) y revisión en 4 anchos de pantalla | E2, E4 |
| Evaluación: mostrar al dueño y recoger su opinión | `[PENDIENTE: el alumno muestra el sistema al dueño y documenta su opinión]` | Alumno; se integra en E9 |
| Práctica: software en máquina virtual | No se pide (respuesta del equipo) | — |
| Práctica: coloquio o exposición | Cubierta por la demo en vivo | E9 |
| Consejo: versión mínima primero | Orden de construcción (sección 6) | Todas |
| Consejo: Git y GitHub como evidencia | Repositorio desde E0, un commit por tarea | E0 en adelante |
| Consejo: citar fuentes | Fuentes reales con enlace | E9 |
| Consejo: ensayar y tener video de respaldo | Guion y plan de grabación | E9 |

### 3.3 Rúbrica → dónde se gana cada punto

| Criterio (peso) | Qué lo sostiene | Etapas |
|---|---|---|
| Fundamentación (20 %) | Marcos teórico, conceptual, contextual y legal; diagnóstico (necesita la visita real) | E9 + alumno |
| Planeación (20 %) | Requerimientos, cronograma, recursos y modelo de negocio | E0, E1, E9 |
| Ejecución (35 %) | Sistema funcionando, código ordenado, unidades aplicadas | E2–E8 |
| Evaluación y reflexión (15 %) | Pruebas, resultados, mejoras y pensamiento crítico | E2, E4, E7, E9 |
| Exposición y demo (10 %) | Claridad, dominio y demo en vivo | E9 + ensayo del alumno |

## 4. Etapas

| # | Etapa | Listo cuando | Skills |
|---|---|---|---|
| 0 | **Plan:** `CLAUDE.md`, `PLAN.md`, `PROGRESO.md`, `.gitignore`, `git init`, pasos para GitHub | Plan aprobado; matriz completa (sección 3); sin código | — |
| 1 | **Diseño** en `docs/diagramas/`: arquitectura (front, back, Neon y sus módulos), flujo de reserva (empalme, error y cancelación), diagrama de tablas, lista de endpoints y bocetos de celular y escritorio | Diagramas aprobados, exportables a imagen para el reporte | `/archify` |
| 2 | **`back_proyecto` + base de datos + módulos `espacios` y `reservas`:** esquema, migraciones, datos demo, disponibilidad, reservar y cancelar | Pruebas de: empalme parcial, total y contenido; contiguas; horas inválidas o invertidas; fecha pasada; campos vacíos; cancelada que libera; dos solicitudes simultáneas | — |
| 3 | **API:** endpoints, módulo `auth`, módulo `reportes` y Swagger. `front_proyecto` mínimo con el reenvío de `/api`. Primer despliegue de prueba | La API pasa las pruebas; Swagger carga en la URL pública; el login funciona a través del dominio de la web | `/run` |
| 4 | **Interfaz** con shadcn/ui: reservar, confirmar (con anticipo simulado), cancelar y panel completo con reportes y clientes frecuentes. Estados de carga, vacío y error | Flujo completo probado a 360, 768, 1024 y 1440 px | `/break-ui` (y `/ask-sonner` si usamos Sonner) |
| 5 | **Landing**, aviso de privacidad y términos, con el mismo sistema visual | Responsiva, accesible y sin testimonios ni cifras inventadas | `/hallmark` |
| 6 | **PWA** | Instalable en celular y computadora, verificada en Chrome DevTools › Application; sin conexión se comporta según la regla | `/mobile-native` (solo lo táctil, sin empeorar tablet ni escritorio) |
| 7 | **Seguridad y calidad** | Hallazgos corregidos y tabla "amenaza → cómo la evitamos" (inyección SQL, robo de contraseñas, fraude en pagos, spam, CSRF, XSS) | `/security-review`, `/code-review` |
| 8 | **Despliegue final:** guía paso a paso, variables de entorno, migraciones en producción, respaldo y restauración de los datos demo | Reservo desde un celular y aparece en el panel abierto en una computadora; los datos siguen ahí tras un nuevo despliegue | `/run` |
| 9 | **Borradores del reporte y la demo** (ver 4.1) | Todo lo de 4.1 en `docs/`, con `[PENDIENTE]` donde falte algo real | `/diagram` |

### 4.1 Contenido de la etapa 9

Reporte con las 4 fases (Fundamentación: marcos teórico, conceptual, contextual y legal, diagnóstico, sistemas de reservaciones existentes y normativa mexicana de datos personales; Planeación: requerimientos, recursos, cronograma y reparto de tareas; Ejecución; Evaluación y reflexión) y el modelo de negocio. Además:

- U1: cuadro sinóptico de áreas de aplicación, ventajas, desventajas, problemas legales y éticos e impacto social.
- U2: tipos de software y tabla de software libre vs propietario con nuestras herramientas reales.
- U3: Internet / Intranet / Extranet aplicado al sistema, el servicio web y la tecnología móvil.
- U4: cuadro del modelo de negocio, síntesis de amenazas e infografía de impacto social.
- Diagrama de tablas y bocetos.
- Guion de demo de 5 a 8 minutos, plan para grabar un video de respaldo y preguntas probables de la maestra con sus respuestas.

## 5. Estructura de carpetas

Se mantiene la base propuesta. Los únicos ajustes son detalles dentro de las carpetas, no carpetas nuevas:

```
/
├── CLAUDE.md  PLAN.md  PROGRESO.md  .gitignore
├── docs/                         documento, prompt, diagramas/ y reporte/
├── back_proyecto/
│   ├── CLAUDE.md  README.md  package.json  tsconfig.json  .env.example
│   ├── drizzle.config.ts         (lo pide Drizzle Kit)
│   └── src/
│       ├── modules/
│       │   ├── auth/             login, logout, sesión, CSRF, límite de intentos
│       │   ├── espacios/         catálogo de espacios y horario de atención
│       │   ├── reservas/         disponibilidad, reservar, cancelar, gestión del admin
│       │   └── reportes/         ocupación, ingresos y clientes frecuentes
│       ├── shared/               config (variables de entorno validadas con Zod), errores, middlewares, tiempo (zona MX)
│       ├── db/                   conexión, esquema Drizzle, migrations/ (SQL), seed de datos demo
│       ├── docs/                 registro OpenAPI y página de Swagger
│       ├── app.ts                arma Express y lo exporta por defecto
│       └── local.ts              listen, solo en local
└── front_proyecto/
    ├── CLAUDE.md  README.md  package.json  tsconfig.json  .env.example
    ├── public/                   iconos, imágenes y el service worker compilado
    └── src/
        ├── app/                  /, /reservar, /admin, /privacidad, /terminos, /sin-conexion, manifest.ts
        ├── features/             landing, reservas, admin, auth
        ├── components/ui/        shadcn/ui
        ├── components/shared/    aviso de "proyecto escolar", encabezado, pie
        ├── lib/                  cliente de la API, tipos generados del OpenAPI, utilidades
        └── pwa/                  service worker (TS), registro y estado sin conexión
```

Las pruebas viven junto a cada módulo (`*.test.ts`) y hay un ayudante común de pruebas en `shared/` o `db/` para limpiar la base de pruebas.

## 6. Módulos y orden de construcción

### 6.1 Responsabilidad de cada módulo

**Back (`back_proyecto`)**

| Módulo | Responsabilidad | Expone a otros módulos | Tablas |
|---|---|---|---|
| `db` | Conexión con pool, esquema Drizzle, migraciones SQL (incluye `btree_gist` y `EXCLUDE`) y seed demo | Cliente de base de datos y esquema | todas |
| `shared` | Configuración y variables de entorno validadas, errores HTTP comunes (409, 400, 401, 429), manejador de errores (traduce `23P01` a 409), middlewares (sesión requerida, CSRF, límite por IP), utilidades de tiempo en `America/Mexico_City` | Middlewares, errores y utilidades | — |
| `espacios` | Sedes con su horario y duración de bloque, y sus espacios activos con su precio | `obtenerEspacio`, `listarEspacios` | `sedes`, `espacios` |
| `reservas` | Disponibilidad pública (sin datos personales), crear la reserva (validaciones + anticipo simulado + código), cancelar con código y correo, y listar, filtrar y cancelar desde el admin | Rutas públicas y de admin | `reservas` |
| `auth` | Login con hash, sesión en la base de datos, cookie segura, token CSRF, límite de intentos, logout y permisos por rol (`admin`, `encargado`, `consulta`) y sede | Middleware "requiere rol" (vía `shared`) | `usuarios`, `sesiones`, `limites` |
| `reportes` | Ocupación por espacio y fecha, ingresos (anticipos simulados y total), clientes frecuentes agrupados por correo | Rutas de admin | lee `reservas`, `espacios` |
| `docs` | Junta los esquemas Zod en un documento OpenAPI y sirve Swagger UI desde un CDN con versión fija | `/api/docs`, `/api/openapi.json` | — |

**Front (`front_proyecto`)**

| Feature | Responsabilidad |
|---|---|
| `reservas` | Elegir espacio, fecha y horario; formulario; confirmación con el código; cancelación con código y correo; aviso de sin conexión |
| `admin` | Tabla (escritorio) o tarjetas (celular) de reservas, filtros, cancelar, reportes de ocupación e ingresos, clientes frecuentes |
| `auth` | Pantalla de login, estado de sesión y cerrar sesión |
| `landing` | Problema, cómo funciona y botón para reservar |
| `lib` | Cliente tipado de la API (tipos generados del OpenAPI) y envío automático del token CSRF |
| `pwa` | Service worker, registro y detección de estado sin conexión |

### 6.2 Orden y por qué

1. **Diseño (E1):** dibujar antes de programar evita rehacer tablas y pantallas.
2. **Base de datos y reglas (E2):** es el corazón del Proyecto 2 (evitar empalmes) y lo que más pesa en la rúbrica. Se prueba sin interfaz.
3. **API + auth + primer despliegue (E3):** desplegar pronto revela los problemas de Vercel (cookies, reenvío, Swagger en blanco, IP real) cuando todavía son baratos de arreglar.
4. **Interfaz (E4):** con la API estable, la interfaz solo consume tipos generados.
5. **Extras (E5 landing, E6 PWA):** solo con lo obligatorio terminado.
6. **Seguridad (E7) y despliegue final (E8):** revisión completa sobre el sistema terminado.
7. **Reporte y demo (E9):** se escribe sobre lo que de verdad existe.

## 7. Dependencias previstas (tentativas)

Las versiones exactas se confirman con la documentación oficial al empezar cada etapa. Si una dependencia no hace falta, no se instala.

**Instaladas en la etapa 2 (versiones fijas en `back_proyecto/package.json`):** `drizzle-orm` 0.45.4, `pg` 8.23.1, `zod` 4.6.7; de desarrollo `drizzle-kit` 0.31.11, `typescript` 7.0.2, `tsx` 4.23.15, `vitest` 5.1.2, `@types/node` 24 y `@types/pg`. Se usa la versión estable de Drizzle (0.45), no la 1.0 en `rc` que muestra su guía. **No** se instaló `dotenv`: Node 24 lee el `.env` con `process.loadEnvFile`. `express` y `supertest` se instalan en la etapa 3, cuando se usen.

**Instaladas en la etapa 3.** Back: `express` 5.3.0, `cookie-parser` 1.4.7, `bcryptjs` 3.0.3 y `@vercel/functions` 3.12.0 (solo para `attachDatabasePool`, que recomienda Vercel con `pg`); de desarrollo `supertest` 7.3.2 y los `@types`. **No** se instaló `@asteasolutions/zod-to-openapi`: el OpenAPI se arma con `z.toJSONSchema`, que ya trae Zod 4. Front (`create-next-app` 16.4.6): `next` 16.4.6, `react` y `react-dom` 19.3.0, `tailwindcss` 4.3.3 con `@tailwindcss/turbopack`; de desarrollo `typescript` 5.9 (Next.js compila con la API clásica de TypeScript, que la 7 ya no trae), `@types/node` 24 y `openapi-typescript` 7.13.0. `openapi-fetch` y shadcn/ui se deciden en la E4.

**Instaladas en la etapa 4 (front, versiones fijas):** shadcn/ui 4.23.1 (preset Nova con Radix) que trae `radix-ui` 1.8.1, `lucide-react` 1.84.0, `class-variance-authority` 0.7.1, `cn` 0.5.2 (paquete de shadcn que reemplaza a `clsx` + `tailwind-merge`), `tw-animate-css` 1.4.0 y el paquete `shadcn` (sus estilos base); `react-day-picker` 10.0.2 (calendario), `sonner` 2.0.8 (avisos) y `openapi-fetch` 0.17.0. Se **quitaron** `next-themes` y `date-fns`, que agregó shadcn sin usarlos: el tema sigue al sistema y `react-day-picker` ya trae su propio `date-fns`.

**Etapa 5:** sin dependencias nuevas. La revisión visual de `/hallmark` usó `puppeteer-core` instalado en una carpeta temporal, fuera del repositorio.

**Etapa 6:** sin dependencias nuevas. El service worker se compila con el `typescript` que ya estaba (`tsconfig.sw.json`). **Serwist evaluado y descartado:** su versión actual (9.6) sí soporta Turbopack, pero pide `serwist` + `@serwist/turbopack` + `esbuild` y una ruta extra para servir el service worker; lo que necesitamos (guardar una página sin conexión e ignorar `/api` y `/admin`) son unas 100 líneas propias que el alumno puede leer y explicar. Los iconos se exportaron de un SVG propio con Chrome sin instalar nada.

**Etapa 7:** back: `helmet` 8.3.0 (encabezados de seguridad, ya previsto en la tabla). Front: sin dependencias nuevas (los encabezados van en `next.config.ts`). La revisión en Chrome usó `puppeteer-core` en una carpeta temporal, fuera del repositorio.

| Proyecto | Paquete | Para qué | Por qué no otra cosa |
|---|---|---|---|
| back | `express` | Servidor HTTP | Lo decidió el equipo; ligero |
| back | `zod` | Validar entradas y variables de entorno | Lo decidió el equipo; también es la fuente del OpenAPI |
| back | ~~`@asteasolutions/zod-to-openapi`~~ → `z.toJSONSchema` de Zod 4 (E3) | Generar el OpenAPI desde los esquemas Zod | Viene con Zod: cero dependencias extra y siempre compatible con nuestra versión |
| back | `drizzle-orm` + `drizzle-kit` (dev) | Consultas tipadas y migraciones SQL versionadas | Lo decidió el equipo |
| back | Driver de Postgres: **`pg`** (decidido en E2) | Conexión con pool | Funciona igual contra Docker y contra la cadena con pool de Neon (`-pooler`); `@neondatabase/serverless` no sirve contra el Postgres local. Se verifica en Vercel en E3 |
| back | **`bcryptjs`** (decidido en E3) | Hash de contraseñas | JavaScript puro: no compila código nativo en Windows ni en Vercel. Costo 10 (4 en las pruebas) |
| back | `cookie-parser` | Leer la cookie de sesión | Express 5 no lee cookies por sí mismo |
| back | `helmet` | Encabezados de seguridad | **Se usa (E7)**, en `shared/seguridad.ts`. Su CSP permite el CDN de Swagger (jsDelivr) |
| back | `@vercel/functions` | `attachDatabasePool(pool)` en Vercel | Lo recomienda la documentación de Vercel para cerrar a tiempo las conexiones de `pg` |
| back (dev) | `typescript`, `tsx`, `vitest`, `supertest`, `@types/*` | Compilar, correr en local y probar | `tsx` ejecuta TS sin un paso extra de compilación |
| back | Swagger UI | Mostrar `/api/docs` | Página HTML que carga `swagger-ui-dist` desde un CDN con versión fija: sin dependencia y evita el problema de la pantalla en blanco en Vercel |
| front | `next`, `react`, `react-dom`, `tailwindcss` | Base de la web | Lo decidió el equipo |
| front | shadcn/ui (copia componentes; trae Radix, `lucide-react`, `cn`, `class-variance-authority`) | Componentes accesibles | Lo decidió el equipo. Solo se agregaron los 13 que se usan |
| front | `react-day-picker` (vía el `Calendar` de shadcn/ui) | Calendario de reserva | Viene con el componente de shadcn/ui |
| front | `sonner` (vía shadcn/ui) | Avisos cortos (código copiado, reserva cancelada, horario ganado por otro) | **Se usa (E4)**, sin `next-themes` |
| front | `openapi-fetch` | Cliente pequeño que usa los tipos generados | **Se usa (E4)**: si una ruta o un campo no coincide con la API, falla la compilación |
| front (dev) | `openapi-typescript` | Generar los tipos del OpenAPI | Lo decidió el equipo |
| front | Service worker | PWA | **Hecho (E6):** `src/pwa/sw.ts` compilado con `tsc` a `public/sw.js`, siguiendo la guía oficial de Next.js, sin librería. Serwist se descartó: 3 paquetes más para algo que son ~100 líneas (ver arriba) |

## 8. Decisiones de diseño y riesgos a verificar

| Tema | Propuesta | Se verifica en |
|---|---|---|
| Horas | `fecha date`, `inicio_min` y `fin_min` enteros con `CHECK (0 <= inicio_min < fin_min <= 1440)`. La duración es un múltiplo del bloque del espacio | E2 |
| Horario de atención, bloques y precios | Columnas en `espacios` (apertura, cierre, duración del bloque, precio por hora en centavos), editables con el seed. Así son configurables sin tocar código | E1, E2 |
| Dinero | Enteros en centavos (evita errores de decimales) | E2 |
| Código de reserva | Código corto aleatorio (`crypto`), mostrado una sola vez al cliente; en la base se guarda su hash. Cancelar pide código + correo | E2 |
| Zona horaria | "Hoy" y "ahora" se calculan en `America/Mexico_City` con `Intl` (sin dependencias) | E2 |
| Clientes frecuentes | Consulta que agrupa las reservas por correo (sin una tabla extra). Si hacen falta promociones, se evalúa una tabla `clientes` | E1, E3 |
| Sedes y roles | Tabla `sedes` (horario y bloque por sede). `usuarios.rol` ∈ {`admin`, `encargado`, `consulta`}; `sede_id` vacío solo para el admin global. Cada consulta de admin se filtra por la sede del usuario | E1, E3 |
| Sesión | Tabla `sesiones` (hash del token, usuario, expiración). Cookie `HttpOnly; Secure; SameSite=Lax; Path=/` | E3 |
| CSRF | Token por sesión que el front envía en un encabezado en cada POST, PATCH o DELETE de admin, más una revisión de `Origin` | E3 |
| Límite de intentos y anti-spam | Tabla `limites` (clave, ventana, conteo) en la base, porque en Vercel no hay memoria compartida. **Revisado en E7:** en IPv6 se cuenta por bloque /64 y reservar tiene además un tope de 20 por día | E3, E7 |
| **IP real a través del reenvío** | **Hecho en E3:** `front_proyecto/src/proxy.ts` (el middleware de Next 16 se llama `proxy`) borra lo que mande el cliente y agrega `x-ip-visitante` + `x-reenvio-secreto`. La API (`shared/ip.ts`) solo cree esa IP si el secreto coincide; si no, en Vercel usa `x-forwarded-for` (Vercel lo sobrescribe, según su documentación) y en local la dirección de la conexión. Probado en local; falta confirmarlo en Vercel | E3 |
| Entrada de Express en Vercel | **Confirmado en la documentación:** detecta `src/app.ts` con export por defecto y ESM. `@vercel/node` 34 compila TypeScript 7 con su modo nativo. Falta confirmarlo desplegando (plan B: Render) | E3 |
| Swagger en blanco | **Hecho:** Swagger UI 5.36.0 desde jsDelivr con versión fija e integridad SRI. Falta verificarlo en la URL pública | E3 |
| Rutas de admin en Swagger | Requieren sesión igual que cualquier llamada; Swagger no muestra secretos | E3, E7 |
| Base local y de pruebas | **Hecho en E2:** PostgreSQL 18 en Docker (`back_proyecto/docker-compose.yml`), puerto **5433** (el 5432 lo ocupa un PostgreSQL nativo), bases `reservas_dev` y `reservas_test` (`DATABASE_URL_TEST`). Las pruebas migran la base de pruebas solas y la vacían antes de cada prueba. pgAdmin se conecta a `localhost:5433`. Producción: Neon | E2 |

## 9. Subir el repositorio a GitHub

El documento recomienda Git y GitHub como evidencia de avance. El repositorio local ya existe (`git init`, rama `main`) y **ya está publicado en `origin/main`**. Referencia, por si hay que repetirlo en otra computadora:

1. Decidan en qué cuenta va (ver pregunta 6) y si será **público** (la maestra lo puede ver sin invitación) o **privado** (hay que invitarla como colaboradora).
2. Con GitHub CLI (`gh`, ya instalado en esta computadora):
   ```
   gh auth login
   gh repo create reservaciones-tic --private --source . --remote origin --push
   ```
   O desde la web: crear el repositorio **vacío** (sin README ni `.gitignore`) y luego:
   ```
   git remote add origin https://github.com/USUARIO/reservaciones-tic.git
   git push -u origin main
   ```
3. Después de cada commit: `git push`.
4. Antes de cada push, revisar que no se suba ningún `.env` (el `.gitignore` ya los excluye).

> El nombre `reservaciones-tic` es una sugerencia. Ojo: `docs/` incluye el documento de la maestra; si el repositorio es público, confirmen que no hay problema en publicarlo.

## 10. Respuestas del equipo (2026-11-28)

Todo queda configurable (seed o variables de entorno). Los datos que no vienen del negocio real se marcan como *de ejemplo* en el reporte.

| Tema | Decisión |
|---|---|
| Tipo de espacio | Canchas |
| Sedes | Dos sedes: **La Bombonera** (3 canchas de fútbol 7) y **Liga San Andrés Cholula** (4 campos de fútbol 11). Se puede agregar alguna ficticia si hace falta para la demo |
| Horario | Todos los días, de 8:00 a 22:00 (de ejemplo, configurable por sede) |
| Bloques | 60 min; una reserva dura de 1 a 3 bloques seguidos |
| Precio | De ejemplo: $400 MXN/h fútbol 7; el de fútbol 11 se define en el seed. Configurable por espacio |
| Anticipo | 50 % del total, simulado |
| Anticipación | Desde hoy hasta 30 días adelante; no se aceptan horarios que ya empezaron |
| Cancelación | Hasta 2 horas antes del inicio, con código + correo |
| Datos del cliente | Nombre, correo y teléfono (opcional). El cliente no tiene cuenta |
| Roles (máximo 3) | `admin` (global), `encargado` (gestiona su sede) y `consulta` (solo ve su sede; sirve como la extranet de U3). Ver `docs/diagramas/er-diagrama.md` |
| Base de datos local | PostgreSQL en **Docker** para desarrollo y pruebas, visible desde pgAdmin. Producción sigue en Neon (gratis, sin tarjeta). La configuración de Docker se crea en la etapa 2 |
| Cronograma y equipo | No se incluyen en el plan (el equipo lo considera irrelevante) |
| Máquina virtual | No se pide |
| GitHub | Remoto `origin` ya enlazado |
