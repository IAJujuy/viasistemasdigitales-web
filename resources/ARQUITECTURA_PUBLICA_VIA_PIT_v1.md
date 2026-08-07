# Arquitectura pública VIA / PIT

## Cadena objetivo

```text
Visitante
  → Web VIA / Demo CAP VIA
  → API pública controlada
  → Sistema PIT
  → Caso + Timeline EVIN
  → Operador humano identificado
  → Respuesta y cierre
  → Web VIA
```

## Separación de responsabilidades

### Web pública

- Presenta empresa, producto, demo y políticas.
- No contiene secretos.
- Utiliza una credencial temporal de conversación cuando el backend está activo.
- Puede operar en modo local, conectado parcial o backend.

### Sistema PIT

- Gestiona identidad, roles, conversaciones, casos, asignación y estado.
- Persiste mensajes antes de confirmar éxito.
- Conserva la relación visitante → agente → operador humano.
- Emite eventos EVIN y evidencia.

### EVIN

Cada acción relevante debe conservar:

- actor;
- entidad;
- acción;
- fecha y hora;
- estado anterior y nuevo;
- origen;
- correlación;
- evidencia;
- resultado.

## Ambientes

- `local`: desarrollo y pruebas.
- `staging`: demostración internacional con datos ficticios.
- `production`: únicamente después de cerrar seguridad, aislamiento, backups, monitoreo y revisión legal.

## Regla de verdad

Una URL configurada no prueba integración. La interfaz solo debe mostrar “conectado” cuando exista verificación técnica mediante health check o una operación real confirmada.
