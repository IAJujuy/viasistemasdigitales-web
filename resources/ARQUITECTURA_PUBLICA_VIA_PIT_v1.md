# Arquitectura pública VIA / PIT — v1.1

```text
VISITANTE
  ↓
WEB VIA ──→ CONTADOR FIRST-PARTY (sólo número público)
  ↓
CAP VIA
  ↓
VIA CORE API
  ↓
POSTGRESQL + EVENTOS / HISTORIA EVIN
  ↓
PIT PRIVADO
  ↓
PERSONA HUMANA
  ↓
RESPUESTA / DECISIÓN AUTORIZADA
```

La Web no contiene secretos y no afirma persistencia si el backend no la confirma. CAP VIA es el único agente activo. La relación que debe conservarse es **visitante → CAP → conversación/historia → Persona Humana**, no una cadena multiagente.

Principios: `EVENTO != CASO`, `HISTORIA != ESTADO`, procedencia explícita, Human Gate y soberanía de contexto por defecto.
