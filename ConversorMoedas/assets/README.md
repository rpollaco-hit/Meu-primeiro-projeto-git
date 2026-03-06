# 🌍 Currency Converter – Production Architecture

![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-yellow)
![API](https://img.shields.io/badge/API-OpenExchangeRates-green)
![API](https://img.shields.io/badge/API-BCB%20PTAX-green)
![Performance](https://img.shields.io/badge/performance-optimized-brightgreen)
![Offline](https://img.shields.io/badge/offline-cache-blue)
![License](https://img.shields.io/badge/license-MIT-blue)

A modern **Currency Converter** built with **HTML, CSS and Vanilla JavaScript**, designed with **performance, reliability, and production-level architecture**.

This project demonstrates how to build a **real-world financial application** using external APIs, caching strategies, internationalization, and optimized client-side architecture.

---

## 🎬 Demo

![Demo](assets/currency_converter_demo.gif)

---

## ⭐ Why this project matters

Many currency converters depend on multiple APIs and large datasets, which can cause slow loading, unnecessary network calls, and fragile user experience.

This project focuses on **engineering best practices**:

- Performance-first client-side architecture (Vanilla JS)
- Robust fallback logic (**API → Cache → Offline**)
- Localization and clean UI formatting
- Clear documentation (architecture + flows)

---

## 🧠 System Architecture

![System Architecture](assets/system_architecture_diagram.png)

High-level components:

- **UI Layer**: `index.html` + `style.css`
- **Application Logic**: `scripts.js`
- **Rates**: OpenExchangeRates (global) + BCB PTAX (BRL pairs)
- **Caching**: `localStorage` (TTL + stale-cache fallback)
- **Flags**: FlagCDN + local mapping (`assets/currency-to-country.json`)
- **Localization**: `Intl.DisplayNames` + browser language

---

## 🔁 Currency Conversion Flow

![Currency Conversion Flow](assets/currency_conversion_flow.png)

Key rules:

- If **same currency**, return the input value.
- If **BRL is involved**, prefer **BCB PTAX (Sell/Venda)**.
- Otherwise, use **OpenExchangeRates** (base USD) and convert using USD as intermediary.

---

## 💾 Offline Cache Strategy

![Offline Cache Strategy](assets/offline_cache_strategy.png)

Cache policy:

- OpenExchangeRates: **1 hour TTL**
- PTAX: **24 hours TTL**

Fallback sequence:

1. Use **fresh cache** (fastest)
2. If cache is stale, attempt **API**
3. If API fails, use **stale cache**
4. If no cache exists, show an offline/no-cache message

---

## ⚡ Performance Strategy

| Strategy | Purpose |
|---|---|
| Local currency→country mapping | Instant flag rendering |
| Local JSON assets | Avoid slow third-party data APIs |
| Caching exchange rates | Reduce API calls + improve perceived speed |
| Smart fallback | Offline usability + resilience |
| Debounced input | Avoid excessive conversions |

---

## 📦 APIs used

### OpenExchangeRates
Global currency rates (base **USD**).

Example:
```
https://openexchangerates.org/api/latest.json?app_id=YOUR_APP_ID
```

Website: https://openexchangerates.org/

### Central Bank of Brazil – PTAX (Olinda/BCB)
Official BRL exchange rate used when BRL is involved (**PTAX Venda**).

Website: https://olinda.bcb.gov.br/

---

## 🏳 Currency flags

Flags are rendered using **FlagCDN**:

Example:
```
https://flagcdn.com/w80/us.png
```

Currency → country mapping lives in:
```
assets/currency-to-country.json
```

---

## 🌐 Internationalization

Currency names are translated automatically using:
- `Intl.DisplayNames`

Displayed according to the user's browser language.

---

## 📂 Project structure

```
currency-converter/
├── README.md
├── index.html
├── style.css
├── scripts.js
└── assets/
    ├── currency-to-country.json
    ├── flag-placeholder.svg
    ├── currency_converter_demo.gif
    ├── currency_converter_architecture.png
    ├── currency_converter_full_process.png
    ├── system_architecture_diagram.png
    ├── currency_conversion_flow.png
    └── offline_cache_strategy.png
```

---

## ⚙️ Setup (local)

### 1) Add your OpenExchangeRates APP_ID
In `scripts.js`, set:
```js
const OER_APP_ID = "YOUR_APP_ID";
```

### 2) Run
Use **VSCode Live Server** (recommended) or any local HTTP server.

Example:
```
http://localhost:5500
```

---

## ✅ Next steps (recommended upgrades)

### A) Publish online (GitHub Pages)
1. Push project to GitHub
2. Go to **Settings → Pages**
3. Select **Deploy from a branch → main → /(root)**
4. Save, and GitHub will provide your public URL

### B) Make it a PWA (installable app)
Add:
- `manifest.webmanifest`
- `service-worker.js`
- icons: `assets/icon-192.png`, `assets/icon-512.png`

Benefits:
- installable on mobile/desktop
- offline-first experience
- faster repeat visits

### C) Improve portfolio impact
- Add screenshots (desktop + mobile)
- Add “Engineering Decisions” section (trade-offs, cache policy, why PTAX Venda)
- Add a changelog + releases (v1.0.0, v1.1.0)
- Add GitHub Actions (lint/format) – optional

---

## 👨‍💻 Author / Branding

**Anderson Marcondes Santana**

- GitHub: https://github.com/rpollaco-hit  
- LinkedIn: https://www.linkedin.com/in/andersonmarcondessantana/

If you like this project, consider giving it a **star ⭐**.

---

## 📜 License

MIT License
