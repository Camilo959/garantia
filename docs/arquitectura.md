# Arquitectura

Este documento describe el diseño previsto para la primera versión. Se actualiza en el mismo PR que lo cambie.

## Componentes

```mermaid
flowchart LR
    persona([Persona]) --> api[API]
    api -->|documento y trabajo| pg[(PostgreSQL)]
    api -->|guarda el archivo| s3[(Almacenamiento S3)]
    worker[Worker] -->|toma trabajos| pg
    worker -->|lee el archivo| s3
    worker -->|texto a campos| ia[Proveedor de IA]
```

| Componente        | Responsabilidad                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------- |
| API               | Valida y guarda la factura, la encola y responde consultas. También sirve la interfaz web |
| Worker            | Obtiene el texto, extrae los campos y valida el resultado                                 |
| PostgreSQL        | Guarda documentos, trabajos pendientes y vectores de búsqueda                             |
| Almacenamiento S3 | Guarda los archivos originales                                                            |
| Proveedor de IA   | Convierte texto en campos. Se elige por configuración                                     |

La API y el worker salen de la misma imagen y se inician con comandos distintos.

## Recorrido de una factura

1. La persona sube un archivo.
2. La API calcula su SHA-256. Si ya existe, no crea un duplicado.
3. Guarda el archivo y después, en una sola transacción, el documento y su trabajo.
4. Responde `202 Accepted` sin esperar el procesamiento.
5. El worker toma el trabajo, obtiene el texto y pide los campos al proveedor de IA.
6. El código valida la respuesta: la fecha no es futura, el valor es positivo y ambos aparecen en el texto original.
7. La persona confirma o corrige los datos.

## Qué ocurre cuando algo falla

| Falla                                       | Comportamiento esperado                                                          |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| La IA no responde                           | Las facturas se siguen recibiendo y el trabajo se reintenta con espera creciente |
| El worker se detiene de golpe               | Su trabajo vuelve a estar disponible a los 5 minutos                             |
| Un trabajo falla 5 veces                    | Queda marcado como fallido, con su error                                         |
| PostgreSQL no responde                      | `/readyz` devuelve 503 y la API deja de recibir tráfico, sin reiniciarse         |
| Falla la base después de guardar el archivo | Puede quedar un archivo sin documento, pero nunca un documento sin archivo       |

## Reglas de operación

- La configuración llega por variables de entorno.
- `/livez` no consulta dependencias; `/readyz` comprueba la base de datos.
- Los logs son JSON por la salida estándar, con `trace_id` y sin datos de la factura.
- Al recibir `SIGTERM`, cada proceso termina lo que tiene en curso.
- Procesar dos veces el mismo trabajo produce el mismo resultado.

## Límites de confianza

Una factura es una entrada no confiable: puede ser un archivo malicioso o contener instrucciones dirigidas al modelo. Por eso el modelo no tiene herramientas ni acceso a la base de datos, y solo devuelve campos que el código valida.
