/*
 * Configuración pública de despliegue de VIA / CAP VIA Web.
 *
 * No colocar contraseñas, tokens privados ni claves servidor a servidor aquí.
 * Este archivo debe generarse por ambiente y publicarse con caché corta.
 *
 * Estados recomendados:
 * - local_demo: motor demostrativo ES/EN/PT en el navegador. Si apiBase existe,
 *   registra mensajes y puede recibir respuestas humanas desde PIT.
 * - backend: delega la respuesta al endpoint agentResponsePath. Solo debe
 *   activarse después de una prueba E2E real en staging.
 *
 * El contador público es first-party y funcional: asigna un identificador aleatorio al navegador,
 * el backend lo anonimiza con HMAC y deduplica su primera aparición. No depende del consentimiento
 * de analítica opcional y no intenta identificar a una persona física.
 *
 * healthPath es opcional. Si queda vacío, la interfaz mostrará "backend
 * configurado" y no afirmará que la integración está verificada.
 */
window.CAP_VIA_RUNTIME_CONFIG = Object.freeze({
  environment: "production",
  apiBase: "https://api.viasistemasdigitales.com",
  agentMode: "backend",
  agentResponsePath: "/api/v1/public/chat/respond",
  healthPath: "",
  contactPath: "",
  requestTimeoutMs: 12000,
  pollIntervalMs: 5000,
  allowLocalFallback: false,
  visitCounterEnabled: true,
  visitCounterBaseUrl: "https://api.viasistemasdigitales.com",
  visitCounterPath: "/api/v1/public/visitors",
  visitCounterHosts: ["viasistemasdigitales.com", "www.viasistemasdigitales.com"]
});
