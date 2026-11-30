# Seguridad: amenazas y cómo las evitamos

> Etapa 7 (2026-11-29). Este documento es la "síntesis de amenazas y cómo las evitamos" que pide el entregable de la U4, y se integra al reporte en la etapa 9.
> Cada fila dice **dónde** está la defensa en el código y **qué prueba automática** la demuestra (`pnpm test` en `back_proyecto`; 145 pruebas, todas pasan).

## 1. Tabla: amenaza → cómo la evitamos

| # | Amenaza | Qué podría pasar | Cómo la evitamos | Dónde está | Prueba que lo demuestra |
|---|---|---|---|---|---|
| 1 | **Inyección SQL** | Alguien escribe código SQL en un campo (`' OR '1'='1`, `DROP TABLE`) para leer o borrar datos | Todas las consultas son **parametrizadas** (Drizzle manda el texto aparte de la consulta). Además, cada dato se valida con Zod antes de llegar a la base: un número debe ser número y un correo, correo | `*.repository.ts`, `*.schemas.ts` | `seguridad.test.ts` › inyección SQL (login, cancelar, URL y nombre guardado) |
| 2 | **Robo de contraseñas** (base filtrada) | Si alguien copiara la base, vería las contraseñas | Solo se guarda el **hash bcrypt** (costo 10). Los tokens de sesión y los códigos de reserva también se guardan con hash (SHA-256) | `auth/contrasenas.ts`, `auth/auth.service.ts`, `reservas/codigo.ts` | `auth.test.ts` › "guarda las contraseñas y los tokens con hash, nunca en texto" |
| 3 | **Robo de contraseñas** (adivinarlas a la fuerza) | Un programa prueba miles de contraseñas | **Límite de intentos**: 10 logins cada 15 min por IP (en IPv6, por bloque /64), guardado en la base. El mismo mensaje si falla el correo o la contraseña, y el mismo tiempo de respuesta (no se puede saber qué correos existen) | `auth/limites.ts`, `shared/ip.ts`, `auth/auth.service.ts` | `auth.test.ts` › "después de 10 intentos responde 429…" y "responde el mismo 401…"; `ip.test.ts` |
| 4 | **Robo de la sesión** | Un script roba la cookie y entra como el encargado | Cookie `HttpOnly` (JavaScript no la puede leer), `Secure` (solo HTTPS), `SameSite=Lax`, 8 horas como máximo. Al salir se borra también en la base | `auth/auth.middlewares.ts` | `auth.test.ts` › "…una cookie segura", "una sesión vencida ya no sirve", logout |
| 5 | **CSRF** (otro sitio actúa a nombre del encargado) | Una página maliciosa manda "cancelar reserva" usando la sesión abierta del encargado | Cada cambio del panel exige el **token CSRF** de la sesión en el encabezado `X-CSRF-Token` (otro sitio no lo conoce) y un `Origin` permitido. La cookie es `SameSite`. La API no manda encabezados CORS, así que otro sitio no puede leer sus respuestas | `auth/auth.middlewares.ts` (`revisarCsrf`, `revisarOrigen`) | `reservas.panel.test.ts` › "sin el token CSRF, o desde otro sitio, responde 403"; `auth.test.ts` › "rechaza (403) un login enviado desde otro sitio" |
| 6 | **XSS** (meter un script en la página) | Un cliente escribe `<script>…</script>` como nombre y se ejecuta en el panel del encargado | React **siempre escapa** el texto (nunca usamos `dangerouslySetInnerHTML`). La API responde JSON con `nosniff`. Segunda capa: **CSP** en la web y en la API, que solo deja cargar scripts de nuestro dominio (y de jsDelivr para Swagger) | Front: `next.config.ts`; API: `shared/seguridad.ts` | `seguridad.test.ts` › XSS; `app.test.ts` › encabezados de seguridad. En Chrome: el nombre `<b>…</b>` se ve tal cual (etapa 4) |
| 7 | **Clickjacking** | Otro sitio muestra `/admin` dentro de un marco invisible y engaña al encargado para que dé clic en "Cancelar" | `frame-ancestors 'none'` y `X-Frame-Options: DENY`: ningún sitio puede meter nuestras páginas en un iframe | `next.config.ts`, `shared/seguridad.ts` | `app.test.ts` › encabezados; en Chrome, el iframe de `/admin` queda bloqueado (etapa 7) |
| 8 | **Fraude en pagos** | El cliente cambia el precio o el anticipo antes de enviarlo | El servidor **calcula** el total y el anticipo con el precio guardado en la base; lo que mande el cliente se ignora. El pago es **simulado**: nunca se piden datos de tarjeta y la pantalla lo dice | `reservas/reservas.reglas.ts` (`calcularMontos`), `features/reservas/paso-datos.tsx` | `seguridad.test.ts` › fraude en el pago |
| 9 | **Spam de reservas** | Un programa aparta todas las canchas con datos falsos | 10 reservas por hora **y** 20 por día por IP (en IPv6, por bloque /64). Hay que aceptar los términos | `auth/limites.ts`, `reservas/reservas.routes.ts` | `reservas.rutas.test.ts` › "la 11.ª en una hora…", "la 21.ª en 24 horas…", "en IPv6…" |
| 10 | **Falsificar la IP** para saltarse los límites | Mandar un encabezado con una IP inventada en cada intento | La web manda la IP real junto con un **secreto** que solo conocen la web y la API; sin el secreto, la API no le cree | `front_proyecto/src/proxy.ts`, `shared/ip.ts` | `reservas.rutas.test.ts` › "no se puede esquivar el límite inventando la IP…"; en Vercel se comprobó en la etapa 3 |
| 11 | **Doble reserva** (dos personas al mismo tiempo) | Dos solicitudes simultáneas pasan la revisión y se guardan las dos | La **base de datos** lo impide con la restricción `EXCLUDE` (`reservas_sin_empalme`); la API responde 409 | `db/migrations/0001_reservas_sin_empalme.sql` | `reservas.crear.test.ts` › "de 10 solicitudes al mismo tiempo… solo 1 se guarda" |
| 12 | **Cancelar la reserva de otra persona** | Adivinar códigos de reserva | El código es aleatorio (8 caracteres, unos 1.1 billones de combinaciones), se pide **junto con el correo**, el mensaje no dice cuál dato falló y hay límite de 10 intentos cada 15 min | `reservas/codigo.ts`, `reservas/reservas.service.ts` | `reservas.cancelar.test.ts` › "responde lo mismo (404)…"; `reservas.rutas.test.ts` › 429 |
| 13 | **Datos personales a la vista** | La consulta pública de horarios revela quién reservó | La disponibilidad solo devuelve horas y "libre/ocupado". Las respuestas del panel llevan `Cache-Control: no-store` (no se guardan en ningún caché) y el service worker nunca guarda `/api` ni `/admin` | `reservas/reservas.service.ts`, `shared/seguridad.ts`, `pwa/sw.ts` | `reservas.rutas.test.ts` › "…NO devuelve datos personales"; `app.test.ts` › no-store |
| 14 | **Personal viendo otra sede** o haciendo más de lo que su rol permite | El encargado de una sede ve o cancela reservas de la otra | La API exige sesión en cada ruta del panel (también desde Swagger) y filtra por la sede del usuario; el rol `consulta` no cancela ni ve reportes | `auth/permisos.ts`, `*.routes.ts` | `reservas.panel.test.ts` (sin sesión, otra sede, rol consulta); `reportes.test.ts` |
| 15 | **Datos inválidos** | Horas invertidas, fechas pasadas, campos vacíos, cuerpos enormes | Validación con Zod en el servidor, reglas en hora de México, cuerpo de máximo 10 KB y errores 4xx sin detalles internos | `*.schemas.ts`, `reservas.reglas.ts`, `app.ts`, `shared/manejador-errores.ts` | `reservas.validacion.test.ts`, `app.test.ts` |
| 16 | **Secretos en el repositorio** | La contraseña de la base o del admin queda pública en GitHub | Todo va en variables de entorno; `.gitignore` excluye los `.env`; Swagger no muestra secretos | `.gitignore`, `.env.example`, `shared/config.ts` | `docs.test.ts` › "no muestra secretos…"; historial de Git revisado en la etapa 7 (solo hay `.env.example`) |
| 17 | **Dependencias con fallas conocidas** | Una librería vieja trae una vulnerabilidad | Versiones fijas, pocas dependencias y `pnpm audit` | `package.json` | `pnpm audit`: web sin hallazgos; API, 1 moderado solo de desarrollo (ver §3) |

