# CAP VIA WEB v16.7.3 — Contacto resiliente sin scroll

**Fecha:** 2026-08-08

## Objetivo

Eliminar la dependencia del cliente de correo como primer paso de contacto comercial.

## Cambios

- Todos los CTA globales **Solicitar diagnóstico / Contacto** llevan primero a la pantalla VIA `contact.html`.
- La pantalla Contacto ofrece tres canales redundantes:
  1. Conversar con CAP VIA (recomendado).
  2. Copiar `admin@viasistemasdigitales.com` sin salir de VIA.
  3. Abrir la aplicación de correo del visitante como opción secundaria y explícita.
- El botón de copia incorpora fallback para pruebas locales `file://` y navegadores sin Clipboard API segura.
- Se explicita qué información mínima enviar y que la respuesta comercial final es humana.
- ES / EN / PT alineados.
- Se conserva la arquitectura de navegación **sin scroll** de la rama 16.7.x.

## Regla de producto

> Contactar a VIA no debe depender de que el visitante tenga Outlook, Gmail, Apple Mail u otro cliente configurado.
