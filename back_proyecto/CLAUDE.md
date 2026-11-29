# CLAUDE.md (back_proyecto)

Reglas de esta carpeta. Las generales están en el `CLAUDE.md` de la raíz.

## Comandos

```bash
pnpm dev            # API en http://localhost:4000 (Swagger: /api/docs)
pnpm db:up          # PostgreSQL 18 en Docker, puerto 5433
pnpm db:migrate     # migraciones a DATABASE_URL
pnpm db:seed        # catálogo demo (si no hay sedes) y usuarios demo (si no hay usuarios)
pnpm db:generate    # nueva migración tras cambiar src/db/schema.ts
pnpm test           # Vitest contra DATABASE_URL_TEST
pnpm typecheck      # tsc --noEmit
```

Si `docker` no está en el PATH de la terminal (se abrió antes de instalar Docker Desktop): `%LOCALAPPDATA%\Programs\DockerDesktop\resources\bin\docker.exe`.

## Reglas

- TypeScript `strict`, ESM (`"type": "module"`): los imports locales terminan en `.js`.
- Flujo: rutas → controlador → servicio → repositorio. Solo `*.repository.ts` consulta la base. Las reglas del negocio van en el servicio o en `*.reglas.ts` (funciones puras).
- Otro módulo se usa solo por su `index.ts`.
- Errores esperados: lanza `ErrorApp` (`src/shared/errores.ts`) con estado HTTP y código fijo.
- Entradas de afuera: valida con el esquema Zod del módulo usando `validar()`.
- Fechas `"AAAA-MM-DD"` (`date` en modo `string`), horas en minutos, dinero en centavos. "Ahora" siempre con `momentoEnMexico()`; los servicios reciben `instante` para poder probarlos.
- No revisar empalmes antes de insertar: la restricción `EXCLUDE` decide y `23P01` se convierte en 409.
- Las columnas usan los nombres del diagrama ER (`snake_case`).
- La restricción `EXCLUDE` vive en una migración hecha a mano (`drizzle-kit generate --custom`), no en `schema.ts`.
- Las pruebas usan `reiniciarBase()` (vacía todo y carga el catálogo demo: espacios 1-3 F7, 4-7 F11) y un "ahora" fijo (`AHORA` en `modules/reservas/pruebas.ts`).
- No guardes nada en memoria entre peticiones (en Vercel no hay memoria compartida). Sesiones y límites van en la base.
- Express 5: los controladores `async` pueden lanzar `ErrorApp` sin `try/catch`; `manejador-errores.ts` responde `{ error: { codigo, mensaje } }`.
- Rutas del panel: `requiereSesion` → `requiereRol(...)` → `revisarCsrf` (si cambia algo). Filtra por sede con `sedeVisible()` / `exigirMismaSede()` de `auth`.
- Cada ruta nueva se documenta en el `*.docs.ts` de su módulo, con esquemas Zod de entrada **y** de respuesta. `docs.test.ts` exige que coincida con `docs/diagramas/endpoints.md`. Después, en el front: `pnpm api:tipos`.
- IP para límites: siempre `ipDelVisitante(req)` (`shared/ip.ts`), nunca `req.ip`.
- Pruebas HTTP: `src/shared/pruebas-http.ts` (`api()`, `iniciarSesionComo(rol)`, `esperarError`). Usan la hora real: reserva "mañana en México".
