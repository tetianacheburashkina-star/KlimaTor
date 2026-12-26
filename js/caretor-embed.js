(function () {
  const STORAGE_KEYS = {
    enabled: "kt_caretor_embed_enabled",
    phone: "ct_phone",
    whatsapp: "ct_whatsapp",
    sosActive: "ct_sos_active_entity",
    sosScript: "ct_sos_entity",
    sosStop: "ct_sos_stop_entity",
    sosLamp: "ct_corridor_entity",
    nightScene: "ct_night_entity",
    doorSensor: "ct_door_entity",
    zigbeeSos: "kt_zigbee_sos_entity"
  };

  const DEFAULTS = {
    phone: "",
    whatsapp: "",
    sosActive: "input_boolean.caretor_sos_active",
    sosScript: "script.caretor_sos_lamp",
    sosStop: "script.caretor_sos_stop",
    sosLamp: "light.white"
  };

  function getMainCfg() {
    try {
      return JSON.parse(localStorage.getItem("klimator_cfg") || "{}");
    } catch (_) {
      return {};
    }
  }

  function sanitizeTel(raw) {
    const cleaned = String(raw || "").replace(/[^\d+]/g, "").trim();
    if (!cleaned) return "";
    const normalized = cleaned.startsWith("+")
      ? "+" + cleaned.slice(1).replace(/\+/g, "")
      : cleaned.replace(/\+/g, "");
    const digitsCount = normalized.replace(/\D/g, "").length;
    return digitsCount >= 5 ? normalized : "";
  }

  function sanitizeWaDigits(raw) {
    const digits = String(raw || "").replace(/\D/g, "").trim();
    return digits.length >= 5 ? digits : "";
  }

  function readCfg() {
    const main = getMainCfg();
    const storedPhone = localStorage.getItem(STORAGE_KEYS.phone);
    const storedWa = localStorage.getItem(STORAGE_KEYS.whatsapp);
    const phone = storedPhone !== null ? storedPhone.trim() : DEFAULTS.phone;
    const whatsapp = storedWa !== null ? storedWa.trim() : DEFAULTS.whatsapp;
    return {
      enabled: localStorage.getItem(STORAGE_KEYS.enabled) !== "0",
      haUrl: (localStorage.getItem("kt_ha_url") || main.url || "").trim().replace(/\/+$/, ""),
      haToken: (localStorage.getItem("kt_ha_token") || main.token || "").replace(/^Bearer\s+/i, "").trim(),
      mode: localStorage.getItem("kt_custom_mode") || main.mode || "demo",
      phone,
      whatsapp,
      sosActive: (localStorage.getItem(STORAGE_KEYS.sosActive) || DEFAULTS.sosActive).trim(),
      sosScript: (localStorage.getItem(STORAGE_KEYS.sosScript) || DEFAULTS.sosScript).trim(),
      sosStop: (localStorage.getItem(STORAGE_KEYS.sosStop) || DEFAULTS.sosStop).trim(),
      sosLamp: (localStorage.getItem(STORAGE_KEYS.sosLamp) || DEFAULTS.sosLamp).trim(),
      nightScene: (localStorage.getItem(STORAGE_KEYS.nightScene) || "").trim(),
      doorSensor: (localStorage.getItem(STORAGE_KEYS.doorSensor) || "").trim(),
      zigbeeSos: (localStorage.getItem(STORAGE_KEYS.zigbeeSos) || "").trim()
    };
  }

  function injectStyles() {
    if (document.getElementById("ktCaretorEmbedStyle")) return;
    const style = document.createElement("style");
    style.id = "ktCaretorEmbedStyle";
    style.textContent = `
      .kt-caretor-section { margin-top: 16px; }
      .kt-caretor-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 12px; }
      @media (max-width: 820px) { .kt-caretor-grid { grid-template-columns: 1fr; } }
      .kt-caretor-sos-box {
        background: linear-gradient(145deg, rgba(239, 68, 68, 0.2), rgba(15, 23, 42, 0.92));
        border: 2px solid rgba(248, 113, 113, 0.65); border-radius: 14px; padding: 14px; text-align: center;
        display: flex; flex-direction: column; align-items: center;
      }
      .kt-caretor-sos-box.active { box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.28); border-color: #fca5a5; }
      .kt-ct-btn-main {
        width: 156px; height: 156px; border-radius: 50%; padding: 16px;
        border: 3px solid rgba(254, 202, 202, 0.85); cursor: pointer;
        background: radial-gradient(circle at 35% 30%, #f87171, #dc2626 65%, #991b1b);
        color: #fff; font-weight: 900; font-size: 1.05rem; line-height: 1.2;
        box-shadow: 0 10px 28px rgba(220, 38, 38, 0.45);
        margin: 4px auto 12px; display: flex; align-items: center; justify-content: center; text-align: center;
      }
      .kt-caretor-sos-box.active .kt-ct-btn-main {
        animation: ktSosPulse 1.3s infinite ease-in-out;
      }
      @keyframes ktSosPulse {
        0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
        50% { transform: scale(1.04); box-shadow: 0 0 0 14px rgba(239, 68, 68, 0); }
      }
      .kt-ct-btn-reset {
        width: 100%; padding: 11px; border-radius: 10px; cursor: pointer;
        border: 1px solid rgba(251, 191, 36, 0.55); background: rgba(251, 191, 36, 0.16);
        color: #fde68a; font-weight: 700; margin-bottom: 8px;
      }
      .kt-ct-links { width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .kt-ct-links a {
        text-decoration: none; padding: 10px; border-radius: 10px; font-weight: 700; font-size: 0.9rem;
        background: rgba(16, 185, 129, 0.2); border: 1px solid rgba(16, 185, 129, 0.5); color: #d1fae5;
      }
      .kt-ct-links a.call { background: rgba(56, 189, 248, 0.2); border-color: rgba(56, 189, 248, 0.5); color: #e0f2fe; }
      .kt-ct-links a.disabled { opacity: 0.45; pointer-events: none; }
      .kt-ct-row {
        display: flex; justify-content: space-between; align-items: center; gap: 10px;
        background: rgba(7, 13, 25, 0.65); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 10px; padding: 10px 12px; margin-bottom: 8px;
      }
      .kt-ct-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .kt-ct-actions button {
        padding: 12px; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(7, 13, 25, 0.75); color: #f8fafc; font-weight: 700; cursor: pointer;
      }
      .kt-ct-log { list-style: none; margin: 0; padding: 0; max-height: 150px; overflow-y: auto; font-family: monospace; font-size: 0.8rem; color: #cbd5e1; }
      .kt-ct-log li { padding: 5px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.06); }
    `;
    document.head.appendChild(style);
  }

  async function callHA(domain, service, entityId) {
    const cfg = readCfg();
    if (cfg.mode === "demo" || !cfg.haUrl || !cfg.haToken || !entityId) return false;
    const res = await fetch(`${cfg.haUrl}/api/services/${domain}/${service}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.haToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ entity_id: entityId })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return true;
  }

  function persistFromInputs() {
    const enabledEl = document.getElementById("ctEmbEnabled");
    const activeEl = document.getElementById("ctEmbActive");
    const scriptEl = document.getElementById("ctEmbScript");
    const stopEl = document.getElementById("ctEmbStop");
    const lampEl = document.getElementById("ctEmbLamp");
    const zigbeeEl = document.getElementById("ctEmbZigbee");
    const phoneEl = document.getElementById("ctEmbPhone");
    const waEl = document.getElementById("ctEmbWhatsapp");
    if (!enabledEl || !phoneEl) return;

    const cleanPhone = sanitizeTel(phoneEl.value);
    const cleanWa = waEl ? sanitizeWaDigits(waEl.value) : "";

    localStorage.setItem(STORAGE_KEYS.enabled, enabledEl.checked ? "1" : "0");
    localStorage.setItem(STORAGE_KEYS.sosActive, (activeEl?.value || "").trim() || DEFAULTS.sosActive);
    localStorage.setItem(STORAGE_KEYS.sosScript, (scriptEl?.value || "").trim() || DEFAULTS.sosScript);
    localStorage.setItem(STORAGE_KEYS.sosStop, (stopEl?.value || "").trim() || DEFAULTS.sosStop);
    localStorage.setItem(STORAGE_KEYS.sosLamp, (lampEl?.value || "").trim() || DEFAULTS.sosLamp);
    localStorage.setItem(STORAGE_KEYS.zigbeeSos, (zigbeeEl?.value || "").trim());
    localStorage.setItem(STORAGE_KEYS.phone, cleanPhone);
    localStorage.setItem(STORAGE_KEYS.whatsapp, cleanWa);

    window.dispatchEvent(new CustomEvent("kt:caretor-updated", { detail: { phone: cleanPhone, whatsapp: cleanWa } }));
    renderCaretorSection();
  }

  function appendSettingsFields() {
    const saveBtn = document.getElementById("saveSettingsBtn");
    const modalContent = saveBtn && saveBtn.closest(".modal-content");
    if (!modalContent || document.getElementById("ktCaretorSettingsBlock")) return;

    const block = document.createElement("div");
    block.id = "ktCaretorSettingsBlock";
    block.innerHTML = `
      <div class="settings-divider">CareTor SOS & Zigbee</div>
      <div class="form-group">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" id="ctEmbEnabled" />
          <span>Show full CareTor block on KlimaTor</span>
        </label>
      </div>
      <div class="form-group"><label>SOS Flag (input_boolean.*)</label><input type="text" id="ctEmbActive" placeholder="input_boolean.caretor_sos_active" /></div>
      <div class="form-group"><label>SOS Script (script.*)</label><input type="text" id="ctEmbScript" placeholder="script.caretor_sos_lamp" /></div>
      <div class="form-group"><label>SOS Stop Script (script.*)</label><input type="text" id="ctEmbStop" placeholder="script.caretor_sos_stop" /></div>
      <div class="form-group"><label>SOS Lamp (light.*)</label><input type="text" id="ctEmbLamp" placeholder="light.white" /></div>
      <div class="form-group"><label>Zigbee SOS Button (event.* / sensor.*)</label><input type="text" id="ctEmbZigbee" placeholder="event.sos_button_action" /></div>
      <div class="form-group"><label>Свой телефон для звонка (tel:)</label><input type="text" id="ctEmbPhone" placeholder="Введите свой номер, например +49..." /></div>
      <div class="form-group"><label>Свой номер WhatsApp (только цифры/код страны)</label><input type="text" id="ctEmbWhatsapp" placeholder="Введите свой номер WhatsApp" /></div>
    `;
    const actionsRow = saveBtn.closest(".modal-actions");
    if (actionsRow) actionsRow.before(block);
    else modalContent.appendChild(block);

    const fillInputs = () => {
      const cfg = readCfg();
      document.getElementById("ctEmbEnabled").checked = cfg.enabled;
      document.getElementById("ctEmbActive").value = cfg.sosActive;
      document.getElementById("ctEmbScript").value = cfg.sosScript;
      document.getElementById("ctEmbStop").value = cfg.sosStop;
      document.getElementById("ctEmbLamp").value = cfg.sosLamp;
      document.getElementById("ctEmbZigbee").value = cfg.zigbeeSos;
      document.getElementById("ctEmbPhone").value = cfg.phone;
      document.getElementById("ctEmbWhatsapp").value = cfg.whatsapp;
    };

    const openBtn = document.getElementById("openSettingsBtn");
    if (openBtn) openBtn.addEventListener("click", () => setTimeout(fillInputs, 20));
    fillInputs();

    ["ctEmbPhone", "ctEmbWhatsapp", "ctEmbEnabled", "ctEmbActive", "ctEmbScript", "ctEmbStop", "ctEmbLamp", "ctEmbZigbee"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", persistFromInputs);
    });

    saveBtn.addEventListener("click", persistFromInputs, true);
  }

  function renderCaretorSection() {
    const app = document.querySelector(".app-container");
    const logCard = document.querySelector(".log-card");
    if (!app || !logCard) return;

    let section = document.getElementById("ktCaretorEmbedSection");
    if (!section) {
      section = document.createElement("section");
      section.id = "ktCaretorEmbedSection";
      section.className = "card kt-caretor-section";
      logCard.before(section);
    }

    const cfg = readCfg();
    section.classList.toggle("hidden", !cfg.enabled);
    if (!cfg.enabled) return;

    const prevLogs = Array.from(document.querySelectorAll("#ctEmbLog li")).map((li) => li.textContent);

    const telPhone = sanitizeTel(cfg.phone);
    const waDigits = sanitizeWaDigits(cfg.whatsapp);
    const waText = encodeURIComponent("ACHTUNG! Ich brauche dringend Unterstuetzung (CareTor-Signal).");

    const callHref = telPhone ? `tel:${telPhone}` : "#";
    const waHref = waDigits ? `https://wa.me/${waDigits}?text=${waText}` : "#";
    const callDisabledCls = telPhone ? "" : " disabled";
    const waDisabledCls = waDigits ? "" : " disabled";

    section.innerHTML = `
      <div class="card-header">
        <h2>CareTor</h2>
        <span class="badge-pill" id="ctEmbBadge">Bereit</span>
      </div>
      <div class="kt-caretor-grid">
        <div class="kt-caretor-sos-box" id="ctEmbSosBox">
          <button type="button" class="kt-ct-btn-main" id="ctEmbTrigger">Hilfe rufen</button>
          <button type="button" class="kt-ct-btn-reset" id="ctEmbReset">Alarm zuruecksetzen</button>
          <div class="kt-ct-links">
            <a class="call${callDisabledCls}" id="ctEmbCallLink" href="${callHref}" aria-disabled="${!telPhone}">Anrufen</a>
            <a class="${waDisabledCls}" id="ctEmbWaLink" href="${waHref}" target="_blank" rel="noopener noreferrer" aria-disabled="${!waDigits}">WhatsApp</a>
          </div>
        </div>
        <div>
          <div class="kt-ct-row"><span>Haustuer</span><strong id="ctEmbDoor">OK</strong></div>
          <div class="kt-ct-actions">
            <button type="button" id="ctEmbLightOn">Flurlicht AN</button>
            <button type="button" id="ctEmbLightOff">Flurlicht AUS</button>
            <button type="button" id="ctEmbNight">Gute Nacht</button>
            <button type="button" id="ctEmbOk">Mir geht es gut</button>
          </div>
        </div>
      </div>
      <ul class="kt-ct-log" id="ctEmbLog"></ul>
    `;

    const logEl = document.getElementById("ctEmbLog");
    prevLogs.reverse().forEach((txt) => {
      const li = document.createElement("li");
      li.textContent = txt;
      logEl.appendChild(li);
    });

    const log = (msg) => {
      const li = document.createElement("li");
      li.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
      logEl.prepend(li);
    };

    const setAlert = (active) => {
      const badge = document.getElementById("ctEmbBadge");
      const box = document.getElementById("ctEmbSosBox");
      badge.textContent = active ? "SOS" : "Bereit";
      badge.classList.toggle("warn", active);
      box.classList.toggle("active", active);
    };

    const resetAlarm = async () => {
      const c = readCfg();
      setAlert(false);
      log("Alarm zurueckgesetzt");
      try {
        if (c.sosScript) await callHA("script", "turn_off", c.sosScript);
        if (c.sosStop) await callHA("script", "turn_on", c.sosStop);
        await callHA("input_boolean", "turn_off", c.sosActive);
        if (c.sosLamp) await callHA(c.sosLamp.startsWith("switch.") ? "switch" : "light", "turn_off", c.sosLamp);
        log("HA Reset OK");
      } catch (e) { log(`HA Fehler: ${e.message}`); }
    };

    document.getElementById("ctEmbTrigger").addEventListener("click", async () => {
      const c = readCfg();
      setAlert(true);
      log("SOS ausgeloest");
      try {
        await callHA("input_boolean", "turn_on", c.sosActive);
        if (c.sosScript) await callHA("script", "turn_on", c.sosScript);
        log("HA SOS OK");
      } catch (e) { log(`HA Fehler: ${e.message}`); }
    });

    document.getElementById("ctEmbReset").addEventListener("click", resetAlarm);

    document.getElementById("ctEmbLightOn").addEventListener("click", () => {
      const c = readCfg();
      callHA(c.sosLamp.startsWith("switch.") ? "switch" : "light", "turn_on", c.sosLamp).catch(() => {});
      log(`Licht AN -> ${c.sosLamp}`);
    });
    document.getElementById("ctEmbLightOff").addEventListener("click", () => {
      const c = readCfg();
      callHA(c.sosLamp.startsWith("switch.") ? "switch" : "light", "turn_off", c.sosLamp).catch(() => {});
      log(`Licht AUS -> ${c.sosLamp}`);
    });
    document.getElementById("ctEmbNight").addEventListener("click", async () => {
      const c = readCfg();
      setAlert(false);
      if (c.nightScene) await callHA(c.nightScene.split(".")[0], "turn_on", c.nightScene).catch(() => {});
      log("Gute Nacht");
    });
    document.getElementById("ctEmbOk").addEventListener("click", resetAlarm);
  }

  window.addEventListener("DOMContentLoaded", () => {
    injectStyles();
    appendSettingsFields();
    renderCaretorSection();
  });
})();