## 2. Lo que se encontró y se corrigió en la etapa 7

La revisión de seguridad se hizo **a mano** sobre todo el código: la skill `/security-review` solo revisa cambios pendientes y no había ninguno. La de calidad se hizo con `/code-review` sobre `back_proyecto/src` y `front_proyecto/src`.

| ID | Hallazgo | Arreglo | Commit |
|---|---|---|---|
| S1 | La web no mandaba encabezados de seguridad: `/admin` se podía abrir dentro de un iframe de otro sitio (clickjacking) y no había CSP | CSP, `frame-ancestors 'none'`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y HSTS en `next.config.ts` | `f780209` |
| S2 | La API no mandaba encabezados de seguridad y Swagger tenía un script dentro del HTML | `helmet` con CSP (solo scripts propios y de jsDelivr); Swagger arranca desde `/api/docs/iniciar.js` | `df7ca31` |
| S3 | Con IPv6 se podían esquivar los límites cambiando de dirección (a una casa se le da un bloque /64 con millones de direcciones) | Los intentos se cuentan por bloque /64 | `5718e87` |
| S4 | Las respuestas del panel y de la sesión (datos personales y token CSRF) no decían "no guardar en caché" | `Cache-Control: no-store` en `/api/admin` y `/api/auth` | `df7ca31` |
| S5 | 10 reservas por hora permitían hasta 240 al día desde una sola IP | Segundo tope de 20 por día | `5718e87` |
| CR1 | `/reservar?fecha=2026-11-40` rompía la página | Solo se acepta un día que exista | `be12181` |
| CR2 | Una sede sin canchas activas trababa `/reservar` (y en la landing salía "$∞ por hora") | Esas sedes no se muestran | `be12181` |
| CR3 | "Cerrar sesión" parecía funcionar aunque la API no hubiera cerrado la sesión (en una computadora compartida, el siguiente seguía entrando) | Si falla, la sesión sigue abierta en pantalla con un aviso | `be12181` |
| CR4 | Un cuerpo con un `charset` no aceptado respondía 500 | Responde su error 4xx | `daf14f4` |
| CR5 | La ocupación por día podía pasar del 100 % si se desactivaba una cancha con reservas | Solo cuenta canchas activas, igual que el total | `daf14f4` |
| CR6 | El paso 2 de reservar decía "revisa los campos en rojo" sin marcar ninguno | Solo marca los campos de la pantalla; si falla otro dato, muestra el mensaje de la API | `be12181` |
| CR7 | En reportes, poner solo una fecha usaba el mes actual para la otra | La otra sale del mes de esa fecha | `daf14f4` |
| CR8 | `GET /api/salud` consulta la base sin pasar por un repositorio | Se dejó así (es un `SELECT 1`) y se anotó como excepción en `back_proyecto/CLAUDE.md` | `daf14f4` |
| CR9 | El proxy de la web confía en `x-forwarded-for` | Es seguro en Vercel; se documentó la condición (ver §3) | `daf14f4` |

