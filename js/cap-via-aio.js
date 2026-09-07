(() => {
  "use strict";

  const elements = {
    messages: document.getElementById("chatMessages"),
    form: document.getElementById("chatForm"),
    input: document.getElementById("chatInput"),
    resetButton: document.getElementById("resetChat"),
    suggestions: document.getElementById("suggestions"),
    chatPanel: document.getElementById("chatPanel"),
    chatToggle: document.getElementById("chatToggle"),
    chatBody: document.getElementById("chatBody"),
    stage: document.getElementById("aioStage"),
    mobileOpen: document.getElementById("mobileChatOpen"),
    footer: document.getElementById("chatFooter"),
    languageSelect: document.getElementById("languageSelect"),
    connectionStatus: document.getElementById("connectionStatus"),
    connectionStatusText: document.getElementById("connectionStatusText"),
    announcement: document.getElementById("chatAnnouncement")
  };

  const required = ["messages", "form", "input", "resetButton", "suggestions", "chatPanel", "chatToggle", "chatBody", "stage"];
  for (const key of required) {
    if (!elements[key]) throw new Error(`CAP VIA Web: falta el elemento obligatorio ${key}.`);
  }

  const sendButton = elements.form.querySelector("button[type='submit']");
  if (!sendButton) throw new Error("CAP VIA Web: no se encontró el botón de envío.");

  const config = window.CAP_VIA_CONFIG || {};
  const apiBase = String(config.apiBase || "").replace(/\/$/, "");
  const release = String(config.release || "16.8.1");
  const environment = String(config.environment || "local");
  const agentMode = config.agentMode === "backend" ? "backend" : "local_demo";
  const agentResponsePath = String(config.agentResponsePath || "/api/v1/public/chat/respond");
  const healthPath = String(config.healthPath || "").trim();
  const requestTimeoutMs = Math.max(3000, Number(config.requestTimeoutMs) || 12000);
  const pollIntervalMs = Math.max(2500, Number(config.pollIntervalMs) || 5000);
  const allowLocalFallback = config.allowLocalFallback !== false;
  const analyticsConsentKey = config.analyticsConsentKey || "via-analytics-consent-v1";
  const supportedLanguages = Array.isArray(config.supportedLanguages)
    ? config.supportedLanguages.filter((value) => ["es", "en", "pt"].includes(value))
    : ["es", "en", "pt"];

  const browserSessionKey = "cap-via-browser-session-v2";
  const conversationIdKey = "cap-via-conversation-id-v2";
  const conversationTokenKey = "cap-via-conversation-token-v2";
  const conversationStartedKey = "cap-via-conversation-started-v2";
  const transcriptKey = "cap-via-conversation-transcript-v2";
  const lastRemoteMessageKey = "cap-via-last-remote-message-v1";
  const languageKey = "cap-via-language-v1";
  const maxTranscriptMessages = 120;
  const pageStartedAt = Date.now();

  const I18N = {
    es: {
      locale: "es-AR",
      demoLabel: "Demo con datos ficticios",
      agentRole: "Agente de Inteligencia Operacional",
      talk: "Conversar",
      introLead: "CAP VIA recibe, comprende y organiza contexto para cerrar informativamente o continuar con una <strong>Persona Humana en el PIT.</strong>",
      pit: "Puestos Inteligentes de Trabajo.",
      eventFirst: "Eventos, evidencia y responsabilidad humana.",
      languages: "ES · EN · PT",
      traceability: "Trazabilidad",
      newConversation: "Nueva conversación",
      principle: "Primero comprender. Después orientar. Finalmente proponer.",
      privacyTitle: "Demostración:",
      privacyText: "no ingreses datos sensibles ni información real de terceros.",
      privacyLink: "Privacidad",
      inputLabel: "Escribe tu mensaje",
      inputPlaceholder: "Cuéntame sobre tu proceso, empresa o proyecto...",
      sendLabel: "Enviar mensaje",
      suggestImprove: "Mejorar una operación",
      suggestAgent: "Evaluar si un trabajo necesita un agente",
      suggestPit: "Conocer un Puesto Inteligente de Trabajo",
      suggestions: {
        improve: "Quiero mejorar una operación de mi empresa.",
        agent: "Quiero describir un trabajo real y evaluar si necesita un agente de inteligencia artificial.",
        pit: "Quiero conocer qué es un Puesto Inteligente de Trabajo."
      },
      initial: "Hola. Soy CAP VIA, el Agente de Inteligencia Operacional de VIA Sistemas Digitales. Esta es una demostración con datos ficticios. Puedo ayudarte a ordenar una necesidad inicial y explicar cómo funcionaría un Puesto Inteligente de Trabajo.\n\n¿Qué proceso, problema o proyecto te gustaría analizar?",
      labels: { visitor: "Tú", human: "Operador humano", cap: "CAP VIA", local: "CAP VIA · Demo local", fallback: "CAP VIA · Fallback local", system: "Sistema" },
      status: { offline: "Sin conexión", local: "Demo local", configured: "Backend configurado", connected: "Conectado a staging", degraded: "Modo degradado" },
      footer: {
        offline: "Sin conexión · Conversación local disponible · Sin sincronización con PIT",
        local: "Demostrador local · Conversación temporal en este navegador",
        configured: "Backend configurado · Verificación operativa pendiente",
        connected: "Staging conectado · Persistencia y respuestas operativas verificadas",
        partial: "Demo conectada · Registro parcial en PIT · Respuestas automáticas locales",
        degraded: "Modo degradado · La respuesta local no confirma persistencia en PIT"
      },
      open: "Abrir conversación con CAP VIA",
      close: "Replegar conversación con CAP VIA",
      typing: "CAP VIA está escribiendo",
      thinking: "CAP VIA está preparando una respuesta",
      humanReceived: "Se recibió una respuesta del operador humano.",
      error: "La conexión operativa no está disponible. La conversación permanece temporalmente en este navegador y la respuesta no confirma persistencia en PIT.",
      reset: "Se inició una nueva conversación.",
      responses: {
        greeting: "Hola. Me alegra recibirte. Para comenzar, cuéntame qué organización, proceso o proyecto deseas analizar.",
        privacy: "La arquitectura objetivo minimiza los datos, separa contextos y conserva permisos y trazabilidad. Esta demo local no debe recibir datos sensibles ni información real de terceros, y no implica acceso cruzado entre productos.\n\n¿Tu principal preocupación es la finalidad de los datos, el acceso de usuarios o la infraestructura?",
        pit: "Un Puesto Inteligente de Trabajo hace visible una operación: conversaciones o casos cuando realmente existen, contexto, estados, acciones permitidas, evidencia y una Persona Humana responsable. CAP VIA es el único agente activo en esta versión.\n\n¿Qué función de tu organización te gustaría analizar primero?",
        agent: "Hoy CAP VIA es el único agente activo en WEB VIA. Un futuro agente sólo se justificaría si existe un trabajo real y repetido, con entradas, salidas, memoria, herramientas, autoridad, prohibiciones y desempeño medibles, y si una función determinística no lo resuelve mejor.\n\n¿Qué trabajo concreto y repetido quieres evaluar?",
        operation: "Antes de proponer tecnología conviene comprender la operación real: qué ocurre hoy, dónde aparece la demora o el error, quién interviene y qué resultado debería mejorar.\n\n¿En qué sector trabaja la organización y cuál es el problema operativo principal?",
        evin: "EVIN organiza una operación como eventos, estados, contexto, evidencia y decisiones. El objetivo no es ocultar la intervención humana, sino hacer visible quién actuó, cuándo, con qué información y con qué resultado.\n\n¿Deseas analizar una operación completa o comenzar por un caso demostrable?",
        language: "Esta release valida la experiencia local en español, inglés y portugués. Hindi y chino permanecen fuera de la promesa pública hasta contar con validación funcional y lingüística.\n\n¿Tu proyecto necesita atención multilingüe para clientes, proveedores o equipos internos?",
        price: "CAP VIA no fija ni negocia precios, fechas, contratos o compromisos de recursos. En un sistema conectado, una solicitud de ese tipo debe quedar en espera de una Persona Humana autorizada. Esta demo local sólo puede ayudarte a ordenar el contexto.\n\n¿Qué operación deseas resolver y qué alcance necesitas evaluar?",
        default: "Comprendo. Para convertir esa necesidad en una propuesta concreta, necesito ordenar el contexto. Cuéntame qué sucede actualmente, quiénes intervienen, qué información utilizan y qué resultado esperas mejorar."
      }
    },
    en: {
      locale: "en-US",
      demoLabel: "Demo with fictional data",
      agentRole: "Operational Intelligence Agent",
      talk: "Start conversation",
      introLead: "CAP VIA receives, understands and structures context for informational closure or <strong>human continuity in the PIT.</strong>",
      pit: "Intelligent Workstations.",
      eventFirst: "Events, evidence and human accountability.",
      languages: "ES · EN · PT",
      traceability: "Traceability",
      newConversation: "New conversation",
      principle: "Understand first. Then guide. Finally propose.",
      privacyTitle: "Demonstration:",
      privacyText: "do not enter sensitive information or real third-party data.",
      privacyLink: "Privacy",
      inputLabel: "Write your message",
      inputPlaceholder: "Tell me about your process, company or project...",
      sendLabel: "Send message",
      suggestImprove: "Improve an operation",
      suggestAgent: "Check whether a job needs an AI agent",
      suggestPit: "Understand an Intelligent Workstation",
      suggestions: {
        improve: "I want to improve an operation in my company.",
        agent: "I want to describe a real job and assess whether it actually needs an AI agent.",
        pit: "I want to understand what an Intelligent Workstation is."
      },
      initial: "Hello. I am CAP VIA, the Operational Intelligence Agent of VIA Sistemas Digitales. This is a demonstration with fictional data. I can help structure an initial need and explain how an Intelligent Workstation would operate.\n\nWhich process, problem or project would you like to analyze?",
      labels: { visitor: "You", human: "Human operator", cap: "CAP VIA", local: "CAP VIA · Local demo", fallback: "CAP VIA · Local fallback", system: "System" },
      status: { offline: "Offline", local: "Local demo", configured: "Backend configured", connected: "Connected to staging", degraded: "Degraded mode" },
      footer: {
        offline: "Offline · Local conversation available · No PIT synchronization",
        local: "Local demonstrator · Temporary conversation in this browser",
        configured: "Backend configured · Operational verification pending",
        connected: "Staging connected · Operational persistence and responses verified",
        partial: "Connected demo · Partial PIT logging · Local automated responses",
        degraded: "Degraded mode · Local reply does not confirm PIT persistence"
      },
      open: "Open conversation with CAP VIA",
      close: "Collapse conversation with CAP VIA",
      typing: "CAP VIA is typing",
      thinking: "CAP VIA is preparing a response",
      humanReceived: "A reply from the human operator was received.",
      error: "The operational connection is unavailable. The conversation remains temporarily in this browser and the reply does not confirm PIT persistence.",
      reset: "A new conversation was started.",
      responses: {
        greeting: "Hello. I am glad to meet you. To begin, tell me which organization, process or project you want to analyze.",
        privacy: "The target architecture minimizes data, separates contexts and preserves permissions and traceability. This local demo should not receive sensitive information or real third-party data, and it does not imply cross-product access.\n\nIs your main concern data purpose, user access or infrastructure?",
        pit: "An Intelligent Workstation makes an operation visible: conversations or cases when real follow-up work exists, context, states, permitted actions, evidence and an accountable Human. CAP VIA is the only active agent in this release.\n\nWhich function in your organization would you analyze first?",
        agent: "Today CAP VIA is the only active agent in WEB VIA. A future agent is justified only by real, repeated work with defined inputs, outputs, memory, tools, authority, prohibitions and measurable performance, and only when deterministic software would not solve it better.\n\nWhich concrete, repeated job do you want to assess?",
        operation: "Before proposing technology, it is useful to understand the real operation: what happens today, where delays or errors appear, who is involved and which outcome should improve.\n\nWhich sector does the organization operate in and what is the main operational problem?",
        evin: "EVIN structures an operation as events, states, context, evidence and decisions. Its purpose is not to hide human intervention, but to show who acted, when, with which information and with which result.\n\nWould you like to analyze a complete operation or start with a demonstrable case?",
        language: "This release validates the local experience in Spanish, English and Portuguese. Hindi and Chinese remain outside the public claim until functional and linguistic validation exists.\n\nDoes your project require multilingual service for customers, suppliers or internal teams?",
        price: "CAP VIA does not set or negotiate prices, dates, contracts or resource commitments. In a connected system, that request must wait for an authorized Human. This local demo can only help structure the context.\n\nWhich operation do you want to address and what scope should be evaluated?",
        default: "I understand. To turn that need into a concrete proposal, I need to structure the context. Tell me what happens today, who is involved, which information they use and which outcome you expect to improve."
      }
    },
    pt: {
      locale: "pt-BR",
      demoLabel: "Demo com dados fictícios",
      agentRole: "Agente de Inteligência Operacional",
      talk: "Conversar",
      introLead: "CAP VIA recebe, compreende e organiza contexto para encerramento informativo ou <strong>continuidade Humana no PIT.</strong>",
      pit: "Postos Inteligentes de Trabalho.",
      eventFirst: "Eventos, evidência e responsabilidade humana.",
      languages: "ES · EN · PT",
      traceability: "Rastreabilidade",
      newConversation: "Nova conversa",
      principle: "Primeiro compreender. Depois orientar. Finalmente propor.",
      privacyTitle: "Demonstração:",
      privacyText: "não insira dados sensíveis nem informações reais de terceiros.",
      privacyLink: "Privacidade",
      inputLabel: "Escreva sua mensagem",
      inputPlaceholder: "Conte sobre seu processo, empresa ou projeto...",
      sendLabel: "Enviar mensagem",
      suggestImprove: "Melhorar uma operação",
      suggestAgent: "Avaliar se um trabalho precisa de agente",
      suggestPit: "Conhecer um Posto Inteligente de Trabalho",
      suggestions: {
        improve: "Quero melhorar uma operação da minha empresa.",
        agent: "Quero descrever um trabalho real e avaliar se ele realmente precisa de um agente de IA.",
        pit: "Quero conhecer o que é um Posto Inteligente de Trabalho."
      },
      initial: "Olá. Sou CAP VIA, o Agente de Inteligência Operacional da VIA Sistemas Digitales. Esta é uma demonstração com dados fictícios. Posso ajudar a organizar uma necessidade inicial e explicar como funcionaria um Posto Inteligente de Trabalho.\n\nQual processo, problema ou projeto você gostaria de analisar?",
      labels: { visitor: "Você", human: "Operador humano", cap: "CAP VIA", local: "CAP VIA · Demo local", fallback: "CAP VIA · Fallback local", system: "Sistema" },
      status: { offline: "Sem conexão", local: "Demo local", configured: "Backend configurado", connected: "Conectado ao staging", degraded: "Modo degradado" },
      footer: {
        offline: "Sem conexão · Conversa local disponível · Sem sincronização com PIT",
        local: "Demonstrador local · Conversa temporária neste navegador",
        configured: "Backend configurado · Verificação operacional pendente",
        connected: "Staging conectado · Persistência e respostas operacionais verificadas",
        partial: "Demo conectada · Registro parcial no PIT · Respostas automáticas locais",
        degraded: "Modo degradado · A resposta local não confirma persistência no PIT"
      },
      open: "Abrir conversa com CAP VIA",
      close: "Recolher conversa com CAP VIA",
      typing: "CAP VIA está escrevendo",
      thinking: "CAP VIA está preparando uma resposta",
      humanReceived: "Foi recebida uma resposta do operador humano.",
      error: "A conexão operacional não está disponível. A conversa permanece temporariamente neste navegador e a resposta não confirma persistência no PIT.",
      reset: "Uma nova conversa foi iniciada.",
      responses: {
        greeting: "Olá. É um prazer receber você. Para começar, conte qual organização, processo ou projeto deseja analisar.",
        privacy: "A arquitetura alvo minimiza dados, separa contextos e preserva permissões e rastreabilidade. Esta demo local não deve receber dados sensíveis nem informações reais de terceiros e não implica acesso cruzado entre produtos.\n\nSua principal preocupação é a finalidade dos dados, o acesso de usuários ou a infraestrutura?",
        pit: "Um Posto Inteligente de Trabalho torna uma operação visível: conversas ou casos quando existe trabalho posterior real, contexto, estados, ações permitidas, evidência e uma Pessoa Humana responsável. CAP VIA é o único agente ativo nesta versão.\n\nQual função da sua organização você gostaria de analisar primeiro?",
        agent: "Hoje CAP VIA é o único agente ativo na WEB VIA. Um futuro agente só se justifica por trabalho real e repetido, com entradas, saídas, memória, ferramentas, autoridade, proibições e desempenho mensuráveis, e apenas se software determinístico não resolver melhor.\n\nQual trabalho concreto e repetido você quer avaliar?",
        operation: "Antes de propor tecnologia, convém compreender a operação real: o que acontece hoje, onde surge a demora ou o erro, quem participa e qual resultado deveria melhorar.\n\nEm qual setor a organização atua e qual é o principal problema operacional?",
        evin: "EVIN organiza uma operação como eventos, estados, contexto, evidência e decisões. O objetivo não é esconder a intervenção humana, mas tornar visível quem atuou, quando, com quais informações e com qual resultado.\n\nVocê deseja analisar uma operação completa ou começar por um caso demonstrável?",
        language: "Esta release valida a experiência local em espanhol, inglês e português. Hindi e chinês permanecem fora da promessa pública até existir validação funcional e linguística.\n\nSeu projeto precisa de atendimento multilíngue para clientes, fornecedores ou equipes internas?",
        price: "CAP VIA não define nem negocia preços, datas, contratos ou compromissos de recursos. Em um sistema conectado, esse pedido deve aguardar uma Pessoa Humana autorizada. Esta demo local só pode ajudar a organizar o contexto.\n\nQual operação deseja resolver e qual escopo precisa ser avaliado?",
        default: "Compreendo. Para transformar essa necessidade em uma proposta concreta, preciso organizar o contexto. Conte o que acontece hoje, quem participa, quais informações utilizam e qual resultado espera melhorar."
      }
    }
  };

  class ApiError extends Error {
    constructor(message, status = 0) {
      super(message);
      this.name = "ApiError";
      this.status = status;
    }
  }

  function createId(prefix) {
    const value = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    return `${prefix}-${value}`;
  }

  function sessionGet(key) {
    try { return sessionStorage.getItem(key); } catch (_) { return null; }
  }

  function sessionSet(key, value) {
    try { sessionStorage.setItem(key, value); } catch (_) { /* demo remains usable */ }
  }

  function sessionRemove(key) {
    try { sessionStorage.removeItem(key); } catch (_) { /* identity remains ephemeral */ }
  }

  function localGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }

  function localSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* preference remains in memory */ }
  }

  function hasAnalyticsConsent() {
    return localGet(analyticsConsentKey) === "granted";
  }

  function safeReferrer() {
    if (!document.referrer) return null;
    try { return new URL(document.referrer).origin; } catch (_) { return null; }
  }

  function detectLanguage() {
    const saved = localGet(languageKey);
    if (saved && supportedLanguages.includes(saved) && I18N[saved]) return saved;
    const browser = (navigator.language || "es").slice(0, 2).toLowerCase();
    return supportedLanguages.includes(browser) && I18N[browser] ? browser : "es";
  }

  let language = detectLanguage();
  let copy = I18N[language];

  function readTranscript() {
    try {
      const stored = JSON.parse(sessionGet(transcriptKey) || "[]");
      if (!Array.isArray(stored)) return [];
      return stored.filter((item) => item && ["user", "assistant"].includes(item.role) && typeof item.text === "string").slice(-maxTranscriptMessages);
    } catch (_) {
      return [];
    }
  }

  function writeTranscript(items) {
    sessionSet(transcriptKey, JSON.stringify(items.slice(-maxTranscriptMessages)));
  }

  const browserSessionId = sessionGet(browserSessionKey) || createId("CAP-WEB");
  sessionSet(browserSessionKey, browserSessionId);

  let conversationId = sessionGet(conversationIdKey) || null;
  let conversationToken = sessionGet(conversationTokenKey) || null;
  let conversationStarted = sessionGet(conversationStartedKey) === "true";
  let lastRemoteMessageId = Math.max(0, Number(sessionGet(lastRemoteMessageKey) || 0));
  let transcript = readTranscript();
  let connectionState = "local";
  let pollTimer = null;
  let healthVerified = false;
  const renderedMessageIds = new Set();

  function announce(text) {
    if (!elements.announcement) return;
    elements.announcement.textContent = "";
    requestAnimationFrame(() => { elements.announcement.textContent = text; });
  }

  function updateStaticTranslations() {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.dataset.i18n;
      if (!(key in copy)) return;
      if (key === "introLead") node.innerHTML = copy[key];
      else node.textContent = copy[key];
    });
    elements.input.placeholder = copy.inputPlaceholder;
    elements.input.setAttribute("aria-label", copy.inputLabel);
    sendButton.setAttribute("aria-label", copy.sendLabel);
    elements.chatToggle.setAttribute("aria-label", elements.chatPanel.classList.contains("is-open") ? copy.close : copy.open);
    elements.suggestions.querySelectorAll("[data-message-key]").forEach((button) => {
      button.dataset.message = copy.suggestions[button.dataset.messageKey] || "";
    });
    elements.languageSelect && (elements.languageSelect.value = language);
    renderConnectionState();
  }

  function changeLanguage(nextLanguage) {
    if (!supportedLanguages.includes(nextLanguage) || !I18N[nextLanguage] || nextLanguage === language) return;
    language = nextLanguage;
    copy = I18N[language];
    localSet(languageKey, language);
    updateStaticTranslations();
    const hasUserMessages = transcript.some((item) => item.role === "user");
    if (!hasUserMessages) {
      transcript = [];
      sessionRemove(transcriptKey);
      restoreTranscript();
    }
    recordPublicEvent("language_changed", { language }, conversationId, false);
  }

  function statusText() {
    if (!navigator.onLine) return copy.status.offline;
    return copy.status[connectionState] || copy.status.local;
  }

  function footerText() {
    if (!navigator.onLine) return copy.footer.offline;
    if (connectionState === "degraded") return copy.footer.degraded;
    if (connectionState === "connected") return agentMode === "backend" ? copy.footer.connected : copy.footer.partial;
    if (connectionState === "configured") return copy.footer.configured;
    return copy.footer.local;
  }

  function renderConnectionState() {
    const visualState = navigator.onLine ? connectionState : "offline";
    if (elements.connectionStatus) elements.connectionStatus.dataset.state = visualState;
    if (elements.connectionStatusText) elements.connectionStatusText.textContent = statusText();
    if (elements.footer) elements.footer.textContent = footerText();
  }

  function setConnectionState(state) {
    connectionState = state;
    renderConnectionState();
  }

  async function publicApi(path, options = {}) {
    if (!apiBase) throw new ApiError("Backend not configured.");
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), requestTimeoutMs);
    try {
      const headers = { Accept: "application/json", ...(options.headers || {}) };
      if (options.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";
      const response = await fetch(`${apiBase}${path}`, { ...options, signal: controller.signal, headers });
      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json") ? await response.json().catch(() => ({})) : await response.text().catch(() => "");
      if (!response.ok) {
        const message = typeof data === "object" ? data.error || data.message : data;
        throw new ApiError(message || `API ${response.status}`, response.status);
      }
      return data;
    } catch (error) {
      if (error?.name === "AbortError") throw new ApiError("Request timeout.");
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function verifyBackendHealth() {
    if (!apiBase) {
      healthVerified = false;
      setConnectionState("local");
      return false;
    }
    if (!healthPath) {
      healthVerified = false;
      setConnectionState("configured");
      return false;
    }
    try {
      await publicApi(healthPath, { method: "GET" });
      healthVerified = true;
      setConnectionState("connected");
      return true;
    } catch (_) {
      healthVerified = false;
      setConnectionState("degraded");
      return false;
    }
  }

  function ensureConversationIdentity() {
    if (!conversationId) {
      conversationId = createId("CAP-CONV");
      sessionSet(conversationIdKey, conversationId);
    }
    return conversationId;
  }

  async function ensureConversationToken(forceRefresh = false) {
    if (!apiBase) return null;
    ensureConversationIdentity();
    if (forceRefresh) {
      conversationToken = null;
      sessionRemove(conversationTokenKey);
    }
    if (conversationToken) return conversationToken;
    const data = await publicApi("/api/v1/public/conversations", {
      method: "POST",
      body: JSON.stringify({ conversationId, browserSessionId })
    });
    conversationToken = data?.token || null;
    if (!conversationToken) throw new ApiError("Conversation credential missing.");
    sessionSet(conversationTokenKey, conversationToken);
    return conversationToken;
  }

  async function withConversationToken(operation) {
    let token = await ensureConversationToken();
    try {
      return await operation(token);
    } catch (error) {
      if (![401, 403].includes(Number(error?.status))) throw error;
      token = await ensureConversationToken(true);
      return operation(token);
    }
  }

  function eventPayload(eventType, extra = {}, forcedConversationId = conversationId) {
    const eventId = createId("EV");
    const correlationId = forcedConversationId || browserSessionId;
    const systemObserved = new Set(["fallback_used", "error_observed", "human_message_received"]);
    const consent = hasAnalyticsConsent();
    return {
      eventId,
      eventType,
      schemaVersion: config.eventEnvelopeVersion || "1.1",
      dedupKey: eventId,
      contextScope: "web-via:public",
      source: config.sourceSite || "VIA Sistemas Digitales Web",
      occurredAt: new Date().toISOString(),
      sessionId: browserSessionId,
      conversationId: forcedConversationId || null,
      entityType: forcedConversationId ? "conversation" : "navigation_session",
      entityId: correlationId,
      actorType: systemObserved.has(eventType) ? "system" : "visitor",
      actorId: null,
      correlationId,
      evidenceRefs: [],
      payload: { ...extra },
      sourceSite: config.sourceSite || "VIA Sistemas Digitales Web",
      pagePath: location.pathname,
      language,
      referrer: consent ? safeReferrer() : null,
      metadata: {
        release,
        environment,
        agentMode,
        healthVerified,
        ...(consent ? { viewport: `${window.innerWidth}x${window.innerHeight}` } : {})
      }
    };
  }

  function recordPublicEvent(eventType, extra = {}, forcedConversationId = conversationId, essential = true) {
    if (!apiBase || (!essential && !hasAnalyticsConsent())) return Promise.resolve(null);
    return publicApi("/api/v1/public/events", {
      method: "POST",
      body: JSON.stringify(eventPayload(eventType, extra, forcedConversationId))
    }).catch(() => null);
  }

  async function persistUserMessage(message, messageId) {
    if (!apiBase) return null;
    return withConversationToken((token) => publicApi("/api/v1/public/chat/messages", {
      method: "POST",
      headers: { "X-Conversation-Token": token },
      body: JSON.stringify({
        sessionId: conversationId,
        browserSessionId,
        messageId,
        message,
        language,
        pagePath: location.pathname,
        createdAt: new Date().toISOString()
      })
    }));
  }

  async function requestBackendAnswer(message, messageId) {
    return withConversationToken(async (token) => {
      const data = await publicApi(agentResponsePath, {
        method: "POST",
        headers: { "X-Conversation-Token": token, "X-Browser-Session-Id": browserSessionId },
        body: JSON.stringify({
          sessionId: conversationId,
          browserSessionId,
          messageId,
          message,
          language,
          pagePath: location.pathname,
          source: "CAP VIA Web",
          channel: "webchat",
          createdAt: new Date().toISOString()
        })
      });
      const reply = data?.reply || data?.assistantMessage || data?.message || data;
      const text = typeof reply === "string" ? reply : String(reply?.message || reply?.text || data?.answer || "").trim();
      if (!text) throw new ApiError("Backend answer missing.");
      return {
        text,
        messageId: String(reply?.messageId || reply?.message_id || data?.messageId || createId("CAP")),
        createdAt: reply?.createdAt || reply?.created_at_server || new Date().toISOString(),
        source: reply?.source || "backend"
      };
    });
  }

  async function beginConversation() {
    if (conversationStarted) return;
    ensureConversationIdentity();
    conversationStarted = true;
    sessionSet(conversationStartedKey, "true");
    if (!apiBase) return;
    try {
      await ensureConversationToken();
      await recordPublicEvent("conversation_started", { trigger: "first_user_message" }, conversationId, true);
      if (healthPath) setConnectionState("connected");
      else setConnectionState("configured");
    } catch (_) {
      setConnectionState("degraded");
    }
  }

  function endConversation(reason) {
    if (!conversationStarted || !conversationId) return;
    recordPublicEvent("conversation_finished", { reason }, conversationId, true);
  }

  function clearConversationIdentity() {
    conversationId = null;
    conversationToken = null;
    conversationStarted = false;
    lastRemoteMessageId = 0;
    sessionRemove(conversationIdKey);
    sessionRemove(conversationTokenKey);
    sessionRemove(conversationStartedKey);
    sessionRemove(lastRemoteMessageKey);
  }

  function clearTranscript() {
    transcript = [];
    sessionRemove(transcriptKey);
  }

  function updateMobileViewportHeight() {
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    document.documentElement.style.setProperty("--cap-app-height", `${Math.round(viewportHeight)}px`);
    if (document.body.classList.contains("is-mobile-chat-open")) requestAnimationFrame(scrollToBottom);
  }

  function formatTime(value = new Date()) {
    const date = value instanceof Date ? value : new Date(value);
    const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
    return new Intl.DateTimeFormat(copy.locale, { hour: "2-digit", minute: "2-digit" }).format(safeDate);
  }

  function scrollToBottom() {
    elements.messages.scrollTop = elements.messages.scrollHeight;
  }

  function sourceLabel(role, source) {
    if (role === "user") return copy.labels.visitor;
    if (source === "human") return copy.labels.human;
    if (source === "system_error" || source === "system") return copy.labels.system;
    if (source === "local_fallback") return copy.labels.fallback;
    if (source === "local_demo" || source === "local_welcome") return copy.labels.local;
    return copy.labels.cap;
  }

  function addMessage(role, text, options = {}) {
    const messageId = options.messageId || null;
    const createdAt = options.createdAt || new Date().toISOString();
    const source = options.source || (role === "user" ? "visitor" : "local_demo");
    const store = options.store !== false;
    if (messageId && renderedMessageIds.has(messageId)) return null;

    const row = document.createElement("div");
    row.className = `message message--${role} message--source-${source.replace(/[^a-z0-9_-]/gi, "-")}`;
    if (messageId) {
      renderedMessageIds.add(messageId);
      row.dataset.messageId = messageId;
    }
    row.dataset.messageSource = source;

    const bubble = document.createElement("div");
    bubble.className = "message__bubble";
    const header = document.createElement("span");
    header.className = "message__source";
    header.textContent = sourceLabel(role, source);
    const body = document.createElement("span");
    body.className = "message__text";
    body.textContent = text;
    const time = document.createElement("time");
    time.className = "message__time";
    time.dateTime = new Date(createdAt).toISOString();
    time.textContent = formatTime(createdAt);
    bubble.append(header, body, time);
    row.appendChild(bubble);
    elements.messages.appendChild(row);

    if (store) {
      transcript.push({ role, text, messageId, createdAt, source, language });
      transcript = transcript.slice(-maxTranscriptMessages);
      writeTranscript(transcript);
    }
    scrollToBottom();
    return row;
  }

  function restoreTranscript() {
    elements.messages.replaceChildren();
    renderedMessageIds.clear();
    if (!transcript.length) {
      addMessage("assistant", copy.initial, { messageId: createId("LOCAL-WELCOME"), source: "local_welcome" });
      return;
    }
    for (const item of transcript) {
      addMessage(item.role, item.text, { messageId: item.messageId, createdAt: item.createdAt, source: item.source, store: false });
    }
  }

  function showTyping() {
    if (document.getElementById("typingMessage")) return;
    const row = document.createElement("div");
    row.className = "message message--assistant";
    row.id = "typingMessage";
    const bubble = document.createElement("div");
    bubble.className = "message__bubble typing";
    bubble.setAttribute("aria-label", copy.typing);
    for (let index = 0; index < 3; index += 1) bubble.appendChild(document.createElement("span"));
    row.appendChild(bubble);
    elements.messages.appendChild(row);
    announce(copy.thinking);
    scrollToBottom();
  }

  function hideTyping() {
    document.getElementById("typingMessage")?.remove();
  }

  function normalize(value) {
    return value.toLocaleLowerCase(copy.locale).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function localDemoResponse(userText) {
    const text = normalize(userText);
    const r = copy.responses;
    if (/\b(hola|buen dia|buenas|hello|hi|ola|bom dia|boa tarde)\b/.test(text)) return r.greeting;
    if (/(datos|data|privacidad|privacy|confidencial|security|seguridad|soberania|dados|privacidade|seguranca)/.test(text)) return r.privacy;
    if (/(pit|puesto inteligente|intelligent workstation|posto inteligente|posto de trabalho)/.test(text)) return r.pit;
    if (/(agente|agent|chatbot|inteligencia artificial|artificial intelligence|inteligencia artificial|\bia\b|\bai\b|asistente|assistant)/.test(text)) return r.agent;
    if (/(operacion|operation|process|proceso|empresa|company|organizacao|organization|mejorar|improve|melhorar|automatizar|automate)/.test(text)) return r.operation;
    if (/(plataforma|platform|evin|trazabilidad|traceability|rastreabilidade|evento|event|evidencia|evidence)/.test(text)) return r.evin;
    if (/(idioma|language|ingles|english|portugues|portuguese|hindi|chino|chinese|mandarin)/.test(text)) return r.language;
    if (/(precio|price|costo|cost|presupuesto|budget|cotizacion|quote|preco|orcamento)/.test(text)) return r.price;
    return r.default;
  }

  async function localAnswer(userText) {
    await new Promise((resolve) => setTimeout(resolve, 560));
    return { text: localDemoResponse(userText), messageId: createId("LOCAL"), createdAt: new Date().toISOString(), source: "local_demo" };
  }

  async function sendToAgent(userText, userMessageId) {
    if (agentMode === "backend" && apiBase) return requestBackendAnswer(userText, userMessageId);
    return localAnswer(userText);
  }

  function setChatOpen(open, { focus = true, initialize = true } = {}) {
    elements.chatPanel.classList.toggle("chat--collapsed", !open);
    elements.chatPanel.classList.toggle("is-open", open);
    elements.stage.classList.toggle("is-chat-open", open);
    elements.chatToggle.setAttribute("aria-expanded", String(open));
    elements.chatToggle.setAttribute("aria-label", open ? copy.close : copy.open);
    elements.chatBody.setAttribute("aria-hidden", String(!open));
    elements.chatBody.inert = !open;
    document.body.classList.toggle("is-mobile-chat-open", open);
    if (open && initialize && elements.messages.childElementCount === 0) restoreTranscript();
    if (open && focus) setTimeout(() => elements.input.focus(), 220);
    if (!open && focus) elements.chatToggle.focus();
  }

  async function submitMessage(value) {
    const text = value.trim();
    if (!text || sendButton.disabled) return;
    setChatOpen(true, { focus: false });
    sendButton.disabled = true;
    elements.input.value = "";
    resizeInput();
    const userMessageId = createId("WEB");
    addMessage("user", text, { messageId: userMessageId, source: "visitor" });
    showTyping();

    try {
      await beginConversation();
      if (agentMode !== "backend") {
        persistUserMessage(text, userMessageId).catch(() => setConnectionState("degraded"));
      }
      let answer;
      try {
        answer = await sendToAgent(text, userMessageId);
      } catch (error) {
        if (!(agentMode === "backend" && allowLocalFallback)) throw error;
        setConnectionState("degraded");
        persistUserMessage(text, userMessageId).catch(() => null);
        answer = await localAnswer(text);
        answer.source = "local_fallback";
        recordPublicEvent("fallback_used", { stage: "agent_response" }, conversationId, true);
      }
      hideTyping();
      addMessage("assistant", answer.text, { messageId: answer.messageId, createdAt: answer.createdAt, source: answer.source });

    } catch (error) {
      hideTyping();
      setConnectionState("degraded");
      addMessage("assistant", copy.error, { messageId: createId("SYSTEM"), source: "system_error" });
      recordPublicEvent("error_observed", { stage: "submit" }, conversationId, true);
    } finally {
      sendButton.disabled = false;
      elements.input.focus();
    }
  }

  function resizeInput() {
    elements.input.style.height = "auto";
    elements.input.style.height = `${Math.min(elements.input.scrollHeight, 88)}px`;
  }

  function resetChat({ focus = true, finishCurrent = true } = {}) {
    if (finishCurrent) {
      endConversation("new_conversation");
      clearConversationIdentity();
    }
    clearTranscript();
    renderedMessageIds.clear();
    elements.messages.replaceChildren();
    elements.input.value = "";
    resizeInput();
    addMessage("assistant", copy.initial, { messageId: createId("LOCAL-WELCOME"), source: "local_welcome" });
    renderConnectionState();
    announce(copy.reset);
    if (focus) elements.input.focus();
  }

  async function pollHumanMessages() {
    if (!apiBase || !conversationStarted || !conversationId || document.hidden || !navigator.onLine) return;
    try {
      const data = await withConversationToken((token) => publicApi(
        `/api/v1/public/chat/${encodeURIComponent(conversationId)}/messages?after=${lastRemoteMessageId}`,
        { headers: { "X-Conversation-Token": token, "X-Browser-Session-Id": browserSessionId } }
      ));
      for (const item of data?.messages || []) {
        lastRemoteMessageId = Math.max(lastRemoteMessageId, Number(item.id || 0));
        sessionSet(lastRemoteMessageKey, String(lastRemoteMessageId));
        if (item.role !== "human") continue;
        const added = addMessage("assistant", item.message, { messageId: item.message_id, createdAt: item.created_at_server, source: "human" });
        if (added) {
          announce(copy.humanReceived);
          recordPublicEvent("human_message_received", { messageId: item.message_id }, conversationId, true);
        }
      }
      if (healthPath || data) setConnectionState("connected");
    } catch (_) {
      setConnectionState("degraded");
    }
  }

  function schedulePoll(delay = pollIntervalMs) {
    clearTimeout(pollTimer);
    pollTimer = setTimeout(async () => {
      await pollHumanMessages();
      schedulePoll();
    }, delay);
  }

  function sendPageEndEvent() {
    if (!apiBase || !navigator.sendBeacon || !conversationStarted) return;
    const durationSeconds = Math.round((Date.now() - pageStartedAt) / 1000);
    const payload = eventPayload("page_session_end", { durationSeconds, conversationActive: conversationStarted });
    payload.durationSeconds = durationSeconds;
    navigator.sendBeacon(`${apiBase}/api/v1/public/events`, new Blob([JSON.stringify(payload)], { type: "application/json" }));
  }

  updateStaticTranslations();
  restoreTranscript();
  setChatOpen(false, { focus: false, initialize: false });
  verifyBackendHealth();
  recordPublicEvent("page_view", {}, null, false);
  schedulePoll();

  elements.mobileOpen?.addEventListener("click", () => setChatOpen(true));
  elements.chatToggle.addEventListener("click", () => setChatOpen(!elements.chatPanel.classList.contains("is-open")));
  elements.resetButton.addEventListener("click", () => {
    setChatOpen(true, { focus: false, initialize: false });
    resetChat();
  });
  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitMessage(elements.input.value);
  });
  elements.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      elements.form.requestSubmit();
    }
  });
  elements.input.addEventListener("input", resizeInput);
  elements.input.addEventListener("focus", () => {
    updateMobileViewportHeight();
    setTimeout(scrollToBottom, 160);
  });
  elements.suggestions.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-message]");
    if (button) submitMessage(button.dataset.message || "");
  });
  elements.languageSelect?.addEventListener("change", (event) => changeLanguage(event.target.value));

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      pollHumanMessages();
      schedulePoll();
    } else {
      clearTimeout(pollTimer);
    }
  });
  window.addEventListener("online", () => { verifyBackendHealth(); pollHumanMessages(); schedulePoll(500); });
  window.addEventListener("offline", renderConnectionState);
  window.addEventListener("pagehide", sendPageEndEvent);
  window.addEventListener("resize", updateMobileViewportHeight, { passive: true });
  window.addEventListener("orientationchange", updateMobileViewportHeight, { passive: true });
  window.visualViewport?.addEventListener("resize", updateMobileViewportHeight, { passive: true });
  window.visualViewport?.addEventListener("scroll", updateMobileViewportHeight, { passive: true });
  window.addEventListener("via:analytics-consent", (event) => {
    if (event.detail?.value === "granted") recordPublicEvent("page_view", {}, null, false);
  });

  updateMobileViewportHeight();
})();
