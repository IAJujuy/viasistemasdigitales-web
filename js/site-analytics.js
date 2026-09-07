(() => {
  "use strict";

  const config = window.CAP_VIA_CONFIG || {};
  const apiBase = String(config.apiBase || "").replace(/\/$/, "");
  const consentKey = config.analyticsConsentKey || "via-analytics-consent-v1";
  if (!apiBase) return;

  function hasConsent() {
    try { return localStorage.getItem(consentKey) === "granted"; } catch (_) { return false; }
  }

  function createId(prefix) {
    const value = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    return `${prefix}-${value}`;
  }

  function sessionGet(key) {
    try { return sessionStorage.getItem(key); } catch (_) { return null; }
  }

  function sessionSet(key, value) {
    try { sessionStorage.setItem(key, value); } catch (_) { /* session remains ephemeral */ }
  }

  const key = "cap-via-browser-session-v2";
  const browserSessionId = sessionGet(key) || createId("CAP-WEB");
  sessionSet(key, browserSessionId);
  const startedAt = Date.now();
  let pageViewSent = false;

  function safeReferrer() {
    if (!document.referrer) return null;
    try { return new URL(document.referrer).origin; } catch (_) { return null; }
  }

  function payload(eventType, extra = {}) {
    const eventId = createId("EV");
    const durationSeconds = Math.round((Date.now() - startedAt) / 1000);
    const eventPayload = {
      ...extra,
      ...(eventType === "page_session_end" ? { durationSeconds } : {})
    };

    return {
      eventId,
      eventType,
      schemaVersion: config.eventEnvelopeVersion || "1.1",
      dedupKey: eventId,
      contextScope: "web-via:public",
      source: config.sourceSite || "VIA Sistemas Digitales Web",
      occurredAt: new Date().toISOString(),
      sessionId: browserSessionId,
      conversationId: null,
      entityType: "navigation_session",
      entityId: browserSessionId,
      actorType: "visitor",
      actorId: null,
      correlationId: browserSessionId,
      causationId: null,
      evidenceRefs: [],
      payload: eventPayload,
      sourceSite: config.sourceSite || "VIA Sistemas Digitales Web",
      pagePath: location.pathname,
      language: document.documentElement.lang || navigator.language || "es",
      referrer: safeReferrer(),
      metadata: {
        release: config.release || null,
        environment: config.environment || "local",
        agentMode: config.agentMode || "local_demo",
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        analyticsConsent: "granted"
      }
    };
  }

  const allowedSiteEvents = new Set(["page_view", "page_session_end"]);

  function send(eventType, extra = {}) {
    if (!hasConsent() || !allowedSiteEvents.has(eventType)) return Promise.resolve(null);
    return fetch(`${apiBase}/api/v1/public/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload(eventType, extra)),
      keepalive: true
    }).catch(() => null);
  }

  function sendPageViewOnce() {
    if (!hasConsent() || pageViewSent) return;
    pageViewSent = true;
    send("page_view");
  }

  window.CAP_VIA_ANALYTICS = Object.freeze({ track: send });
  sendPageViewOnce();
  window.addEventListener("via:analytics-consent", (event) => {
    if (event.detail?.value === "granted") sendPageViewOnce();
  });

  addEventListener("pagehide", () => {
    if (!hasConsent() || !navigator.sendBeacon) return;
    navigator.sendBeacon(
      `${apiBase}/api/v1/public/events`,
      new Blob([JSON.stringify(payload("page_session_end"))], { type: "application/json" })
    );
  });
})();
