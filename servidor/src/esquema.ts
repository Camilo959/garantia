import { sql } from 'drizzle-orm';
import {
  bigint,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const documentos = pgTable(
  'documentos',
  {
    id: uuid().primaryKey().defaultRandom(),
    sha256: text().notNull().unique(),
    objeto: text().notNull(),
    estado: text({ enum: ['recibido', 'por_confirmar', 'confirmado', 'fallido'] })
      .notNull()
      .default('recibido'),
    datos: jsonb(),
    venceEn: date('vence_en'),
    creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      'documentos_estado_valido',
      sql`${t.estado} IN ('recibido', 'por_confirmar', 'confirmado', 'fallido')`,
    ),
  ],
);

export const trabajos = pgTable(
  'trabajos',
  {
    id: bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    documentoId: uuid('documento_id')
      .notNull()
      .references(() => documentos.id),
    estado: text({ enum: ['pendiente', 'procesando', 'listo', 'fallido'] })
      .notNull()
      .default('pendiente'),
    intentos: integer().notNull().default(0),
    disponibleEn: timestamp('disponible_en', { withTimezone: true }).notNull().defaultNow(),
    error: text(),
  },
  (t) => [
    check(
      'trabajos_estado_valido',
      sql`${t.estado} IN ('pendiente', 'procesando', 'listo', 'fallido')`,
    ),
    index('trabajos_activos')
      .on(t.disponibleEn)
      .where(sql`${t.estado} IN ('pendiente', 'procesando')`),
  ],
);
