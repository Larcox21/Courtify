# Flujo de reserva

> **Estado: propuesta de la etapa 1, pendiente de aprobación.** Versión interactiva y exportable: `flujo-reserva.html`. Imagen para el reporte: `img/flujo-reserva.png`. Fuente editable: `fuentes/flujo-reserva.json`.

Muestra los cuatro casos que pide el Proyecto 2: ver disponibilidad, un error de datos, **dos clientes que piden horarios empalmados al mismo tiempo** y la cancelación.

```mermaid
sequenceDiagram
    actor A as Cliente A
    actor B as Cliente B (al mismo tiempo)
    participant W as Web /reservar
    participant API as API reservas
    participant DB as PostgreSQL

    rect rgba(120,120,120,0.08)
    Note over A,DB: 1. Ver disponibilidad
    A->>W: elige cancha y fecha
    W->>API: GET /api/disponibilidad
    API->>DB: lee reservas activas
    DB-->>API: rangos ocupados
    API-->>W: 200 bloques libres (sin nombres, correos ni códigos)
    end

    rect rgba(120,120,120,0.08)
    Note over A,DB: 2. Datos inválidos
    A->>W: envía datos incompletos
    W->>API: POST /api/reservas
    API-->>W: 400 Datos inválidos
    Note right of API: campos vacíos, horas invertidas,<br/>fecha pasada o fuera de horario<br/>(zona America/Mexico_City)
    end

    rect rgba(120,120,120,0.08)
    Note over A,DB: 3. Reserva y empalme simultáneo
    A->>W: reserva 10:00–12:00
    B->>W: reserva 11:00–13:00
    W->>API: POST /api/reservas (A)
    W->>API: POST /api/reservas (B)
    API->>DB: INSERT A
    API->>DB: INSERT B
    DB-->>API: A guardada
    DB-->>API: B: error 23P01 (EXCLUDE detecta el empalme)
    API-->>W: 201 + código (A), anticipo 50 % simulado
    API-->>W: 409 Horario no disponible (B)
    W-->>A: confirmación y código
    W-->>B: elige otro horario
    end

    rect rgba(120,120,120,0.08)
    Note over A,DB: 4. Cancelación
    A->>W: código + correo
    W->>API: POST /api/reservas/cancelar
    API->>DB: marca cancelada (solo si código y correo coinciden)
    DB-->>API: horario liberado
    API-->>W: 200 Reserva cancelada
    Note right of API: 404 si no coincide<br/>409 si faltan menos de 2 h
    W-->>A: aviso de cancelación
    end
```

## Estados de una reserva

```mermaid
stateDiagram-v2
    [*] --> activa: POST /api/reservas (201)
    activa --> cancelada: cliente con código + correo (hasta 2 h antes)
    activa --> cancelada: encargado o admin desde el panel
    cancelada --> [*]
    note right of cancelada
        Ya no cuenta para la restricción
        EXCLUDE: el horario queda libre
    end note
```

No hay más estados: una reserva que ya pasó sigue `activa` en la base y el panel la muestra como "pasada" según su fecha.

## Por qué así

| Regla | Cómo se cumple | Corrige esta falla del código de ejemplo |
|---|---|---|
| Sin empalmes, ni con solicitudes simultáneas | La base de datos rechaza el `INSERT` con la restricción `EXCLUDE` en **un solo paso**. No se revisa primero y luego se inserta | Revisaba el empalme e insertaba en pasos separados: dos solicitudes simultáneas podían pasar |
| Horas bien comparadas | Se guardan como minutos enteros (`600` = 10:00) y se comparan como números | Comparaba horas como texto (`"9:00"` > `"10:00"`) |
| Horas en orden y campos llenos | Zod en el servidor + `CHECK (inicio_min < fin_min)` en la base | Aceptaba horas invertidas y campos vacíos |
| Contiguas válidas | El rango `[inicio, fin)` no incluye el final: 10–12 y 12–13 no chocan | — |
| Sin pasado ni fuera de horario | El servidor calcula "ahora" en `America/Mexico_City`, nunca con la hora del servidor; reservas de hoy a 30 días, de 1 a 3 bloques de 60 min | — |
| Anti-spam | Límite de reservas por IP en la tabla `limites` → 429 | — |
| Privacidad | La disponibilidad pública solo devuelve bloques libres u ocupados | — |
