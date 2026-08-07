# Seguridad pública — VIA Web 16.5.1

## Controles de la release

- Sin claves privadas en HTML o JavaScript público.
- Configuración de despliegue separada en `runtime-config.js`.
- CSP y headers recomendados en `_headers` y configuración Nginx de ejemplo.
- Analítica no esencial condicionada a consentimiento.
- Referrer minimizado al origen.
- El contenido de conversaciones no se envía a la analítica general.
- IDs idempotentes para mensajes y eventos.
- Timeout, renovación controlada de token y fallback explícito.
- Manifiesto SHA-256.

## Bloqueantes antes de producción

- prueba E2E real;
- aislamiento por organización;
- MFA administrativo;
- gestión central de secretos;
- backups y restauración;
- observabilidad y alertas;
- pruebas de carga;
- respuesta a incidentes;
- revisión legal y de seguridad.

## Reporte responsable

`admin@viasistemasdigitales.com`
