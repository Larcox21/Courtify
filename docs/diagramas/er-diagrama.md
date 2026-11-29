# Diagrama entidad-relación (propuesta)

> **Estado: aprobado el 2026-11-28; todavía no existe en código.** Es el diseño que se implementará en la etapa 2 con Drizzle y migraciones SQL. Cuando exista el esquema real, se comparará contra este diagrama (etapa 9).
>
> Versión exportable (etapa 1, mismo contenido): `er-diagrama.html`, imagen `img/er-diagrama.png`, fuente `fuentes/er-diagrama.json`.

Base de datos PostgreSQL con **6 tablas**: 4 del negocio y 2 técnicas (sesiones y límites de intentos).

```mermaid
erDiagram
    sedes ||--o{ espacios : "tiene"
    sedes |o--o{ usuarios : "asigna encargados"
    espacios ||--o{ reservas : "recibe"
    usuarios ||--o{ sesiones : "inicia"

    sedes {
        int id PK
        text nombre "La Bombonera, Liga San Andrés Cholula"
        text direccion
        int abre_min "minutos desde 00:00, ej. 480 = 8:00"
        int cierra_min "ej. 1320 = 22:00"
        int bloque_min "duración del bloque, 60"
    }

    espacios {
        int id PK
        int sede_id FK
        text nombre "Cancha 1, Campo 2"
        text tipo "futbol_7 o futbol_11"
        int precio_hora_centavos "40000 = 400 pesos"
        boolean activo
    }

    reservas {
        int id PK
        int espacio_id FK
        date fecha
        int inicio_min "ej. 600 = 10:00"
        int fin_min "ej. 720 = 12:00"
        text cliente_nombre
        text cliente_correo
        text cliente_telefono "opcional"
        text codigo_hash UK "el código se muestra una vez al cliente"
        int total_centavos
        int anticipo_centavos "pago simulado, 50 por ciento"
        text estado "activa o cancelada"
        timestamptz creada_en
        timestamptz cancelada_en "vacío si sigue activa"
    }

    usuarios {
        int id PK
        int sede_id FK "vacío para el admin global"
        text nombre
        text correo UK
        text password_hash "nunca la contraseña real"
        text rol "admin, encargado o consulta"
        boolean activo
        timestamptz creado_en
    }

    sesiones {
        int id PK
        int usuario_id FK
        text token_hash UK
        text csrf_token
        timestamptz expira_en
        timestamptz creada_en
    }

    limites {
        text clave PK "ej. login más la IP"
        int conteo
        timestamptz ventana_inicio
    }
```

## Cómo leerlo

- **Una sede tiene varios espacios** (La Bombonera: 3 canchas de fútbol 7; Liga San Andrés Cholula: 4 campos de fútbol 11).
- **Un espacio recibe muchas reservas.** El cliente **no necesita cuenta**: sus datos van en la reserva y la cancela con su código y su correo.
- **Los usuarios son el personal**, con 3 roles:

| Rol | `sede_id` | Qué puede hacer |
|---|---|---|
| `admin` | vacío (global) | Todo: todas las sedes, usuarios, reservas y reportes |
| `encargado` | su sede | Ver y gestionar las reservas y los reportes de su sede |
| `consulta` | su sede | Solo ver horarios y reservas de su sede (p. ej. una liga o un socio: es la "extranet" de la Unidad 3) |

- **`sesiones` y `limites`** son técnicas: guardan quién inició sesión y cuántos intentos lleva cada IP. Van en la base porque en Vercel no hay memoria compartida.

## Reglas que pone la propia base de datos

| Regla | Cómo |
|---|---|
| Sin empalmes, ni con dos solicitudes al mismo tiempo | Restricción `EXCLUDE` con `btree_gist` sobre `espacio_id`, `fecha` y el rango `[inicio_min, fin_min)`, solo para reservas con `estado = 'activa'`. Una reserva cancelada libera el horario |
| Contiguas permitidas (10–12 y 12–13) | El rango `[inicio, fin)` no incluye el final |
| Horas válidas y en orden | `CHECK (0 <= inicio_min AND inicio_min < fin_min AND fin_min <= 1440)` |
| Valores permitidos | `CHECK` en `estado`, `rol` y `tipo` |
| Sin datos duplicados | Correo de usuario único; hash del código de reserva único |
| Dinero sin decimales | Montos en centavos (enteros) |

Las reglas que dependen de la hora actual (no reservar en el pasado ni fuera del horario de la sede) se validan en el servidor con la zona `America/Mexico_City`.

## Simplificaciones

- No hay tabla de clientes: los **clientes frecuentes** se calculan agrupando las reservas por `cliente_correo`.
- No hay tabla de pagos: el anticipo es simulado y se guarda como un monto en la reserva.
- El horario es el mismo todos los días para cada sede (no hay horarios por día de la semana ni días festivos).
- Los nombres de las canchas, direcciones y precios del seed son **datos de ejemplo**: `[PENDIENTE: el alumno confirma con el dueño de La Bombonera y con la liga los datos reales que quieran usar]`.
