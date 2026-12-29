import { aplicarMigraciones } from './migraciones.js';

const url = process.env.DATABASE_URL;
// Sin esta comprobación, pg se conectaría a localhost:5432, que puede ser otra base.
if (!url) throw new Error('Falta DATABASE_URL. Cópiala de .env.example a .env.');

await aplicarMigraciones(url);
console.log('Migraciones al día.');
