import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

const BLOQUEO_MIGRACIONES = 4210;

export async function aplicarMigraciones(url: string) {
  const cliente = new pg.Client({ connectionString: url });
  try {
    await cliente.connect();
    // Evita que dos migraciones corran a la vez. Se libera al cerrar la conexión.
    await cliente.query('SELECT pg_advisory_lock($1)', [BLOQUEO_MIGRACIONES]);
    await migrate(drizzle(cliente), { migrationsFolder: 'drizzle' });
  } finally {
    await cliente.end();
  }
}
