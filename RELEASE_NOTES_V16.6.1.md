# VIA Web v16.6.1 — Comercial + Responsive

## Objetivo
Alinear la web pública con el FODA de productos y el Plan de Mejoras Web del 08/08/2026, sin modificar núcleos de agentes ni declarar capacidades no verificadas.

## Cambios principales
- Home reestructurada en ES/EN/PT: problema → CAP VIA + PIT → flujo → demo → agentes → evidencia → piloto.
- CTA principal de demo y CTA comercial de diagnóstico.
- Cadena pública simplificada: CAP VIA → PIT → Persona → EVIN.
- Navegación corporativa orientada a compra: Producto / Cómo funciona / Demo / Seguridad / Empresa + Diagnóstico.
- Página de contacto con acción `mailto:` directa y CAP VIA como segundo canal; se conserva copia de correo como respaldo.
- `product.html` incorpora encaje de uso y CTA de diagnóstico.
- `how.html` prioriza el recorrido mínimo y deja agentes secundarios como capacidades especializadas.
- CAP VIA incorpora enlaces explícitos hacia PIT y diagnóstico.
- Canonicalización de CAP VIA, JP VIA, Oruga VIA y demo al dominio principal.
- Release unificada a 16.6.1 en HTML, JS, manifest y documentación pública.
- Responsive reforzado para hero, navegación, flujo de cuatro pasos, agentes, evidencia y CTAs móviles.

## Sin cambios
- No se modifican backends ni núcleos JP/Llamita/Oruga.
- No se habilita autonomía externa.
- No se agregan idiomas productivos más allá de ES/EN/PT públicos.
- No se inventan clientes, certificaciones, producción enterprise ni integraciones no verificadas.


## Ajuste visual 16.6.1 — CAP integrada al entorno AIO

- Home mantiene el mensaje comercial de 16.6.0.
- El hero usa el mismo fondo tecnológico de la página interna de CAP VIA (`fondo-aio-1400.webp`).
- CAP VIA deja de estar encerrada en una tarjeta y se integra al fondo como presencia visual.
- Se elimina el cartel superpuesto que ocultaba parte del avatar.
- El avatar completo de CAP VIA es clickeable y abre `cap-via-aio.html`.
- Ajustes responsive específicos para desktop, tablet y celular.
- La misma regla visual se replica en las home ES/EN/PT.
