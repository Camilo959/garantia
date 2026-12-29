# 0002: cola de trabajos en PostgreSQL

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

Al subir una factura, la API registra un documento y un trabajo, que es la tarea pendiente de procesarlo. Si se guardara el documento sin su trabajo, ningún worker lo procesaría: la persona vería la factura en espera indefinidamente, sin ningún error que explique el motivo.

## Decisión

La cola será la tabla `trabajos` de PostgreSQL. La API agrega trabajos y el worker los toma.

La API inserta el documento y su trabajo en una misma transacción: se guardan los dos o ninguno. Si la transacción falla, la persona recibe un error y puede volver a intentarlo.

El worker toma cada trabajo con `FOR UPDATE SKIP LOCKED`, para que dos workers no tomen el mismo a la vez. Al tomarlo, lo reserva durante 5 minutos; si no lo termina en ese plazo, vuelve a estar disponible.

## Alternativas

- **RabbitMQ.** Es un broker especializado en repartir mensajes entre workers. Agrega otro sistema que desplegar, vigilar y asegurar, y no comparte transacción con PostgreSQL.
- **Kafka.** Conserva un registro de eventos que varios sistemas pueden leer a su ritmo. Está pensado para volúmenes y casos de uso que GarantIA no tiene, y tampoco comparte transacción con PostgreSQL.

## Consecuencias

- No puede quedar un documento guardado sin su trabajo.
- Hay un solo sistema de datos que desplegar, respaldar y vigilar.
- Si PostgreSQL se cae, la API no recibe facturas y el worker no toma trabajos. Los trabajos ya guardados se conservan y se retoman cuando la base vuelve.
- Un trabajo puede ejecutarse más de una vez, así que procesarlo debe ser idempotente y no debe sobrescribir los datos que la persona ya confirmó.
- La reserva, los reintentos y la espera entre ellos son código propio que hay que mantener y probar.
- La cola y las consultas de los usuarios comparten los recursos de la misma base.

Se revisará si la carga de la cola hace lentas las consultas de los usuarios. Pasar a un broker exigiría resolver la doble escritura, por ejemplo con el patrón *transactional outbox*.
