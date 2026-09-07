(() => {
  "use strict";

  const runtime = window.CAP_VIA_RUNTIME_CONFIG || {};
  const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const release = "16.8.1";

  function normalizeApiBase(value) {
    const configured = String(value || "").trim();
    if (configured === "same-origin") return window.location.origin;
    return configured.replace(/\/$/, "");
  }

  const configuredApiBase = normalizeApiBase(runtime.apiBase);
  const apiBase = configuredApiBase || (isLocal ? "http://localhost:3000" : "");
  const agentMode = runtime.agentMode === "backend" ? "backend" : "local_demo";

  window.CAP_VIA_CONFIG = Object.freeze({
    release,
    environment: String(runtime.environment || (isLocal ? "local" : "public_demo")),
    apiBase,
    agentMode,
    agentResponsePath: String(runtime.agentResponsePath || "/api/v1/public/chat/respond"),
    healthPath: String(runtime.healthPath || ""),
    contactPath: String(runtime.contactPath || ""),
    requestTimeoutMs: Math.max(3000, Number(runtime.requestTimeoutMs) || 12000),
    pollIntervalMs: Math.max(2500, Number(runtime.pollIntervalMs) || 5000),
    allowLocalFallback: runtime.allowLocalFallback !== false,
    integrationEnabled: Boolean(apiBase),
    sourceSite: "VIA Sistemas Digitales Web",
    eventEnvelopeVersion: "1.1",
    analyticsConsentKey: "via-analytics-consent-v1",
    visitCounterEnabled: runtime.visitCounterEnabled !== false,
    visitCounterBaseUrl: normalizeApiBase(runtime.visitCounterBaseUrl) || apiBase || (isLocal ? "http://localhost:3000" : "https://api.viasistemasdigitales.com"),
    visitCounterPath: String(runtime.visitCounterPath || "/api/v1/public/visitors"),
    visitCounterHosts: Object.freeze(Array.isArray(runtime.visitCounterHosts) && runtime.visitCounterHosts.length
      ? runtime.visitCounterHosts.map((host) => String(host).toLowerCase())
      : ["viasistemasdigitales.com", "www.viasistemasdigitales.com"]),
    supportedLanguages: Object.freeze(["es", "en", "pt"])
  });
})();
