# WEB VIA v16.8.1 — STAGING CANDIDATE

**Fecha:** 06-Sep-2026
**Base real:** `viasistemasdigitales-web-main` / release pública v16.7.7
**Norma:** `GUIA_UNICA_FABRICACION_WEB_VIA_SISTEMA_VIA_v1.0_2026-09-06`

## Motivo de esta candidata

La candidata v16.8.0 anterior fue descartada por deriva visual en la portada. Esta v16.8.1 vuelve al **código original v16.7.7 como baseline** y aplica sólo cambios funcionales, contractuales y de verdad operacional.

## Regla visual aplicada

- `css/corporate.css` permanece byte a byte idéntico a v16.7.7.
- `css/styles.css` permanece byte a byte idéntico a v16.7.7.
- La estructura DOM/clases de la portada ES/EN/PT permanece igual.
- El `<h1>` y los dos CTA de la portada permanecen iguales a v16.7.7.
- La estructura DOM/clases se conserva en 59 de 62 HTML. Las únicas excepciones son las tres URLs históricas `jp-via.html`, `llamita.html` y `oruga-via.html`, convertidas en referencias `noindex` y no operativas.

## Cambios funcionales y de arquitectura

- CAP VIA es el único agente activo.
- `agents.html` conserva su grilla de cuatro tarjetas, pero ahora representa CAP VIA + VIA Core + Human Gate + EVIN.
- La demo conserva su composición visual y transforma el antiguo dock de agentes en **ACTIVOS VIA**.
- Las URLs históricas de JP VIA, Llamita y Oruga quedan fuera del sitemap y con `noindex,nofollow,noarchive`.
- Contador público first-party mediante `POST /api/v1/public/visitors`; sin CounterAPI externo.
- Contratos públicos Web ↔ VIA Core usan rutas `/api/v1/public/...`.
- Event Envelope de Web alineado a EVIN v1.1 (`payload`, actor, entidad, correlación, causalidad, deduplicación y evidencia).
- La analítica de sitio sólo transmite tipos de evento aceptados por Sistema VIA; los antiguos `data-track-event` no generan llamadas no contratadas.
- CAP conserva `local_demo` como modo público por defecto hasta que el E2E de staging sea probado.
- Roadmap público: OCI + Nginx/TLS + PostgreSQL.

## Estado

**STAGING CANDIDATE.** No publicar en GitHub hasta validación visual manual y E2E de staging.
