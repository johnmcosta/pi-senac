// acessibilidade.js
// Substitua inteiramente seu acessibilidade.js por este.
// Deve estar incluído antes do </body> em todas as páginas.

(function () {
  const STORAGE_KEY = "acessibilidade_v1";
  const DEFAULTS = {
    textSize: 100,      // porcentagem
    highContrast: "off",// "on" | "off"
    spacing: 1.6,       // número (line-height)
    animations: "on"    // "on" | "off"
  };

  function readSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULTS };
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULTS, parsed);
    } catch (err) {
      console.warn("Erro lendo acessibilidade:", err);
      return { ...DEFAULTS };
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      //console.log("Acessibilidade salva:", settings);
    } catch (err) {
      console.warn("Erro salvando acessibilidade:", err);
    }
  }

  function applySettings(settings) {
    // aplica font-size na raiz (apenas texto)
    if (typeof settings.textSize === "number") {
      document.documentElement.style.fontSize = settings.textSize + "%";
    } else {
      document.documentElement.style.fontSize = DEFAULTS.textSize + "%";
    }

    // alto contraste: usa classe 'contraste-alto' no body (mantém seu CSS)
    if (settings.highContrast === "on") {
      document.body.classList.add("contraste-alto");
    } else {
      document.body.classList.remove("contraste-alto");
    }

    // espaçamento: aplica line-height direto no body
    if (settings.spacing) {
      document.body.style.lineHeight = settings.spacing;
    } else {
      document.body.style.lineHeight = DEFAULTS.spacing;
    }

    // animações: usa classe 'ac-animations-off' para desativar transições
    if (settings.animations === "off") {
      document.documentElement.classList.add("ac-animations-off");
    } else {
      document.documentElement.classList.remove("ac-animations-off");
    }
  }

  // helpers de alteração
  function changeTextSize(direction) {
    const s = readSettings();
    let size = Number(s.textSize) || 100;
    if (direction === "increase") size += 10;
    if (direction === "decrease") size -= 10;
    if (size < 80) size = 80;
    if (size > 160) size = 160;
    s.textSize = size;
    saveSettings(s);
    applySettings(s);
  }

  function setContrast(on) {
    const s = readSettings();
    s.highContrast = on ? "on" : "off";
    saveSettings(s);
    applySettings(s);
  }

  function setSpacing(value) {
    const s = readSettings();
    s.spacing = value;
    saveSettings(s);
    applySettings(s);
  }

  function setAnimations(on) {
    const s = readSettings();
    s.animations = on ? "on" : "off";
    saveSettings(s);
    applySettings(s);
  }

  // inicializa e liga eventos se existirem controles na página
  document.addEventListener("DOMContentLoaded", () => {
    const current = readSettings();
    applySettings(current);

    // procura controles com a estrutura .setting > h2 + buttons (como no seu HTML)
    document.querySelectorAll(".setting").forEach(setting => {
      const h2 = setting.querySelector("h2");
      const title = (h2?.innerText || "").toLowerCase();
      const buttons = Array.from(setting.querySelectorAll("button"));

      if (title.includes("tamanho")) {
        if (buttons[0]) buttons[0].addEventListener("click", () => changeTextSize("decrease"));
        if (buttons[1]) buttons[1].addEventListener("click", () => changeTextSize("increase"));
      }

      if (title.includes("alto contraste") || title.includes("contraste")) {
        if (buttons[0]) buttons[0].addEventListener("click", () => setContrast(false));
        if (buttons[1]) buttons[1].addEventListener("click", () => setContrast(true));
      }

      if (title.includes("espaç") || title.includes("espaçamento")) {
        if (buttons[0]) buttons[0].addEventListener("click", () => setSpacing(1.4)); // diminuir
        if (buttons[1]) buttons[1].addEventListener("click", () => setSpacing(2));   // aumentar
      }

      if (title.includes("anima")) {
        if (buttons[0]) buttons[0].addEventListener("click", () => setAnimations(false));
        if (buttons[1]) buttons[1].addEventListener("click", () => setAnimations(true));
      }
    });

    // expose debug helpers (opcional)
    window.__acessibilidade = {
      read: readSettings,
      apply: applySettings,
      save: saveSettings,
      increaseText: () => changeTextSize("increase"),
      decreaseText: () => changeTextSize("decrease"),
      reset: () => { saveSettings(DEFAULTS); applySettings(DEFAULTS); }
    };
  });

  // adiciona classes CSS úteis caso não as tenha em seu CSS (você pode mover isso pro seu CSS principal)
  const style = document.createElement("style");
  style.textContent = `
    .contraste-alto { background:#000 !important; color:#fff !important; }
    .contraste-alto a, .contraste-alto h1, .contraste-alto h2, .contraste-alto h3, .contraste-alto p { color:#fff !important; }
    .ac-animations-off * { transition: none !important; animation: none !important; }
  `;
  document.head.appendChild(style);

})();
