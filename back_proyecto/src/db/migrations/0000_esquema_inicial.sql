CREATE TABLE "espacios" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "espacios_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"sede_id" integer NOT NULL,
	"nombre" text NOT NULL,
	"tipo" text NOT NULL,
	"precio_hora_centavos" integer NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	CONSTRAINT "espacios_tipo_valido" CHECK ("espacios"."tipo" IN ('futbol_7', 'futbol_11')),
	CONSTRAINT "espacios_precio_valido" CHECK ("espacios"."precio_hora_centavos" >= 0)
);
--> statement-breakpoint
CREATE TABLE "limites" (
	"clave" text PRIMARY KEY NOT NULL,
	"conteo" integer DEFAULT 0 NOT NULL,
	"ventana_inicio" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reservas" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "reservas_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"espacio_id" integer NOT NULL,
	"fecha" date NOT NULL,
	"inicio_min" integer NOT NULL,
	"fin_min" integer NOT NULL,
	"cliente_nombre" text NOT NULL,
	"cliente_correo" text NOT NULL,
	"cliente_telefono" text,
	"codigo_hash" text NOT NULL,
	"total_centavos" integer NOT NULL,
	"anticipo_centavos" integer NOT NULL,
	"estado" text DEFAULT 'activa' NOT NULL,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL,
	"cancelada_en" timestamp with time zone,
	CONSTRAINT "reservas_codigo_hash_unique" UNIQUE("codigo_hash"),
	CONSTRAINT "reservas_horas_validas" CHECK (0 <= "reservas"."inicio_min" AND "reservas"."inicio_min" < "reservas"."fin_min" AND "reservas"."fin_min" <= 1440),
	CONSTRAINT "reservas_estado_valido" CHECK ("reservas"."estado" IN ('activa', 'cancelada')),
	CONSTRAINT "reservas_montos_validos" CHECK ("reservas"."total_centavos" >= 0 AND 0 <= "reservas"."anticipo_centavos" AND "reservas"."anticipo_centavos" <= "reservas"."total_centavos"),
	CONSTRAINT "reservas_cancelada_con_fecha" CHECK (("reservas"."estado" = 'cancelada') = ("reservas"."cancelada_en" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "sedes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "sedes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nombre" text NOT NULL,
	"direccion" text NOT NULL,
	"abre_min" integer NOT NULL,
	"cierra_min" integer NOT NULL,
	"bloque_min" integer NOT NULL,
	CONSTRAINT "sedes_horario_valido" CHECK (0 <= "sedes"."abre_min" AND "sedes"."abre_min" < "sedes"."cierra_min" AND "sedes"."cierra_min" <= 1440),
	CONSTRAINT "sedes_bloque_valido" CHECK ("sedes"."bloque_min" > 0)
);
--> statement-breakpoint
CREATE TABLE "sesiones" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "sesiones_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"usuario_id" integer NOT NULL,
	"token_hash" text NOT NULL,
	"csrf_token" text NOT NULL,
	"expira_en" timestamp with time zone NOT NULL,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sesiones_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "usuarios_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"sede_id" integer,
	"nombre" text NOT NULL,
	"correo" text NOT NULL,
	"password_hash" text NOT NULL,
	"rol" text NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_correo_unique" UNIQUE("correo"),
	CONSTRAINT "usuarios_rol_valido" CHECK ("usuarios"."rol" IN ('admin', 'encargado', 'consulta')),
	CONSTRAINT "usuarios_sede_segun_rol" CHECK (("usuarios"."rol" = 'admin') = ("usuarios"."sede_id" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "espacios" ADD CONSTRAINT "espacios_sede_id_sedes_id_fk" FOREIGN KEY ("sede_id") REFERENCES "public"."sedes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_espacio_id_espacios_id_fk" FOREIGN KEY ("espacio_id") REFERENCES "public"."espacios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_sede_id_sedes_id_fk" FOREIGN KEY ("sede_id") REFERENCES "public"."sedes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reservas_correo_idx" ON "reservas" USING btree ("cliente_correo");