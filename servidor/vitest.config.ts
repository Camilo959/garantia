import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// No reemplaza las variables que ya estén definidas en el entorno.
if (existsSync('../.env')) process.loadEnvFile('../.env');

export default defineConfig({ test: { include: ['test/**/*.test.ts'] } });
