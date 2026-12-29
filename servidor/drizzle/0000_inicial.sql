CREATE TABLE "documentos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sha256" text NOT NULL,
	"objeto" text NOT NULL,
	"estado" text DEFAULT 'recibido' NOT NULL,
	"datos" jsonb,
	"vence_en" date,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "documentos_sha256_unique" UNIQUE("sha256"),
	CONSTRAINT "documentos_estado_valido" CHECK ("documentos"."estado" IN ('recibido', 'por_confirmar', 'confirmado', 'fallido'))
);
--> statement-breakpoint
CREATE TABLE "trabajos" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "trabajos_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"documento_id" uuid NOT NULL,
	"estado" text DEFAULT 'pendiente' NOT NULL,
	"intentos" integer DEFAULT 0 NOT NULL,
	"disponible_en" timestamp with time zone DEFAULT now() NOT NULL,
	"error" text,
	CONSTRAINT "trabajos_estado_valido" CHECK ("trabajos"."estado" IN ('pendiente', 'procesando', 'listo', 'fallido'))
);
--> statement-breakpoint
ALTER TABLE "trabajos" ADD CONSTRAINT "trabajos_documento_id_documentos_id_fk" FOREIGN KEY ("documento_id") REFERENCES "public"."documentos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "trabajos_activos" ON "trabajos" USING btree ("disponible_en") WHERE "trabajos"."estado" IN ('pendiente', 'procesando');