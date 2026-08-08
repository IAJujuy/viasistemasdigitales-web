(() => {
  "use strict";

  const menuButton = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-site-nav]");
  const year = document.querySelector("[data-current-year]");

  if (year) year.textContent = String(new Date().getFullYear());

  function closeMenu() {
    if (!menuButton || !menu) return;
    menuButton.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
    document.body.classList.remove("is-menu-open");
  }

  menuButton?.addEventListener("click", () => {
    if (!menu) return;
    const open = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!open));
    menu.classList.toggle("is-open", !open);
    document.body.classList.toggle("is-menu-open", !open);
  });

  menu?.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 780) closeMenu();
  }, { passive: true });

  document.addEventListener("click", (event) => {
    const tracked = event.target.closest("[data-track-event]");
    if (!tracked) return;
    window.CAP_VIA_ANALYTICS?.track?.(tracked.dataset.trackEvent, {
      target: tracked.getAttribute("href") || tracked.dataset.trackTarget || null
    });
  });

  const capVideoCard = document.querySelector("[data-cap-video-card]");
  const capVideo = capVideoCard?.querySelector(".home-cap__video");
  const capVideoStatus = capVideoCard?.querySelector("[data-cap-video-status]");
  let capClickTimer = null;

  const capMessages = {
    es: { playing: "Video de CAP VIA reproduciéndose con audio.", ended: "Video finalizado. Doble clic para abrir la sección CAP VIA.", error: "No se pudo reproducir el video. Vuelve a hacer clic." },
    en: { playing: "CAP VIA video playing with sound.", ended: "Video finished. Double-click to open the CAP VIA section.", error: "The video could not be played. Click again." },
    pt: { playing: "Vídeo da CAP VIA em reprodução com som.", ended: "Vídeo finalizado. Clique duplo para abrir a seção CAP VIA.", error: "Não foi possível reproduzir o vídeo. Clique novamente." }
  };

  function capMessage(key) {
    const language = (document.documentElement.lang || "es").slice(0, 2);
    return (capMessages[language] || capMessages.es)[key];
  }

  function updateCapStatus(message) {
    if (capVideoStatus) capVideoStatus.textContent = message;
  }

  async function playCapVideo() {
    if (!capVideo || !capVideoCard) return;
    if (!capVideo.paused && !capVideo.ended) return;

    if (capVideo.ended || (Number.isFinite(capVideo.duration) && capVideo.currentTime >= capVideo.duration - 0.08)) {
      capVideo.currentTime = 0;
    }

    capVideo.muted = false;
    capVideo.volume = 1;
    try {
      await capVideo.play();
      capVideoCard.classList.remove("is-ended");
      capVideoCard.classList.add("is-playing");
      updateCapStatus(capMessage("playing"));
    } catch (error) {
      capVideoCard.classList.remove("is-playing");
      updateCapStatus(capMessage("error"));
      console.warn("CAP VIA video playback was blocked", error);
    }
  }

  function openCapSection() {
    if (!capVideoCard) return;
    const target = capVideoCard.dataset.capTarget;
    if (!target) return;
    window.CAP_VIA_ANALYTICS?.track?.("demo_opened", { target, source: "cap_video_double_click" });
    window.location.assign(target);
  }

  capVideoCard?.addEventListener("click", (event) => {
    if (event.detail > 1) return;
    window.clearTimeout(capClickTimer);
    capClickTimer = window.setTimeout(() => {
      capClickTimer = null;
      playCapVideo();
    }, 260);
  });

  capVideoCard?.addEventListener("dblclick", (event) => {
    event.preventDefault();
    window.clearTimeout(capClickTimer);
    capClickTimer = null;
    openCapSection();
  });

  capVideoCard?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.shiftKey) {
      event.preventDefault();
      openCapSection();
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      playCapVideo();
    }
  });

  capVideo?.addEventListener("play", () => {
    capVideoCard?.classList.add("is-playing");
    capVideoCard?.classList.remove("is-ended");
  });

  capVideo?.addEventListener("ended", () => {
    capVideoCard?.classList.remove("is-playing");
    capVideoCard?.classList.add("is-ended");
    updateCapStatus(capMessage("ended"));
  });

  capVideo?.addEventListener("error", () => {
    capVideoCard?.classList.remove("is-playing");
    updateCapStatus(capMessage("error"));
  });


  const copyEmailButton = document.querySelector("[data-copy-email]");
  copyEmailButton?.addEventListener("click", async () => {
    const email = copyEmailButton.dataset.copyEmail || "";
    const status = document.querySelector("[data-copy-status]");
    const language = (document.documentElement.lang || "es").slice(0, 2);
    const messages = {
      es: { ok: "Correo copiado. Ya podés pegarlo donde quieras.", fail: "No pude copiarlo automáticamente. El correo queda visible para copiar manualmente." },
      en: { ok: "Email copied. You can paste it wherever you need.", fail: "Automatic copy was not available. The email remains visible for manual copy." },
      pt: { ok: "E-mail copiado. Agora você pode colá-lo onde quiser.", fail: "Não foi possível copiar automaticamente. O e-mail continua visível para cópia manual." }
    };
    const message = messages[language] || messages.es;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }
    if (!copied) {
      try {
        const helper = document.createElement("textarea");
        helper.value = email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        helper.style.pointerEvents = "none";
        document.body.appendChild(helper);
        helper.select();
        helper.setSelectionRange(0, helper.value.length);
        copied = document.execCommand("copy");
        helper.remove();
      } catch (error) {
        copied = false;
      }
    }
    if (status) status.textContent = copied ? message.ok : message.fail;
    if (copied) window.CAP_VIA_ANALYTICS?.track?.("contact_email_copied", { domain: "viasistemasdigitales.com" });
  });

})();
