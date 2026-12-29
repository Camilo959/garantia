# Cómo contribuir

## Flujo de trabajo

1. Todo cambio parte de un issue con su criterio de terminado.
2. Crea una rama corta desde `main`: `feat/subir-factura`, `fix/reintento-cola`.
3. Abre un PR pequeño, que resuelva una sola cosa.
4. Fusiona cuando la revisión esté resuelta y las verificaciones automáticas pasen.

No se hace push directo a `main`.

## Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/es/), en español y en infinitivo:

```text
feat: encolar la factura al subirla
fix: liberar el trabajo si el worker se detiene
docs: explicar el flujo de una factura
```

Tipos habituales: `feat`, `fix`, `docs`, `test`, `refactor`, `ci` y `chore`.

## Pull requests

La descripción responde tres preguntas:

- ¿Qué cambia y por qué?
- ¿Cómo se comprobó?
- ¿Qué puede fallar y cómo se revierte?

## Pruebas

- Todo cambio de comportamiento incluye su prueba.
- Corregir un error empieza por una prueba que lo reproduce.
- Las pruebas automáticas no dependen de un modelo de IA real ni de servicios externos.

## Seguridad y datos personales

- No subas secretos. Las variables se documentan en `.env.example`, con valores ficticios.
- No subas facturas reales: usa solo facturas inventadas, también en issues y capturas.
- No escribas el contenido de una factura en los logs.
- Si se filtra una credencial, revócala primero. Borrarla del historial no basta.

## Base de datos

- El esquema solo cambia mediante migraciones, y su SQL se revisa en el PR.
- Cada migración debe ser compatible con la versión anterior de la aplicación, porque ambas conviven durante un despliegue.

## Decisiones de arquitectura

Registra un ADR cuando una decisión sea costosa de revertir o descarte una alternativa razonable. Copia [la plantilla](docs/adr/plantilla.md) y usa el número siguiente. Un ADR aceptado no se reescribe: si la decisión cambia, se crea otro que lo reemplaza.
