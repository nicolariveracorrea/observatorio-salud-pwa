/* PWA v27 — Fuentes oficiales SENAMHI (Fase 2A).
   Capa independiente del dashboard base: solo consulta el backend del equipo
   (estado/datos ya sincronizados en el servidor) y muestra estado real. No
   modifica datos base, índice, evidencia ni modelo. No guarda credenciales. */
(function () {
  "use strict";

  const SF_STATE = {
    status: null,
    observations: null,
    monthly: null,
    loading: false,
    inFlight: false,
    timer: null,
    hookTimer: null,
    seq: 0,
    error: "",
  };

  function sfEsc(value) {
    if (typeof esc === "function") return esc(value);
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function sfToast(message, kind) {
    if (typeof showToast === "function") showToast(message, kind || "");
  }
  function sfNum(value) {
    if (value == null || Number.isNaN(Number(value))) return "—";
    return new Intl.NumberFormat("es-PE").format(Number(value));
  }
  function sfDec(value, digits) {
    if (value == null || Number.isNaN(Number(value))) return "—";
    return Number(value).toFixed(digits == null ? 2 : digits).replace(".", ",");
  }
  function sfDate(value, withTime) {
    if (!value) return "—";
    const raw = String(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return raw;
    return date.toLocaleDateString("es-PE", withTime
      ? { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" }
      : { year: "numeric", month: "short", day: "2-digit" });
  }
  function sfRunLabel(status) {
    return { running: "En curso", ok: "Completado", partial: "Parcial", error: "Error" }[status] || status || "—";
  }
  function sfSourceLabel(status) {
    return {
      ok: "Correcto",
      partial: "Parcial",
      error: "Error",
      disabled: "Desactivado",
      unavailable: "No disponible",
      pending: "Pendiente",
    }[status] || status || "—";
  }

  function sfCanWrite() {
    return Boolean(
      typeof BACKEND !== "undefined" &&
        BACKEND.online &&
        BACKEND.user &&
        (BACKEND.user.role === "admin" || BACKEND.user.role === "analista")
    );
  }

  function sfStopPoll() {
    if (SF_STATE.timer) {
      clearTimeout(SF_STATE.timer);
      SF_STATE.timer = null;
    }
  }

  function sfSchedulePoll(delay) {
    sfStopPoll();
    if (!delay || delay <= 0) return;
    SF_STATE.timer = setTimeout(function () {
      SF_STATE.timer = null;
      senRefresh(true);
    }, delay);
  }

  function senBadgeSet(text, cls) {
    const badge = document.getElementById("senBadge");
    if (!badge) return;
    badge.className = "sen-badge " + (cls || "");
    badge.textContent = text;
  }

  function senRenderDisconnected() {
    sfStopPoll();
    SF_STATE.status = null;
    SF_STATE.observations = null;
    SF_STATE.monthly = null;
    SF_STATE.error = "";
    senBadgeSet("Sin conexión", "");
    const sync = document.getElementById("senSync");
    if (sync) sync.hidden = true;
    const body = document.getElementById("senBody");
    if (!body) return;
    body.innerHTML =
      '<div class="sen-empty" id="senDisconnected"><b>Conecta la Biblioteca del equipo para ver el estado real de SENAMHI.</b>' +
      'El conector corre en el servidor (auto-run cada 60 min y al arrancar/despertar Render), sin depender de este navegador. ' +
      'Abre <a href="#c-docs">Documentos</a> y usa “Conectar” con tu sesión de administrador o analista.</div>' +
      '<div class="sen-empty"><b>Estado local de esta PWA</b>Los datos base 2014–2025 del dashboard siguen disponibles sin conexión. ' +
      'La capa SENAMHI es una fuente oficial separada y no modifica el índice ni el modelo.</div>';
  }

  function senRenderError(message) {
    const body = document.getElementById("senBody");
    if (!body) return;
    body.innerHTML =
      '<div class="sen-error"><b>No se pudo consultar el estado de SENAMHI.</b> ' +
      sfEsc(message || "Error de conexión.") +
      '</div><div class="sen-empty">Revisa la conexión con el backend o vuelve a iniciar sesión en <a href="#c-docs">Documentos</a>.</div>';
  }

  function sfVariableChips(status) {
    const vars = Array.isArray(status.variables) ? status.variables : [];
    const lookup = {};
    vars.forEach(function (v) { lookup[v.key] = v; });
    const order = ["temperature", "precipitation", "pm25", "pm10", "so2", "no2", "o3", "co"];
    const chips = [];
    order.forEach(function (key) {
      const v = lookup[key];
      if (!v) return;
      const cls = v.available ? "ok" : "warn";
      chips.push(
        '<span class="sen-var ' + cls + '" title="' + sfEsc(v.note || (v.available ? v.label : "Sin datos")) + '">' +
        "<b>" + sfEsc(v.label) + "</b> " + sfNum(v.records) + " · " + sfEsc(v.unit) +
        "</span>"
      );
    });
    return chips.join("");
  }

  function sfSourcesLine(status) {
    const sources = status.sources && typeof status.sources === "object" ? status.sources : {};
    const keys = ["temperatura_actual", "calidad_aire_mapa", "calidad_aire_diario", "met_historico", "precipitacion_actual"];
    const items = [];
    keys.forEach(function (key) {
      const entry = sources[key];
      if (!entry) return;
      const st = entry.status || "unavailable";
      let detail = "";
      if (key === "temperatura_actual") detail = " · " + sfNum(entry.found) + " obs";
      else if (key === "calidad_aire_mapa") detail = " · " + sfNum(entry.found) + " obs";
      else if (key === "calidad_aire_diario") detail = " · " + sfNum(entry.requests) + " cons.";
      else if (key === "met_historico") detail = " · " + sfNum(entry.requests) + " cons.";
      else if (key === "precipitacion_actual") detail = entry.found ? " · " + sfNum(entry.found) + " reg." : " · n/d actual";
      items.push(
        '<span class="sen-source"><b>' + sfEsc(entry.label || key) + '</b>: ' +
        sfEsc(sfSourceLabel(st)) + sfEsc(detail) + "</span>"
      );
    });
    return items.length ? '<div class="sen-sources">' + items.join("") + "</div>" : "";
  }

  function sfObservationsTable(payload) {
    if (!payload || !Array.isArray(payload.items)) {
      return '<div class="sen-empty">No se pudieron cargar las observaciones.</div>';
    }
    if (!payload.items.length) {
      return '<div class="sen-empty"><b>Sin observaciones todavía.</b>El conector aún no ha sincronizado o está desactivado en el backend.</div>';
    }
    const rows = payload.items.map(function (item) {
      const stamp = String(item.observed_date || "") +
        (item.observed_hour != null ? " " + String(item.observed_hour).padStart(2, "0") + ":00" : "");
      return "<tr>" +
        "<td><b>" + sfEsc(item.station_name) + "</b>" +
        (item.station_code ? ' <span class="sen-code">' + sfEsc(item.station_code) + "</span>" : "") +
        '<span class="sen-sub">' + sfEsc(item.network || item.period_type || "") + "</span></td>" +
        "<td>" + sfEsc(item.department || "DESCONOCIDO") +
        (item.district ? '<span class="sen-sub">' + sfEsc(item.district) + "</span>" : "") + "</td>" +
        '<td class="nowrap">' + sfEsc(stamp) +
        '<span class="sen-sub">' + sfEsc(item.period_type) + "</span></td>" +
        "<td>" + sfEsc(item.variable_label) + "</td>" +
        '<td class="num">' + sfDec(item.value, 2) + "</td>" +
        "<td>" + sfEsc(item.unit) + "</td></tr>";
    }).join("");
    return '<div class="sen-table-wrap"><table class="sen-table">' +
      "<thead><tr><th>Estación</th><th>Depto</th><th>Fecha</th><th>Variable</th><th style=\"text-align:right\">Valor</th><th>Unidad</th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table></div>";
  }

  function sfMonthlyTable(payload) {
    if (!payload || !Array.isArray(payload.items)) {
      return '<div class="sen-empty">No se pudieron cargar los agregados mensuales.</div>';
    }
    if (!payload.items.length) {
      return '<div class="sen-empty"><b>Sin agregados mensuales todavía.</b>Se calculan al haber observaciones válidas; los faltantes no se rellenan con 0.</div>';
    }
    const rows = payload.items.map(function (item) {
      return "<tr>" +
        "<td><b>" + sfEsc(item.station_name || item.station_id || "—") + "</b>" +
        (item.station_code ? ' <span class="sen-code">' + sfEsc(item.station_code) + "</span>" : "") + "</td>" +
        "<td>" + sfEsc(item.department || "DESCONOCIDO") + "</td>" +
        '<td class="nowrap">' + String(item.month).padStart(2, "0") + "/" + item.year + "</td>" +
        "<td>" + sfEsc(item.variable_label) + "</td>" +
        '<td class="num">' + sfDec(item.value, 2) + '<span class="sen-sub">' + sfEsc(item.unit) + "</span></td>" +
        '<td class="num">' + sfDec(item.coverage_pct, 1) + '%<span class="sen-sub">' +
        sfNum(item.days_covered) + "/" + sfNum(item.days_in_month) + " días</span></td>" +
        '<td><span class="sen-badge ' + (item.is_complete ? "ok" : "warn") + '">' +
        (item.is_complete ? "Completo" : "Incompleto") + "</span>" +
        '<span class="sen-sub">' + sfNum(item.stations_observed) + " est.</span></td></tr>";
    }).join("");
    return '<div class="sen-table-wrap"><table class="sen-table">' +
      "<thead><tr><th>Estación</th><th>Depto</th><th>Mes</th><th>Variable</th><th style=\"text-align:right\">Valor</th><th style=\"text-align:right\">Cobertura</th><th>Estado</th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table></div>";
  }

  function senRenderConnected() {
    const body = document.getElementById("senBody");
    if (!body) return;
    const s = SF_STATE.status || {};
    const c = s.counts || {};
    const latest = s.latest || null;
    const running = Boolean(s.running);
    const enabled = s.enabled !== false;
    const available = s.available !== false;
    const canWrite = sfCanWrite();
    const sync = document.getElementById("senSync");
    if (sync) {
      sync.hidden = !canWrite;
      sync.disabled = running || !enabled || !available;
      sync.textContent = running ? "Sincronizando…" : "Sincronizar SENAMHI";
    }
    let badgeClass = "ok";
    let badgeText = "Activo";
    if (running) { badgeClass = "info"; badgeText = "Sincronizando…"; }
    else if (!enabled) { badgeClass = "warn"; badgeText = "Desactivado"; }
    else if (!available) { badgeClass = "bad"; badgeText = "No disponible"; }
    senBadgeSet(badgeText, badgeClass);

    const vars = Array.isArray(s.variables) ? s.variables : [];
    const availableVars = vars.filter(function (v) { return v.available; }).length;
    const latestText = latest
      ? sfDate(latest.started_at, true) + " · " + sfRunLabel(latest.status)
      : "Sin sincronizaciones";
    const nextText = s.next_run
      ? sfDate(s.next_run, true)
      : (s.autorun ? "—" : "Auto-run desactivado");
    const errors = Array.isArray(s.errors) ? s.errors : [];
    const precip = vars.filter(function (v) { return v.key === "precipitation"; })[0];
    const precipNote = precip && !precip.available && precip.note
      ? '<p class="sen-meta-line"><b>Precipitación:</b> ' + sfEsc(precip.note) + "</p>"
      : "";
    const errorBlock = errors.length
      ? '<div class="sen-error"><b>Errores/avisos de la última corrida:</b> ' +
        errors.slice(0, 5).map(function (item) {
          return sfEsc(item.source || "fuente") + ": " + sfEsc(item.error || "");
        }).join(" · ") + "</div>"
      : "";
    const roleNote = !canWrite && BACKEND.user
      ? '<p class="sen-meta-line">Tu rol es de lectura: puedes consultar el estado y los datos, pero no lanzar sincronizaciones.</p>'
      : "";
    const disabledNote = !enabled
      ? '<div class="sen-error"><b>Conector desactivado en el backend.</b> Activa OBS_SENAMHI_ENABLED=1 para sincronizar.</div>'
      : (!available
        ? '<div class="sen-error"><b>Conector no disponible.</b> Falta la dependencia httpx en el servidor.</div>'
        : "");
    const emptyText = !enabled
      ? "Conector SENAMHI desactivado en el backend (OBS_SENAMHI_ENABLED=0)."
      : (!available
        ? "El conector no está disponible en el servidor (falta httpx)."
        : "El conector aún no ha sincronizado; pulsa Sincronizar SENAMHI (admin/analista) o espera el auto-run.");
    const obsHtml = SF_STATE.observations && SF_STATE.observations.items && SF_STATE.observations.items.length
      ? sfObservationsTable(SF_STATE.observations)
      : '<div class="sen-empty"><b>Sin observaciones todavía.</b>' + sfEsc(emptyText) + "</div>";
    const monthlyHtml = SF_STATE.monthly && SF_STATE.monthly.items && SF_STATE.monthly.items.length
      ? sfMonthlyTable(SF_STATE.monthly)
      : '<div class="sen-empty"><b>Sin agregados mensuales todavía.</b>' + sfEsc(emptyText) + "</div>";
    const latestDetail = latest
      ? sfNum(latest.found) + " encontrados · " + sfNum(latest.new) + " nuevos · " +
        sfNum(latest.updated) + " actualizados · " + sfNum(latest.duplicates) + " duplicados"
      : "Sin corridas registradas";
    const latestRunLine = latest && latest.message
      ? '<p class="sen-meta-line"><b>Última corrida:</b> ' + sfEsc(latest.message) + "</p>"
      : "";
    const coverageText = sfNum(c.departments_covered) + "/" + sfNum(c.departments_expected) + " departamentos";
    const varsText = sfNum(availableVars) + "/" + sfNum(vars.length);
    const obsTotal = c.observations != null ? c.observations : (SF_STATE.observations ? SF_STATE.observations.total : null);
    const obsDates = c.date_min || c.date_max
      ? String(c.date_min || "—") + " → " + String(c.date_max || "—")
      : "sin fechas";

    body.innerHTML =
      '<div class="sen-grid">' +
        '<div class="sen-stat"><small>Estado</small><b>' + sfEsc(badgeText) + "</b><span>" +
          (s.autorun ? "Auto-run cada " + sfNum(s.interval_minutes) + " min" : "Auto-run desactivado") + "</span></div>" +
        '<div class="sen-stat"><small>Última sincronización</small><b>' + sfEsc(latestText) + "</b><span>" + sfEsc(latestDetail) + "</span></div>" +
        '<div class="sen-stat"><small>Próxima ejecución</small><b>' + sfEsc(nextText) + "</b><span>" +
          (s.autorun ? "Al arrancar/despertar el servidor si toca" : "Sincronización manual disponible") + "</span></div>" +
        '<div class="sen-stat"><small>Cobertura</small><b>' + sfEsc(coverageText) + "</b><span>" +
          sfNum(c.stations) + " estaciones · " + sfNum(c.stations_unknown_department) + " sin departamento</span></div>" +
        '<div class="sen-stat"><small>Estaciones</small><b>' + sfNum(c.stations) + "</b><span>" +
          sfNum(c.stations_known_department) + " con departamento mapeado</span></div>" +
        '<div class="sen-stat"><small>Observaciones</small><b>' + sfNum(obsTotal) + "</b><span>" + sfEsc(obsDates) + "</span></div>" +
        '<div class="sen-stat"><small>Variables con datos</small><b>' + sfEsc(varsText) + "</b><span>Incluye temperatura, precipitación y calidad del aire</span></div>" +
        '<div class="sen-stat"><small>Errores / reintentos</small><b>' +
          (latest ? sfNum(latest.errors_count) + " / " + sfNum(latest.retries) : "—") + "</b><span>" +
          (latest ? sfNum(latest.invalid_count) + " inválidos · " +
            (latest.duration_ms != null ? (Number(latest.duration_ms) / 1000).toFixed(1) + " s" : "—") : "Sin datos") + "</span></div>" +
      "</div>" +
      '<div class="sen-vars">' + sfVariableChips(s) + "</div>" +
      precipNote + roleNote + disabledNote + errorBlock + latestRunLine +
      sfSourcesLine(s) +
      '<div class="sen-tables">' +
        '<div class="sen-block"><h3>Últimas observaciones <span>' +
          (SF_STATE.observations ? sfNum(SF_STATE.observations.total) + " registro(s) normalizado(s)" : "—") +
          "</span></h3>" + obsHtml + "</div>" +
        '<div class="sen-block"><h3>Agregados mensuales <span>' +
          (SF_STATE.monthly ? sfNum(SF_STATE.monthly.total) + " agregado(s) por estación" : "—") +
          "</span></h3>" + monthlyHtml + "</div>" +
      "</div>";
  }

  async function senRefresh(silent) {
    if (typeof BACKEND === "undefined" || !BACKEND.online) {
      senRenderDisconnected();
      return;
    }
    if (SF_STATE.inFlight) return;
    const seq = ++SF_STATE.seq;
    SF_STATE.inFlight = true;
    SF_STATE.loading = true;
    try {
      const results = await Promise.allSettled([
        backendRequest("/api/senamhi/status"),
        backendRequest("/api/senamhi/observations?limit=10"),
        backendRequest("/api/senamhi/monthly?level=station&limit=10"),
      ]);
      if (seq !== SF_STATE.seq) return;
      if (typeof BACKEND === "undefined" || !BACKEND.online) {
        senRenderDisconnected();
        return;
      }
      if (results[0].status !== "fulfilled") throw results[0].reason;
      SF_STATE.status = results[0].value;
      SF_STATE.observations = results[1].status === "fulfilled" ? results[1].value : null;
      SF_STATE.monthly = results[2].status === "fulfilled" ? results[2].value : null;
      SF_STATE.error = "";
      senRenderConnected();
      sfSchedulePoll(SF_STATE.status && SF_STATE.status.running ? 2500 : 0);
    } catch (error) {
      if (error && error.status === 401) {
        // backendRequest ya disparó backendSessionExpired; el hook actualizará.
        return;
      }
      SF_STATE.error = (error && error.message) || "No se pudo consultar SENAMHI.";
      if (!silent) {
        senRenderError(SF_STATE.error);
        senBadgeSet("Error", "bad");
      } else {
        sfToast(SF_STATE.error, "bad");
      }
      sfSchedulePoll(10000);
    } finally {
      SF_STATE.inFlight = false;
      SF_STATE.loading = false;
    }
  }

  async function senSyncNow() {
    const button = document.getElementById("senSync");
    if (!button || !sfCanWrite()) return;
    button.disabled = true;
    button.textContent = "Iniciando…";
    try {
      const result = await backendRequest("/api/senamhi/sync", { method: "POST" });
      sfToast((result && result.message) || "Sincronización SENAMHI iniciada en segundo plano.", "ok");
      await senRefresh(true);
    } catch (error) {
      if (error && error.status === 401) return;
      if (error && error.status === 409) {
        sfToast("Ya hay una sincronización SENAMHI en curso; se mostrará el avance.", "bad");
      } else if (error && error.status === 503) {
        sfToast("El conector SENAMHI está desactivado o falta httpx en el backend (503).", "bad");
      } else if (error && error.status === 403) {
        sfToast("Tu rol no permite sincronizar SENAMHI.", "bad");
      } else {
        sfToast((error && error.message) || "No se pudo iniciar la sincronización SENAMHI.", "bad");
      }
      button.disabled = false;
      button.textContent = "Sincronizar SENAMHI";
    }
  }

  function senHookBackendPanel() {
    clearTimeout(SF_STATE.hookTimer);
    SF_STATE.hookTimer = setTimeout(function () {
      SF_STATE.seq++;
      sfStopPoll();
      if (typeof BACKEND !== "undefined" && BACKEND.online) senRefresh(true);
      else senRenderDisconnected();
    }, 90);
  }

  function initFuentesPwa() {
    const nav = document.getElementById("nav");
    const docsSection = document.getElementById("c-docs");
    if (!nav || !docsSection) return;
    if (document.getElementById("c-fuentes")) return;

    const section = document.createElement("section");
    section.className = "card sen-card";
    section.id = "c-fuentes";
    section.innerHTML =
      '<div class="sen-head">' +
        '<div>' +
          '<div class="sen-kicker">Fuentes oficiales · conector autónomo</div>' +
          "<h2>Fuentes SENAMHI</h2>" +
          '<div class="sen-sub">Temperatura, precipitación y calidad del aire desde endpoints públicos oficiales del SENAMHI. Capa separada: no modifica datos base, índice, evidencia ni modelo.</div>' +
        "</div>" +
        '<div class="sen-actions">' +
          '<span class="sen-badge" id="senBadge">Sin conexión</span>' +
          '<a class="btn ghost" id="senOpenLink" href="#c-open">Datos abiertos</a>' +
          '<button class="btn" id="senSync" type="button" hidden>Sincronizar SENAMHI</button>' +
        "</div>" +
      "</div>" +
      '<div class="sen-body" id="senBody"></div>' +
      '<div class="sen-note"><b>Open data público sin login ni bypass</b> (User-Agent identificable, límite de tasa, timeouts y reintentos; sin paywalls ni captchas). ' +
        'Los datos de calidad del aire del mapa público son “no validados” según el propio SENAMHI. ' +
        'Render free duerme el servicio y usa disco efímero: los registros pueden perderse al reiniciar; el auto-run del servidor (OBS_SENAMHI_AUTORUN=1, cada 60 min) vuelve a sincronizar al despertar. ' +
        'No cambia los umbrales 20/10, la evidencia, el índice ni el modelo. <a href="#c-open">Ver la sección de datos abiertos de la base</a>.</div>';
    docsSection.parentNode.insertBefore(section, docsSection);

    const link = document.createElement("a");
    link.dataset.t = "c-fuentes";
    link.href = "#c-fuentes";
    link.innerHTML =
      '<span class="nav-ic" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' +
      '<path d="M4 7h16M4 12h16M4 17h10"/><circle cx="18" cy="17" r="2"/></svg></span>Fuentes';
    const docsLink = nav.querySelector('a[data-t="c-docs"]');
    if (docsLink) nav.insertBefore(link, docsLink); else nav.appendChild(link);
    link.onclick = function (event) {
      if (event && event.preventDefault) event.preventDefault();
      nav.querySelectorAll("a").forEach(function (a) { a.classList.remove("active"); });
      link.classList.add("active");
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      section.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (typeof BACKEND !== "undefined" && BACKEND.online) senRefresh(true);
    };

    const syncButton = document.getElementById("senSync");
    if (syncButton) syncButton.onclick = senSyncNow;

    try {
      if (typeof window.renderBackendPanel === "function" && !window.renderBackendPanel.__senWrapped) {
        const original = window.renderBackendPanel;
        const wrapped = function () {
          const result = original.apply(this, arguments);
          senHookBackendPanel();
          return result;
        };
        wrapped.__senWrapped = true;
        window.renderBackendPanel = wrapped;
      }
    } catch (e) { /* la sección funciona igual con el refresco periódico */ }

    // Refresco inicial y periódico suave (solo con sesión del equipo activa).
    if (typeof BACKEND !== "undefined" && BACKEND.online) senRefresh(true);
    else senRenderDisconnected();
    setInterval(function () {
      if (typeof BACKEND !== "undefined" && BACKEND.online && !document.hidden && !SF_STATE.inFlight) {
        senRefresh(true);
      }
    }, 30000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFuentesPwa);
  } else {
    initFuentesPwa();
  }
})();
