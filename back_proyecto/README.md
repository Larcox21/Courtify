# back_proyecto: API de reservaciones

API del sistema de reservaciones de canchas (Proyecto 2, TIP-1017). Toda la lógica del negocio y el acceso a la base de datos viven aquí.

> **Estado (etapa 3):** API Express completa (rutas públicas, login del personal, panel y reportes), Swagger en `/api/docs` y pruebas por HTTP con Supertest.

## Requisitos

- Node.js 24 o más nuevo y pnpm 10.
- Docker Desktop (para el PostgreSQL de desarrollo y pruebas).

## Primera vez

```bash
cd back_proyecto
pnpm install
cp .env.example .env      # cambia las contraseñas, el secreto y las contraseñas demo
pnpm db:up                # arranca PostgreSQL 18 en Docker (puerto 5433)
pnpm db:migrate           # crea las tablas en la base de desarrollo
pnpm db:seed              # carga las 2 sedes, 7 canchas y los 3 usuarios demo
pnpm test                 # corre las pruebas contra la base de pruebas
pnpm dev                  # API en http://localhost:4000/api y Swagger en /api/docs
```

Si la terminal no encuentra `docker`, ábrela de nuevo (pasa cuando se abrió antes de instalar Docker Desktop).

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Arranca la API en `http://localhost:4000` y la reinicia al guardar cambios |
| `pnpm db:up` / `pnpm db:down` | Arranca o detiene el contenedor de PostgreSQL (los datos se conservan en un volumen) |
| `pnpm db:generate` | Genera una migración SQL nueva después de cambiar `src/db/schema.ts` |
| `pnpm db:migrate` | Aplica las migraciones pendientes a `DATABASE_URL` |
| `pnpm db:seed` | Carga el catálogo demo si no hay sedes y los usuarios demo si no hay usuarios |
| `pnpm test` | Pruebas con Vitest contra `DATABASE_URL_TEST` (la migra sola y la vacía antes de cada prueba) |
| `pnpm typecheck` | Revisa los tipos de TypeScript |

## Usuarios demo (ficticios)

| Correo | Rol | Ve |
|---|---|---|
| `admin@reservas.example` | admin | Todas las sedes, reportes y cancelar |
| `encargado@reservas.example` | encargado | La Bombonera: reservas, cancelar y reportes |
| `consulta@reservas.example` | consulta | Liga San Andrés Cholula: solo ver reservas |

Las contraseñas son las de `DEMO_PASSWORD_*` en tu `.env` (nunca están en el código). El dominio `.example` está reservado: no es de nadie.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Base de datos (Docker en local; cadena con pool de Neon en producción) |
| `DATABASE_URL_TEST` | Base de pruebas (se borra en cada prueba) |
| `ORIGENES_PERMITIDOS` | Sitios desde donde se aceptan peticiones del panel (revisión de `Origin`) |
| `SECRETO_REENVIO` | Secreto compartido con la web para reenviar la IP real del visitante |
| `DEMO_PASSWORD_ADMIN`, `_ENCARGADO`, `_CONSULTA` | Contraseñas de los usuarios demo (solo las usa `pnpm db:seed`) |
| `PORT` | Puerto local (4000) |

## Swagger

`http://localhost:4000/api/docs`. Para probar el panel: ejecuta `POST /api/auth/login` desde Swagger (el navegador guarda la cookie), copia el `csrfToken` y pégalo en **Authorize › tokenCsrf** para las rutas que cambian algo.

## Ver la base en pgAdmin

Registrar un servidor nuevo con: host `localhost`, puerto **5433**, usuario y contraseña de tu `.env` (`POSTGRES_USER`, `POSTGRES_PASSWORD`). Hay dos bases: `reservas_dev` (desarrollo) y `reservas_test` (pruebas; se borra en cada prueba).

El puerto 5432 no se usa porque en esta computadora ya lo ocupa un PostgreSQL instalado en Windows.

## Cómo está organizado

```
src/
├── app.ts              arma Express y lo exporta (entrada en Vercel)
├── local.ts            listen en el puerto 4000 (solo en local)
├── db/                 conexión, esquema, migraciones SQL, datos demo y ayudantes de pruebas
├── docs/               documento OpenAPI y página de Swagger
├── shared/             configuración, errores, manejador de errores, IP real, validación y hora de México
└── modules/
    ├── auth/           login, sesión, CSRF, límites de intentos y permisos por sede
    ├── espacios/       sedes y canchas
    ├── reservas/       disponibilidad, reservar, cancelar y gestión del panel
    └── reportes/       ocupación, ingresos y clientes frecuentes
```

Cada módulo separa `routes` (URL y middlewares), `controller` (HTTP ↔ servicio), `service` (reglas del negocio), `repository` (único que consulta la base), `schemas` (qué acepta y devuelve, con Zod), `docs` (su parte del Swagger) e `index.ts` (lo que otros módulos pueden usar).

## Cómo se evitan los empalmes

La base de datos tiene la restricción `EXCLUDE reservas_sin_empalme` (migración `0001_reservas_sin_empalme.sql`). La reserva se guarda en un solo paso, sin revisar antes; si se empalma con otra activa, PostgreSQL la rechaza con el error `23P01`, y el servicio responde **409 "Horario no disponible"**. Así ni dos solicitudes al mismo tiempo pueden pasar. Las pruebas `reservas.crear.test.ts` y `db/restricciones.test.ts` lo demuestran.
