(() => {
  "use strict";

  const config = window.CAP_VIA_CONFIG || {};
  const key = config.analyticsConsentKey || "via-analytics-consent-v1";
  const languageKey = "cap-via-language-v1";
  const supportedLanguages = ["es", "en", "pt"];
  const documentLanguage = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
  const browserLanguage = (navigator.language || "es").slice(0, 2).toLowerCase();
  let savedDemoLanguage = null;
  try { savedDemoLanguage = localStorage.getItem(languageKey); } catch (_) { /* optional preference */ }
  const isDemo = document.body.classList.contains("aio-page");
  const candidateLanguage = isDemo ? (savedDemoLanguage || browserLanguage) : documentLanguage;
  const lang = supportedLanguages.includes(candidateLanguage) ? candidateLanguage : "es";
  const copy = {
    es: {
      title: "Analítica mínima y transparente.",
      body: "VIA puede registrar eventos técnicos anónimos opcionales para medir funcionamiento. El contador público first-party es una función separada: deduplica un identificador aleatorio del navegador sin identificar a una persona física. No enviamos el contenido de tus mensajes a la analítica general.",
      accept: "Permitir analítica",
      reject: "Solo lo esencial",
      link: "Ver privacidad"
    },
    en: {
      title: "Minimal, transparent analytics.",
      body: "VIA may record an aggregate visit counter and anonymous technical events to measure reliability and improve the demo. Message content is not sent to the general analytics layer.",
      accept: "Allow analytics",
      reject: "Essential only",
      link: "Privacy details"
    },
    pt: {
      title: "Analítica mínima e transparente.",
      body: "A VIA pode registrar eventos técnicos anônimos opcionais para medir o funcionamento. O contador público first-party é separado e deduplica um identificador aleatório do navegador sem identificar uma pessoa física. O conteúdo das mensagens não é enviado à analítica geral.",
      accept: "Permitir analítica",
      reject: "Somente o essencial",
      link: "Ver privacidade"
    }
  }[lang] || null;

  function read() {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }

  function write(value) {
    try { localStorage.setItem(key, value); } catch (_) { /* preference remains in memory only */ }
    window.dispatchEvent(new CustomEvent("via:analytics-consent", { detail: { value } }));
  }

  window.CAP_VIA_PRIVACY = Object.freeze({
    get analyticsConsent() { return read(); },
    grantAnalytics() { write("granted"); },
    rejectAnalytics() { write("rejected"); }
  });

  if (!copy || read()) return;

  const privacyPath = isDemo
    ? (lang === "en" ? "en/privacy.html" : lang === "pt" ? "pt/privacy.html" : "privacy.html")
    : "privacy.html";
  const banner = document.createElement("section");
  banner.className = "privacy-banner";
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-label", copy.title);
  banner.innerHTML = `
    <p><strong>${copy.title}</strong> ${copy.body} <a href="${privacyPath}">${copy.link}</a>.</p>
    <div class="privacy-banner__actions">
      <button type="button" class="privacy-banner__reject" data-privacy-reject>${copy.reject}</button>
      <button type="button" class="privacy-banner__accept" data-privacy-accept>${copy.accept}</button>
    </div>`;
  document.body.appendChild(banner);

  banner.querySelector("[data-privacy-accept]")?.addEventListener("click", () => {
    write("granted");
    banner.remove();
  });
  banner.querySelector("[data-privacy-reject]")?.addEventListener("click", () => {
    write("rejected");
    banner.remove();
  });
})();
