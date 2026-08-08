(() => {
  "use strict";

  const config = window.CAP_VIA_CONFIG || {};
  const consentKey = config.analyticsConsentKey || "via-analytics-consent-v1";
  const targets = [...document.querySelectorAll("[data-visit-counter]")];
  const host = String(window.location.hostname || "").toLowerCase();
  const allowedHosts = Array.isArray(config.visitCounterHosts) ? config.visitCounterHosts : [];
  const enabled = config.visitCounterEnabled !== false && allowedHosts.includes(host);
  const baseUrl = String(config.visitCounterBaseUrl || "").replace(/\/$/, "");
  const namespace = encodeURIComponent(String(config.visitCounterNamespace || "via-sistemas-digitales-2026"));
  const counterName = encodeURIComponent(String(config.visitCounterName || "public-visits"));
  const visitWindowMs = Math.max(5, Number(config.visitCounterWindowMinutes) || 30) * 60 * 1000;
  const lastVisitKey = "via-public-visit-last-v1";
  const cachedValueKey = "via-public-visit-value-v1";
  let inFlight = null;

  function readLocal(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }

  function writeLocal(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* optional cache */ }
  }

  function hasConsent() {
    return readLocal(consentKey) === "granted";
  }

  function extractValue(payload) {
    const candidates = [
      payload?.value,
      payload?.count,
      payload?.data?.value,
      payload?.data?.count,
      payload?.result?.value,
      payload?.result?.count
    ];
    for (const candidate of candidates) {
      const value = Number(candidate);
      if (Number.isFinite(value) && value >= 0) return Math.trunc(value);
    }
    return null;
  }

  function localizedNumber(value) {
    const lang = (document.documentElement.lang || "es").slice(0, 2);
    const locale = lang === "pt" ? "pt-BR" : lang === "en" ? "en-US" : "es-AR";
    try { return new Intl.NumberFormat(locale).format(value); } catch (_) { return String(value); }
  }

  function render(value, state = "ready") {
    if (!targets.length) return;
    for (const target of targets) {
      target.hidden = false;
      target.dataset.state = state;
      const output = target.querySelector("[data-visit-count]");
      if (output) output.textContent = value == null ? "—" : localizedNumber(value);
    }
  }

  function renderCached() {
    const cached = Number(readLocal(cachedValueKey));
    if (Number.isFinite(cached) && cached >= 0) render(cached, "cached");
  }

  async function fetchCounter(increment) {
    const endpoint = `${baseUrl}/${namespace}/${counterName}${increment ? "/up" : ""}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5500);
    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`counter_http_${response.status}`);
      const payload = await response.json();
      const value = extractValue(payload);
      if (value == null) throw new Error("counter_invalid_payload");
      writeLocal(cachedValueKey, String(value));
      if (increment) writeLocal(lastVisitKey, String(Date.now()));
      render(value, "ready");
      window.dispatchEvent(new CustomEvent("via:visit-counter", { detail: { value, incremented: increment } }));
      return value;
    } catch (_) {
      renderCached();
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  function shouldIncrement() {
    const last = Number(readLocal(lastVisitKey));
    return !Number.isFinite(last) || Date.now() - last >= visitWindowMs;
  }

  function start() {
    if (!baseUrl) return Promise.resolve(null);
    if (!enabled) {
      // Local/file preview: show placement without creating a public visit.
      render(null, "preview");
      return Promise.resolve(null);
    }
    if (!hasConsent()) return Promise.resolve(null);
    if (inFlight) return inFlight;
    renderCached();
    inFlight = fetchCounter(shouldIncrement()).finally(() => { inFlight = null; });
    return inFlight;
  }

  window.CAP_VIA_VISIT_COUNTER = Object.freeze({ refresh: start });

  if (!enabled || hasConsent()) start();
  window.addEventListener("via:analytics-consent", (event) => {
    if (event.detail?.value === "granted") start();
  });
})();