Cada arreglo tiene su prueba. Las de S3 y S5 se comprobaron quitando el arreglo: sin él, la prueba falla. Los arreglos del front se comprobaron en Chrome (fechas imposibles, cerrar sesión sin red, sin desplazamiento horizontal a 360, 768, 1024 y 1440 px).

## 3. Riesgos que aceptamos (y por qué)

Ningún sistema es 100 % seguro. Estos son los puntos débiles que conocemos, para poder explicarlos con honestidad:

- **La CSP de la web permite `'unsafe-inline'` en los scripts.** Next.js escribe scripts dentro del HTML; la alternativa (nonces) obligaría a generar cada página en cada visita y perder las páginas estáticas. La defensa principal contra XSS es que React escapa todo el texto; la CSP es una segunda capa que igual bloquea scripts de otros sitios. Guía: [Next.js, Content Security Policy](https://nextjs.org/docs/app/guides/content-security-policy) (consultada en la copia local de la documentación, `node_modules/next/dist/docs`).
- **El límite de login es por IP, no por cuenta.** Alguien con muchas IP podría seguir probando contraseñas despacio. No bloqueamos la cuenta porque entonces cualquiera podría dejar al admin sin entrar con 10 intentos falsos. Las contraseñas demo son largas y aleatorias (mínimo 12 caracteres).
- **La consulta de horarios (`/api/disponibilidad`) no tiene límite.** Solo lee datos públicos y Vercel absorbe el tráfico; no expone datos personales.
- **El proxy de la web solo es seguro en Vercel.** Vercel reescribe `x-forwarded-for`; en otro hosting, el visitante podría inventarlo. El hosting de la web está fijado en Vercel (`CLAUDE.md`). Si se cambia, hay que revisar `front_proyecto/src/proxy.ts`.
- **`pnpm audit` marca una falla moderada en `esbuild`** (GHSA-67mh-4wv8-2f99) que llega por `drizzle-kit`. Solo afecta al servidor de desarrollo de esbuild, que no usamos, y no se instala en producción.
- **bcrypt solo usa los primeros 72 bytes** de la contraseña. Es una limitación conocida del algoritmo; no afecta a contraseñas normales.
- **Sin verificación en dos pasos (2FA)** para el personal. Para una demo escolar se consideró excesivo.
- Es una **demo pública con datos ficticios**: la web lo avisa en todas las páginas y pide no escribir datos sensibles.

## 4. Cómo comprobarlo

```bash
cd back_proyecto
pnpm test         # 145 pruebas, incluidas las de esta tabla
pnpm audit        # dependencias con fallas conocidas
curl -sI https://courtify-b7sw.vercel.app/admin       # encabezados de la web (CSP, X-Frame-Options...)
curl -sI https://courtify-b7sw.vercel.app/api/salud   # encabezados de la API (helmet)
```

En Chrome DevTools › Console, una página sin errores de "Content Security Policy" confirma que la CSP no rompe nada.
