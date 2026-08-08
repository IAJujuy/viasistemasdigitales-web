# VIA Web v16.7.4 — Responsive híbrido

**Fecha:** 2026-08-08

## Decisión de diseño

- Desktop / notebook: se conserva la experiencia inmersiva sin scroll por página.
- Celular: se habilita scroll vertical natural y se recuperan tamaños legibles.
- Tablet vertical: se habilita scroll y reorganización vertical.
- Tablet horizontal y desktop: se mantiene el comportamiento cerrado de v16.7.3.

## Cambios

- Se elimina en pantallas móviles/verticales la imposición global de `100dvh + overflow:hidden`.
- Portada móvil: CAP, mensaje, CTA, señales públicas y navegación entran en flujo natural.
- Páginas de recorrido: tarjetas y navegación dejan de comprimirse para caber artificialmente en el viewport.
- `Cómo funciona`: las cuatro escenas pasan a una columna legible en móvil.
- Contacto: los seis canales/bloques conservan contenido completo y scroll natural.
- Perfiles de agentes: avatar y contenido pasan a flujo vertical en celular/tablet vertical.
- CAP VIA: la presentación inicial puede desplazarse; el chat mantiene su propio espacio operativo e historial desplazable.

## Invariantes preservados

- Misma arquitectura de URLs.
- Mismo contenido y navegación.
- Contacto resiliente v16.7.3 intacto.
- Contador y LinkedIn intactos.
- ES / EN / PT intactos.
- Desktop sin scroll intacto.
