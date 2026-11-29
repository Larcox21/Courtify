# back_proyecto: API de reservaciones

API del sistema de reservaciones de canchas (Proyecto 2, TIP-1017). Toda la lógica del negocio y el acceso a la base de datos viven aquí.

> **Estado (etapa 2):** base de datos, migraciones, datos demo y la lógica de `espacios` y `reservas` con sus pruebas. Las rutas HTTP (Express), el login y Swagger llegan en la etapa 3.

## Requisitos

- Node.js 24 o más nuevo y pnpm 10.
- Docker Desktop (para el PostgreSQL de desarrollo y pruebas).

## Primera vez

```bash
cd back_proyecto
pnpm install
cp .env.example .env      # y cambia la contraseña en las 3 líneas donde aparece
pnpm db:up                # arranca PostgreSQL 18 en Docker (puerto 5433)
pnpm db:migrate           # crea las tablas en la base de desarrollo
pnpm db:seed              # carga las 2 sedes y 7 canchas de ejemplo
pnpm test                 # corre las pruebas contra la base de pruebas
```

Si la terminal no encuentra `docker`, ábrela de nuevo (pasa cuando se abrió antes de instalar Docker Desktop).

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm db:up` / `pnpm db:down` | Arranca o detiene el contenedor de PostgreSQL (los datos se conservan en un volumen) |
| `pnpm db:generate` | Genera una migración SQL nueva después de cambiar `src/db/schema.ts` |
| `pnpm db:migrate` | Aplica las migraciones pendientes a `DATABASE_URL` |
| `pnpm db:seed` | Carga los datos demo si la base no tiene sedes |
| `pnpm test` | Pruebas con Vitest contra `DATABASE_URL_TEST` (la migra sola y la vacía antes de cada prueba) |
| `pnpm typecheck` | Revisa los tipos de TypeScript |

## Ver la base en pgAdmin

Registrar un servidor nuevo con: host `localhost`, puerto **5433**, usuario y contraseña de tu `.env` (`POSTGRES_USER`, `POSTGRES_PASSWORD`). Hay dos bases: `reservas_dev` (desarrollo) y `reservas_test` (pruebas; se borra en cada prueba).

El puerto 5432 no se usa porque en esta computadora ya lo ocupa un PostgreSQL instalado en Windows.

## Cómo está organizado

```
src/
├── db/                 conexión, esquema, migraciones SQL, datos demo y ayudantes de pruebas
├── shared/             configuración, errores, validación y hora de México
└── modules/
    ├── espacios/       sedes y canchas
    └── reservas/       disponibilidad, reservar y cancelar
```

Cada módulo separa `schemas` (qué datos acepta), `service` (reglas del negocio), `repository` (único que consulta la base) e `index.ts` (lo que otros módulos pueden usar).

## Cómo se evitan los empalmes

La base de datos tiene la restricción `EXCLUDE reservas_sin_empalme` (migración `0001_reservas_sin_empalme.sql`). La reserva se guarda en un solo paso, sin revisar antes; si se empalma con otra activa, PostgreSQL la rechaza con el error `23P01`, y el servicio responde **409 "Horario no disponible"**. Así ni dos solicitudes al mismo tiempo pueden pasar. Las pruebas `reservas.crear.test.ts` y `db/restricciones.test.ts` lo demuestran.
