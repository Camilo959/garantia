import { randomUUID } from 'node:crypto';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { documentos, trabajos } from '../src/esquema.js';
import { aplicarMigraciones } from '../src/migraciones.js';

const urlBase = process.env.DATABASE_URL;
if (!urlBase) throw new Error('Falta DATABASE_URL. Cópiala de .env.example a .env.');

// Cada ejecución usa su propia base, para no tocar los datos de desarrollo.
const nombre = `prueba_${randomUUID().replaceAll('-', '')}`;
const url = new URL(urlBase);
url.pathname = `/${nombre}`;

const admin = new pg.Client({ connectionString: urlBase });
const pool = new pg.Pool({ connectionString: url.href });
const db = drizzle(pool);

beforeAll(async () => {
  await admin.connect();
  await admin.query(`CREATE DATABASE ${nombre}`);
  // Dos a la vez: el bloqueo debe hacer que solo una aplique los cambios.
  await Promise.all([aplicarMigraciones(url.href), aplicarMigraciones(url.href)]);
});

beforeEach(async () => {
  await pool.query('TRUNCATE documentos, trabajos');
});

afterAll(async () => {
  await pool.end();
  await admin.query(`DROP DATABASE IF EXISTS ${nombre}`);
  await admin.end();
});

async function crearDocumento() {
  const [documento] = await db.insert(documentos).values({ sha256: 'a', objeto: 'x' }).returning();
  return documento;
}

test('volver a migrar no repite migraciones ni borra datos', async () => {
  await crearDocumento();
  const contar = 'SELECT count(*)::int AS total FROM drizzle.__drizzle_migrations';
  const antes = await pool.query(contar);

  await aplicarMigraciones(url.href);

  expect((await pool.query(contar)).rows).toEqual(antes.rows);
  expect(await db.$count(documentos)).toBe(1);
});

test('guarda el documento y su trabajo en una transacción', async () => {
  await db.transaction(async (tx) => {
    const [documento] = await tx
      .insert(documentos)
      .values({ sha256: 'a', objeto: 'x' })
      .returning();
    await tx.insert(trabajos).values({ documentoId: documento.id });
  });

  expect(await db.$count(documentos)).toBe(1);
  expect(await db.$count(trabajos)).toBe(1);
});

test('si falla el trabajo, tampoco queda el documento', async () => {
  const transaccion = db.transaction(async (tx) => {
    await tx.insert(documentos).values({ sha256: 'a', objeto: 'x' });
    await tx.insert(trabajos).values({ documentoId: randomUUID() });
  });

  await expect(transaccion).rejects.toMatchObject({
    cause: { constraint: 'trabajos_documento_id_documentos_id_fk' },
  });
  expect(await db.$count(documentos)).toBe(0);
});

test('acepta solo uno de dos documentos simultáneos con el mismo SHA-256', async () => {
  const resultados = await Promise.allSettled([crearDocumento(), crearDocumento()]);

  expect(resultados.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
  expect(resultados.find((r) => r.status === 'rejected')?.reason).toMatchObject({
    cause: { constraint: 'documentos_sha256_unique' },
  });
});

test('rechaza estados desconocidos', async () => {
  const documento = await crearDocumento();

  await expect(
    pool.query("INSERT INTO trabajos (documento_id, estado) VALUES ($1, 'otro')", [documento.id]),
  ).rejects.toMatchObject({ constraint: 'trabajos_estado_valido' });
  await expect(
    pool.query("UPDATE documentos SET estado = 'otro' WHERE id = $1", [documento.id]),
  ).rejects.toMatchObject({ constraint: 'documentos_estado_valido' });
});
