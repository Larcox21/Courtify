/**
 * Esquema de la base de datos (las 6 tablas de docs/diagramas/er-diagrama.md).
 * Los nombres de las columnas son los mismos que en el diagrama.
 *
 * La restricción que impide empalmes (EXCLUDE reservas_sin_empalme) NO está aquí porque Drizzle
 * no la sabe describir: vive en la migración SQL 0001_reservas_sin_empalme.sql.
 */
import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

const creadoAhora = () => timestamp({ withTimezone: true }).notNull().defaultNow();

export const sedes = pgTable(
  "sedes",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    nombre: text().notNull(),
    direccion: text().notNull(),
    abre_min: integer().notNull(),
    cierra_min: integer().notNull(),
    bloque_min: integer().notNull(),
  },
  (t) => [
    check("sedes_horario_valido", sql`0 <= ${t.abre_min} AND ${t.abre_min} < ${t.cierra_min} AND ${t.cierra_min} <= 1440`),
    check("sedes_bloque_valido", sql`${t.bloque_min} > 0`),
  ],
);

export const espacios = pgTable(
  "espacios",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    sede_id: integer().notNull().references(() => sedes.id),
    nombre: text().notNull(),
    tipo: text().notNull(),
    precio_hora_centavos: integer().notNull(),
    activo: boolean().notNull().default(true),
  },
  (t) => [
    check("espacios_tipo_valido", sql`${t.tipo} IN ('futbol_7', 'futbol_11')`),
    check("espacios_precio_valido", sql`${t.precio_hora_centavos} >= 0`),
  ],
);

export const reservas = pgTable(
  "reservas",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    espacio_id: integer().notNull().references(() => espacios.id),
    // mode "string": la fecha llega como "2026-12-05", sin convertirse a otra zona horaria.
    fecha: date({ mode: "string" }).notNull(),
    inicio_min: integer().notNull(),
    fin_min: integer().notNull(),
    cliente_nombre: text().notNull(),
    cliente_correo: text().notNull(),
    cliente_telefono: text(),
    codigo_hash: text().notNull().unique(),
    total_centavos: integer().notNull(),
    anticipo_centavos: integer().notNull(),
    estado: text().notNull().default("activa"),
    creada_en: creadoAhora(),
    cancelada_en: timestamp({ withTimezone: true }),
  },
  (t) => [
    // Horas válidas y en orden: corrige las horas invertidas del código de ejemplo.
    check("reservas_horas_validas", sql`0 <= ${t.inicio_min} AND ${t.inicio_min} < ${t.fin_min} AND ${t.fin_min} <= 1440`),
    check("reservas_estado_valido", sql`${t.estado} IN ('activa', 'cancelada')`),
    check("reservas_montos_validos", sql`${t.total_centavos} >= 0 AND 0 <= ${t.anticipo_centavos} AND ${t.anticipo_centavos} <= ${t.total_centavos}`),
    check(
      "reservas_cancelada_con_fecha",
      sql`(${t.estado} = 'cancelada') = (${t.cancelada_en} IS NOT NULL)`,
    ),
    index("reservas_correo_idx").on(t.cliente_correo),
  ],
);

export const usuarios = pgTable(
  "usuarios",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    sede_id: integer().references(() => sedes.id),
    nombre: text().notNull(),
    correo: text().notNull().unique(),
    password_hash: text().notNull(),
    rol: text().notNull(),
    activo: boolean().notNull().default(true),
    creado_en: creadoAhora(),
  },
  (t) => [
    check("usuarios_rol_valido", sql`${t.rol} IN ('admin', 'encargado', 'consulta')`),
    // El admin es global (sin sede); encargado y consulta siempre tienen una sede.
    check("usuarios_sede_segun_rol", sql`(${t.rol} = 'admin') = (${t.sede_id} IS NULL)`),
  ],
);

export const sesiones = pgTable("sesiones", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  usuario_id: integer()
    .notNull()
    .references(() => usuarios.id, { onDelete: "cascade" }),
  token_hash: text().notNull().unique(),
  csrf_token: text().notNull(),
  expira_en: timestamp({ withTimezone: true }).notNull(),
  creada_en: creadoAhora(),
});

export const limites = pgTable("limites", {
  clave: text().primaryKey(),
  conteo: integer().notNull().default(0),
  ventana_inicio: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
