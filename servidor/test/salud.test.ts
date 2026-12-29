import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { AppModule } from '../src/app.module.js';

let app: INestApplication;
let url: string;

beforeAll(async () => {
  app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(0, '127.0.0.1');
  url = await app.getUrl();
});

afterAll(async () => {
  await app?.close();
});

test('GET /livez responde 200', async () => {
  const respuesta = await fetch(`${url}/livez`);

  expect(respuesta.status).toBe(200);
  expect(await respuesta.json()).toEqual({ status: 'ok' });
});
