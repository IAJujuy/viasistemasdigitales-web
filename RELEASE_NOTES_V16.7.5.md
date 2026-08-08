# VIA Web v16.7.5 — Corrección exclusivamente mobile

**Base:** v16.7.4  
**Objetivo:** conservar exactamente la experiencia desktop aprobada y corregir la composición del index en teléfonos.

## Cambios

- Desktop y notebook (>760 px): sin cambios visuales respecto de v16.7.4.
- Mobile (<=760 px): mantiene scroll natural.
- Corrige la herencia de `position:absolute` de CAP VIA en el index móvil.
- Reordena el hero móvil sin duplicar contenido:
  1. mensaje;
  2. CTA;
  3. CAP VIA;
  4. indicadores de evidencia.
- CAP VIA vuelve al flujo normal del documento, conserva su enlace a la conversación y deja de quedar detrás de los indicadores.
- Los tres indicadores se muestran debajo de CAP VIA, en una columna legible.
- Contacto resiliente, contador, LinkedIn, navegación, ES/EN/PT y resto de páginas se conservan.

## Regla responsive congelada

> Desktop = cabina sin scroll.  
> Mobile = experiencia vertical con scroll natural.

## Alcance

Parche CSS móvil. No agrega imágenes, no cambia lógica de agentes y no altera la composición desktop.
