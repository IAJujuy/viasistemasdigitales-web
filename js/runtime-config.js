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
 * El contador público de visitas es agregado, no contiene secretos y solo se activa
 * después del consentimiento de analítica. Se limita a los hosts públicos definidos.
 *
 * healthPath es opcional. Si queda vacío, la interfaz mostrará "backend
 * configurado" y no afirmará que la integración está verificada.
 */
window.CAP_VIA_RUNTIME_CONFIG = Object.freeze({
  environment: "public_demo",
  apiBase: "",
  agentMode: "local_demo",
  agentResponsePath: "/api/public/chat/respond",
  healthPath: "",
  contactPath: "",
  requestTimeoutMs: 12000,
  pollIntervalMs: 5000,
  allowLocalFallback: true,
  visitCounterEnabled: true,
  visitCounterBaseUrl: "https://api.counterapi.dev/v1",
  visitCounterNamespace: "via-sistemas-digitales-2026",
  visitCounterName: "public-visits",
  visitCounterWindowMinutes: 30,
  visitCounterHosts: ["viasistemasdigitales.com", "www.viasistemasdigitales.com"]
});
