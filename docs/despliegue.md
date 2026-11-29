# Despliegue (Neon + Vercel Hobby)

> **Estado:** guía del **primer despliegue de prueba** (etapa 3). En la etapa 8 se completa con respaldo, restauración y el despliegue final.

Todo es gratis y sin tarjeta. Vercel Hobby es para uso **personal y no comercial** (un proyecto escolar entra ahí). Antes de empezar, revisen los términos vigentes: <https://vercel.com/legal/terms> y los límites del plan gratuito de Neon: <https://neon.com/pricing>.

```
navegador ──▶ web (Vercel, front_proyecto) ──/api reenviado──▶ API (Vercel, back_proyecto) ──▶ Neon (PostgreSQL)
```

**Regla de oro:** las cadenas de conexión, contraseñas y secretos se pegan **solo** en Neon, en el panel de Vercel o en tu terminal. Nunca en Git, en el chat ni en capturas para el reporte.

## 1. Base de datos en Neon

1. Entra a <https://neon.com> y crea una cuenta (puede ser con GitHub). Plan **Free**.
2. Crea un proyecto: nombre `reservas`, la versión de PostgreSQL más reciente y la región **AWS US East (N. Virginia)**. Es la misma región donde Vercel corre las funciones por defecto (`iad1`), así la API y la base quedan cerca.
3. En **Connect** copia dos cadenas:
   - **Con pool** (*Connection pooling* activado; el host lleva `-pooler`): es la que usará la API en Vercel.
   - **Directa** (sin `-pooler`): solo para correr las migraciones desde tu computadora.

## 2. Crear las tablas y los datos demo en Neon (desde tu computadora)

Elige tres contraseñas demo **nuevas** (12 caracteres o más, distintas de las de tu `.env` local). Abre una terminal **PowerShell** tuya (no la de Claude) y ejecuta:

```powershell
cd back_proyecto
$env:DATABASE_URL = 'PEGA-AQUI-LA-CADENA-DIRECTA'
$env:DEMO_PASSWORD_ADMIN = '...'
$env:DEMO_PASSWORD_ENCARGADO = '...'
$env:DEMO_PASSWORD_CONSULTA = '...'
pnpm db:migrate
pnpm db:seed
```

- Usa **comillas simples**: con comillas dobles, PowerShell trata lo que sigue a un `$` como variable (`"Clave$abc"` se vuelve `Clave`).
- En la cadena de Neon cambia `sslmode=require` por `sslmode=verify-full`. Es el mismo nivel de seguridad que ya aplica `pg`, pero explícito, y quita su aviso "SECURITY WARNING" sobre los modos SSL. Usa esa misma cadena en Vercel.
- Cada contraseña demo debe tener **12 caracteres o más**, o `pnpm db:seed` la rechaza.
- Si por error pegas una cadena de conexión o una contraseña en un chat, cámbiala: en Neon, **Branches › main › Roles › Reset password**.

Debe decir "Migraciones aplicadas", "Catálogo demo cargado" y "Usuarios demo creados". Las variables de `$env:` desaparecen al cerrar la terminal. Guarda las contraseñas demo en un gestor de contraseñas: son las del login de la demo.

## 3. Generar el secreto de reenvío

En la misma terminal:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Cópialo: va en **los dos** proyectos de Vercel como `SECRETO_REENVIO`.

## 4. Proyecto de la API en Vercel

1. Entra a <https://vercel.com> y crea una cuenta **Hobby** con GitHub. Debe ser una cuenta de GitHub **con acceso al repositorio** (si el repositorio es de otra cuenta, el dueño instala la app de Vercel en él o crea la cuenta de Vercel).
2. **Add New › Project** › importa el repositorio.
3. **Root Directory:** `back_proyecto`. El *framework preset* debe detectarse como **Express** (si no, elígelo).
4. **Environment Variables:**

   | Nombre | Valor |
   |---|---|
   | `DATABASE_URL` | La cadena **con pool** de Neon |
   | `SECRETO_REENVIO` | El secreto del paso 3 |
   | `ORIGENES_PERMITIDOS` | Por ahora `https://ejemplo.invalid` (se corrige en el paso 6) |

5. **Deploy.** Al terminar, anota la URL (algo como `https://NOMBRE-api.vercel.app`) y ábrela con `/api/salud` al final: debe mostrar `{"ok":true}`.

## 5. Proyecto de la web en Vercel

1. **Add New › Project** › importa **el mismo** repositorio otra vez.
2. **Root Directory:** `front_proyecto` (preset **Next.js**).
3. **Environment Variables:**

   | Nombre | Valor |
   |---|---|
   | `API_URL` | La URL de la API del paso 4, **sin** `/` al final |
   | `SECRETO_REENVIO` | El mismo secreto del paso 3 |

4. **Deploy.** Anota la URL de la web (`https://NOMBRE-web.vercel.app`).

## 6. Conectar el panel con la web

1. En el proyecto de la **API**: **Settings › Environment Variables** › edita `ORIGENES_PERMITIDOS` con las dos URLs separadas por coma, sin `/` al final:
   `https://NOMBRE-web.vercel.app,https://NOMBRE-api.vercel.app`
2. **Deployments** › en el último despliegue, **⋯ › Redeploy**. Las variables nuevas solo se aplican al volver a desplegar.

## 7. Comprobar (criterio de "listo" de la etapa 3)

Con la URL de la **web**:

- `/api/salud` → `{"ok":true}` (pasa por el reenvío).
- `/api/docs` → Swagger se ve completo, no en blanco.
- En Swagger, `POST /api/auth/login` con `admin@reservas.example` y su contraseña demo → 200; luego `GET /api/auth/sesion` → 200 (la cookie quedó en el dominio de la web).

Para que Claude lo verifique, pásale **solo las dos URLs** (nunca las contraseñas ni las cadenas de conexión).

## Notas

- Cada `git push` a `main` vuelve a desplegar los dos proyectos.
- Los **dos** proyectos deben crearse en la cuenta de Vercel del dueño del repositorio. Desde otra cuenta, Vercel no conecta el repositorio: crea una copia con un commit "Initial commit" y los `git push` ya no le llegan.
- Si **Redeploy** no deja crear el despliegue (pasa con despliegues hechos con una configuración vieja), haz un `git push` a `main`.
- En GitHub, cada commit muestra un estado por proyecto de Vercel (`Vercel – nombre`): sirve para ver si los dos se desplegaron.
- Prueba de la IP real: en el SQL Editor de Neon, `select clave, conteo from limites;` debe mostrar la IP pública del visitante, aunque la petición haya mandado una IP falsa.
- Si cambias `API_URL` en la web, hay que volver a desplegar la web: el reenvío se arma al compilar.
- Plan B para la API, si Vercel no funcionara: Render gratuito con la misma base en Neon. No se cambia sin consultarlo.
