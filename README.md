# GarantIA

GarantIA guarda las facturas de tus compras, extrae sus datos con IA y te avisa antes de que venza una garantía.

> **Estado:** en desarrollo. Aún no hay una versión utilizable.

## El problema

Cuando un electrodoméstico se daña, pocas personas encuentran la factura o recuerdan si la garantía sigue vigente. GarantIA reúne esa información para una persona o una familia.

## Funciones previstas

- [ ] Subir una factura en PDF, imagen o XML.
- [ ] Extraer comercio, producto, fecha, valor y meses de garantía.
- [ ] Confirmar o corregir los datos extraídos.
- [ ] Buscar en lenguaje natural: «¿todavía tengo garantía del televisor?».
- [ ] Recibir un aviso 30 días antes del vencimiento.

La IA propone los datos y la persona decide. La vigencia de una garantía se calcula con fechas, nunca se le pregunta al modelo.

## Arquitectura

Una API recibe las facturas y responde de inmediato. Un worker las procesa después, en segundo plano. Ambos comparten el mismo código y usan PostgreSQL para los datos y la cola.

| Capa         | Tecnología                              |
| ------------ | --------------------------------------- |
| API y worker | Node.js 26, NestJS 12 y TypeScript      |
| Interfaz     | React 19, Vite y TanStack Query         |
| Datos        | PostgreSQL con pgvector, y Drizzle ORM  |
| Archivos     | Almacenamiento compatible con S3        |
| IA           | Ollama o Gemini, según la configuración |

El detalle está en [docs/arquitectura.md](docs/arquitectura.md) y los motivos de cada decisión, en [docs/adr/](docs/adr/).

## Cómo arrancarlo

Por ahora se puede arrancar la base de datos y crear sus tablas. Necesitas Docker con Compose y Node.js 26.

1. Copia `.env.example` a `.env`.
2. Arranca PostgreSQL y espera a que esté listo:

   ```shell
   docker compose up -d --wait
   ```

3. Comprueba que responde:

   ```shell
   docker compose exec postgres psql -U garantia -c "SELECT version()"
   ```

4. Instala las dependencias y crea las tablas:

   ```shell
   npm ci
   npm run build
   npm run migrar -w servidor
   ```

   El último comando aplica solo las migraciones pendientes, así que se puede repetir.

Las pruebas (`npm test`) necesitan la base encendida. Crean una base temporal y la borran al terminar.

Desde tu equipo, la base está en `localhost:5433`. Si ese puerto está ocupado, cambia `POSTGRES_PORT` y `DATABASE_URL` en `.env`.

Para detenerla, usa `docker compose down`. Los datos se conservan; con `docker compose down -v` se borran.

## Contribuir

Las reglas de trabajo están en [CONTRIBUTING.md](CONTRIBUTING.md).
