# KlimaTor# KlimaTor.chebur.shop
# KlimaTor OS — Turnkey Smart Home & Climate Control Showcase

**KlimaTor** by **Tech.chebur Pro** is a modern, unified web and tablet control interface for smart homes, apartments, and commercial properties. 

This repository hosts the **public interactive showcase** (Demo Edition) designed for prospective clients, partners, and installers.

---

## ✨ Key Features

* **Unified Control Interface:** Manage lighting, heating thermostats, motorized blinds/shutters, smart door locks, and energy consumption from a single responsive dashboard.
* **Three Tailored Editions:**
  * **Apartment Comfort (`panel-apartment.html`):** No-renovation setup focused on adaptive smart lighting, Wi-Fi/Zigbee sockets, and voice control.
  * **House & Climate (`panel-house.html`):** Multi-zone radiator heating automation, water leak protection sensors, and smart lighting scenes.
  * **Full Smart Home (`panel.html`):** Complete turnkey automation including motorized blinds, PIN-secured perimeter access, and live energy cost forecasting.
* **Multi-Language Support:** Instant UI switching between **German (DE)**, **English (EN)**, and **Russian (RU)**.
* **One-Tap Scenarios:** Pre-configured *Home*, *Away*, and *Night* automation routines with real-time event logging.
* **Safe Public Demo Mode:** Runs completely client-side in showcase simulation mode — zero private hardware IDs, tokens, or live gateway endpoints are exposed in this repository.

---

## 📂 Repository Structure

```text
├── index.html             # Commercial landing page & interactive package advisor
├── panel.html             # Full Smart Home control panel (Demo Showcase)
├── panel-apartment.html   # Apartment Comfort control panel (Demo Showcase)
├── panel-house.html       # House & Climate control panel (Demo Showcase)
├── manifest.json          # PWA & mobile app manifest
├── css/
│   └── style.css          # Dark-mode neon-cyberpunk UI theme & responsive layout
└── js/
    ├── app.js             # Core dashboard logic & UI state management
    ├── config.js          # Client-side configuration defaults
    ├── driver.js          # Hardware abstraction & demo simulation driver
    └── i18n.js            # DE / EN / RU localization dictionary
