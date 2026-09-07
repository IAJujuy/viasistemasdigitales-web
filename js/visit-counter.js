(() => {
  "use strict";

  const config = window.CAP_VIA_CONFIG || {};
  const targets = [...document.querySelectorAll("[data-visit-counter]")];
  const host = String(window.location.hostname || "").toLowerCase();
  const allowedHosts = Array.isArray(config.visitCounterHosts) ? config.visitCounterHosts : [];
  const enabled = config.visitCounterEnabled !== false && (allowedHosts.includes(host) || ["localhost", "127.0.0.1"].includes(host));
  const baseUrl = String(config.visitCounterBaseUrl || "").replace(/\/$/, "");
  const path = String(config.visitCounterPath || "/api/v1/public/visitors");
  const visitorIdKey = "via-public-visitor-id-v1";
  let inFlight = null;

  function readLocal(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function writeLocal(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* storage can be unavailable */ }
  }
  function createVisitorId() {
    const random = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
    return `via-browser-${random}`;
  }
  function visitorId() {
    let value = readLocal(visitorIdKey);
    if (!value || value.length < 16) {
      value = createVisitorId();
      writeLocal(visitorIdKey, value);
    }
    return value;
  }
  function localizedNumber(value) {
    const lang = (document.documentElement.lang || "es").slice(0, 2);
    const locale = lang === "pt" ? "pt-BR" : lang === "en" ? "en-US" : "es-AR";
    try { return new Intl.NumberFormat(locale).format(value); } catch (_) { return String(value); }
  }
  function render(value, state) {
    for (const target of targets) {
      target.hidden = false;
      target.dataset.state = state;
      const output = target.querySelector("[data-visit-count]");
      if (output) output.textContent = Number.isFinite(value) ? localizedNumber(value) : "—";
    }
  }
  async function start() {
    if (!targets.length || !enabled || !baseUrl) {
      if (targets.length) render(null, "unavailable");
      return null;
    }
    if (inFlight) return inFlight;
    render(null, "loading");
    inFlight = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5500);
      try {
        const response = await fetch(`${baseUrl}${path}`, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ visitorId: visitorId() }),
          cache: "no-store",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: controller.signal
        });
        if (!response.ok) throw new Error(`visitor_counter_http_${response.status}`);
        const payload = await response.json();
        const count = Number(payload?.count);
        if (!Number.isFinite(count) || count < 0) throw new Error("visitor_counter_invalid_payload");
        render(Math.trunc(count), "ready");
        window.dispatchEvent(new CustomEvent("via:visit-counter", { detail: { value: Math.trunc(count) } }));
        return Math.trunc(count);
      } catch (_) {
        // Honest degradation: an unavailable counter is shown as unavailable, never invented.
        render(null, "unavailable");
        return null;
      } finally {
        clearTimeout(timeout);
        inFlight = null;
      }
    })();
    return inFlight;
  }

  window.CAP_VIA_VISIT_COUNTER = Object.freeze({ refresh: start });
  start();
})();
