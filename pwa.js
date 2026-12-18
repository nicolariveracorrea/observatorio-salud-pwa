(function () {
  "use strict";

  var SESSION_KEY = "os_pwa_auth";
  // SHA-256 de la contraseña inicial "observatorio2026".
  var PASSWORD_HASH = "d53625b89662c08c11dc4789a6ca643edd22f6d1cb3a28a14727355bbed3c63b";

  function isStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }

  function isAuthed() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function markAuthed() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (e) {
      /* sin almacenamiento: la sesión dura lo que la pestaña */
    }
  }

  function sha256(text) {
    if (!window.crypto || !window.crypto.subtle) return Promise.resolve(null);
    var data = new TextEncoder().encode(text);
    return window.crypto.subtle.digest("SHA-256", data).then(function (digest) {
      return Array.from(new Uint8Array(digest))
        .map(function (b) {
          return b.toString(16).padStart(2, "0");
        })
        .join("");
    });
  }

  function buildGate() {
    var gate = document.createElement("div");
    gate.id = "pwaGate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.innerHTML =
      '<div class="pwa-card">' +
      '  <div class="pwa-logo">' +
      '    <img src="icons/icon-192.png" alt="">' +
      "    <div>" +
      "      <h1>Observatorio de Salud Territorial</h1>" +
      "      <p>Acceso protegido · datos reales 2014–2025</p>" +
      "    </div>" +
      "  </div>" +
      '  <form id="pwaForm" autocomplete="off">' +
      '    <label for="pwaPass">Contraseña</label>' +
      '    <input id="pwaPass" type="password" placeholder="Ingresa la contraseña" autofocus>' +
      '    <div class="pwa-error" id="pwaError"></div>' +
      '    <button type="submit">Ingresar</button>' +
      "  </form>" +
      '  <div class="pwa-hint">Si olvidaste la contraseña, consulta con la persona que administra el panel. El acceso es local y no cifra los datos.</div>' +
      "</div>";
    document.body.appendChild(gate);

    var form = gate.querySelector("#pwaForm");
    var input = gate.querySelector("#pwaPass");
    var error = gate.querySelector("#pwaError");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      error.textContent = "";
      sha256(input.value).then(function (hash) {
        if (hash === null) {
          error.textContent = "Abre la app desde https o localhost para verificar la contraseña.";
          return;
        }
        if (hash === PASSWORD_HASH) {
          markAuthed();
          document.documentElement.classList.remove("pwa-locked");
          gate.remove();
          maybeShowInstall();
          maybeShowIosHint();
        } else {
          error.textContent = "Contraseña incorrecta.";
          input.select();
        }
      });
    });
    setTimeout(function () {
      input.focus();
    }, 50);
  }

  if (!isAuthed()) {
    document.documentElement.classList.add("pwa-locked");
    if (document.body) buildGate();
    else document.addEventListener("DOMContentLoaded", buildGate);
  } else {
    document.documentElement.classList.remove("pwa-locked");
  }

  // ---- Instalación en Chrome / Edge / Android ----
  var deferredPrompt = null;
  var installBtn = document.createElement("button");
  installBtn.id = "pwaInstall";
  installBtn.type = "button";
  installBtn.innerHTML = '<img src="icons/icon-192.png" alt="">Instalar app';

  document.addEventListener("DOMContentLoaded", function () {
    document.body.appendChild(installBtn);

    var iosHint = document.createElement("div");
    iosHint.id = "pwaIosHint";
    iosHint.textContent =
      "Para instalarla en iPhone/iPad: Compartir → Añadir a pantalla de inicio.";
    document.body.appendChild(iosHint);
    maybeShowIosHint();
  });

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPrompt = event;
    maybeShowInstall();
  });

  installBtn.addEventListener("click", function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function () {
      deferredPrompt = null;
      installBtn.style.display = "none";
    });
  });

  window.addEventListener("appinstalled", function () {
    installBtn.style.display = "none";
  });

  function maybeShowInstall() {
    if (deferredPrompt && !isStandalone() && isAuthed()) {
      installBtn.style.display = "inline-flex";
    }
  }

  function maybeShowIosHint() {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    var hint = document.getElementById("pwaIosHint");
    if (hint && ios && !isStandalone() && isAuthed()) {
      hint.style.display = "block";
    }
  }

  // ---- Funcionamiento sin internet ----
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function (err) {
        console.warn("Service worker:", err);
      });
    });
  }
})();
