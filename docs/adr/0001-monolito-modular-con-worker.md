# 0001: monolito modular con un worker

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

Procesar una factura incluye reconocer texto y consultar un modelo de IA. Puede tardar minutos y fallar por causas externas, mientras que quien la sube espera una respuesta inmediata. El sistema lo mantiene una sola persona.

## Decisión

GarantIA será un monolito modular con dos procesos: una API que recibe y encola, y un worker que procesa. Compartirán código, esquema de datos e imagen, y se iniciarán con comandos distintos.

## Alternativas

- **Procesar dentro de la petición.** Es más simple, pero la persona tendría que esperar y una falla de la IA impediría subir facturas.
- **Microservicios.** Permiten desplegar cada parte por separado, pero agregan contratos, versiones y operación que un equipo de una persona no necesita.

## Consecuencias

- La API responde rápido aunque la IA esté lenta o caída.
- El worker puede escalar sin escalar la API.
- Ambos procesos ejecutan siempre la misma versión, pero también se despliegan juntos.
- El resultado no es inmediato: la interfaz debe mostrar el estado de cada factura.
- Un trabajo puede ejecutarse más de una vez, así que el procesamiento debe ser idempotente.

Se revisará si varios equipos necesitan desplegar partes del sistema a ritmos distintos.
