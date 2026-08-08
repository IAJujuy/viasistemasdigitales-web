# VIA / Sistema PIT — Ficha técnica pública

**Versión:** 1.0  
**Release web:** 16.7.5  
**Estado:** demostrador funcional; integración productiva pendiente de validación E2E.

## Producto

VIA fabrica **Puestos Inteligentes de Trabajo (PIT)**: entornos donde operadores humanos identificados y agentes de inteligencia artificial gestionan casos empresariales con estados, permisos, evidencia y trazabilidad.

## Componentes públicos

- Web corporativa trilingüe: español, inglés y portugués.
- Demo CAP VIA con motor local explícito y contrato preparado para backend.
- Sistema PIT: bandeja, casos, roles, asignación, eventos y respuestas humanas.
- EVIN: paradigma Event-First para eventos, estados, evidencia y correlación.
- Agentes tecnológicos: CAP VIA, Llamita VIA, Oruga VIA y JP VIA.

## Controles verificados en esta release

- Frontend sin secretos servidor a servidor.
- Configuración pública de runtime separada.
- Identificadores idempotentes.
- Continuidad temporal en `sessionStorage`.
- Analítica no esencial condicionada a consentimiento.
- Estados de conexión, fallback y degradación explícitos.
- Manifiesto SHA-256 y pruebas automáticas de release.
- Activos web optimizados y miniaturas específicas.

## Límites actuales

- El paquete público permanece en `local_demo` por defecto.
- No se afirma producción empresarial ni disponibilidad 24/7.
- La cadena Web → PIT → operador → Web debe probarse en staging.
- Aislamiento por organización, backups, MFA, observabilidad y respuesta a incidentes son bloqueantes antes de un piloto con datos reales.

## Contacto

`admin@viasistemasdigitales.com`
