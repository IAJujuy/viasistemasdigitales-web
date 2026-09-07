# QA — WEB VIA v16.8.1 STAGING CANDIDATE

## Baseline visual

- CSS original preservado sin cambios:
  - `corporate.css`: SHA-256 `8c28aea934607a7bb0fccbd9500d4dd2e2a9de4c78d9b8ca0a5ea4fad80edbcb`
  - `styles.css`: SHA-256 `40b90cdc6a5ccb14522396f17256306cf2bf8b69f65a93479f58801b4721425f`
- Portada ES/EN/PT: mismo DOM/clases que v16.7.7.
- `h1` y CTA de portada: conservados desde v16.7.7.
- 59/62 HTML conservan la misma firma estructural de tags/clases que el original.
- 3/62 cambian deliberadamente: páginas históricas de agentes retirados.

## Validaciones ejecutadas

- 62 HTML parseados.
- 1.972 referencias locales (`href`, `src`, `poster`) revisadas: **0 rotas**.
- JavaScript público: `node --check` aprobado.
- Rutas Web activas: sólo `/api/v1/public/...`.
- Tipos de eventos emitidos por Web comparados contra `ALLOWED_PUBLIC_EVENTS` de Sistema VIA v0.6.0: **0 incompatibilidades**.
- CounterAPI externo: ausente.
- URLs antiguas de agentes: fuera de sitemap.
- `jp-via.html`, `llamita.html`, `oruga-via.html`: `noindex,nofollow,noarchive`.
- HTTP local: 200 en `/`, `index.html`, CAP VIA, demo, criterio de agentes, producto, arquitectura, `/en/`, `/pt/` y URL histórica.
- No se encontraron `.env`, PEM/P12/PFX, claves privadas ni patrones evidentes de tokens privados.

## Límite de esta QA

El screenshot headless dentro del contenedor no se certificó por timeout de Chromium en ese entorno. La regresión visual se protegió conservando CSS y firma DOM del original; la aprobación visual final debe hacerse en navegador real antes de GitHub.

## Gate pendiente

La Web sigue en `local_demo`. Activar backend para CAP sólo después de probar en staging:

`WEB → CAP → API → PostgreSQL → PIT → Persona Humana → WEB → historia EVIN`.
