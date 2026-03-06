
# 🌍 Currency Converter – Production Architecture

![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-yellow)
![API](https://img.shields.io/badge/API-OpenExchangeRates-green)
![API](https://img.shields.io/badge/API-BCB%20PTAX-green)
![Performance](https://img.shields.io/badge/performance-optimized-brightgreen)
![Offline](https://img.shields.io/badge/offline-cache-blue)
![License](https://img.shields.io/badge/license-MIT-blue)

A modern **Currency Converter** built with **HTML, CSS, and Vanilla JavaScript**, designed with performance, reliability, and production-level architecture principles.

This project demonstrates how to build a **real-world financial application** using external APIs, caching strategies, internationalization, and optimized client-side architecture.

---

# 🎬 Demo

![Demo](assets/currency_converter_demo.gif)

---

# 🧠 Architecture

![Architecture](assets/currency_converter_architecture.png)

High-level system flow:

User  
↓  
HTML Interface  
↓  
scripts.js  
↓  
• OpenExchangeRates API  
• Brazil Central Bank PTAX API  
• Local Cache (localStorage)  
• Currency Flag Rendering (FlagCDN)  
• Intl API (Localization)

---

# ⭐ Why This Project Matters

Many online currency converters depend heavily on multiple APIs, which often results in slow loading times and unnecessary network requests.

This project demonstrates **engineering best practices**, including:

- API request optimization
- Client-side caching strategies
- Internationalization support
- Offline fallback mechanisms
- Performance-first design

The goal was to build a **lightweight financial tool with production-quality architecture using only Vanilla JavaScript.**

---

# 🚀 Features

✔ Real-time currency conversion  
✔ Automatic currency detection based on browser locale  
✔ Offline conversion using cached exchange rates  
✔ Instant currency flag rendering  
✔ Currency names displayed in the user's language  
✔ BRL conversions using official **PTAX selling rate**  
✔ Smart fallback system (**API → Cache → Offline**)  

---

# ⚡ Performance Strategy

| Strategy | Purpose |
|--------|--------|
Local currency-country mapping | Instant flag rendering |
Local JSON mapping | Remove slow API requests |
Caching exchange rates | Reduce API calls |
Smart fallback system | Ensure offline usability |
Debounced input | Prevent excessive calculations |

---

# 📦 APIs Used

## OpenExchangeRates
Provides global currency exchange rates.

https://openexchangerates.org/

Example request:

https://openexchangerates.org/api/latest.json?app_id=YOUR_APP_ID

Base currency: **USD**

---

## Central Bank of Brazil – PTAX

Official exchange rate used when BRL is involved.

https://olinda.bcb.gov.br/

Used when:

BRL → other currency  
other currency → BRL  

Rate used:

PTAX Venda (Selling Rate)

---

# 🏳 Currency Flags

Flags are rendered using **FlagCDN**

https://flagcdn.com/

Example:

https://flagcdn.com/w80/us.png

Currency → Country mapping is stored locally:

assets/currency-to-country.json

This allows **instant flag loading without external API calls.**

---

# 🌐 Internationalization

Currency names are automatically translated using:

Intl.DisplayNames

Example:

| Currency | English | Portuguese |
|--------|--------|--------|
USD | US Dollar | Dólar americano |
EUR | Euro | Euro |
JPY | Japanese Yen | Iene japonês |

Displayed according to the **user's browser language.**

---

# 💾 Offline Support

Exchange rates are cached using:

localStorage

Cache duration:

| Data | Duration |
|-----|------|
OpenExchangeRates | 1 hour |
PTAX | 24 hours |

Fallback logic:

API → Cache → Offline Mode

If the internet connection fails:

Offline: using cached data

---

# 🔎 Automatic Currency Detection

The application attempts to detect the user's currency using:

1. Intl.Locale().maximize()
2. navigator.language
3. Timezone heuristic

Examples:

pt-BR → BRL  
en-US → USD  
en-GB → GBP  
fr-FR → EUR  

---

# 📂 Project Structure

currency-converter

│  
├── README.md  
├── index.html  
├── style.css  
├── scripts.js  

└── assets  
  ├── currency-to-country.json  
  ├── flag-placeholder.svg  
  ├── currency_converter_architecture.png  
  └── currency_converter_demo.gif  

---

# ⚙️ Setup

## 1️⃣ Clone the repository

git clone https://github.com/YOUR-USERNAME/currency-converter

---

## 2️⃣ Create an OpenExchangeRates account

https://openexchangerates.org/signup

Copy your **APP_ID**.

---

## 3️⃣ Add the API key

Open **scripts.js** and update:

const OER_APP_ID = "YOUR_APP_ID";

---

## 4️⃣ Run the project

Open using **VSCode Live Server** or any local server.

Example:

http://localhost:5500

---

# 🧩 Technologies

• HTML5  
• CSS3  
• Vanilla JavaScript  
• OpenExchangeRates API  
• Brazil Central Bank PTAX API  
• FlagCDN  
• Intl API  
• LocalStorage  

---

# 📈 Future Improvements

Possible future improvements:

• Historical exchange rate charts  
• Cryptocurrency conversion  
• Progressive Web App (PWA)  
• Dark mode  
• Service Worker caching  
• Exchange rate alerts  

---

# 👨‍💻 Author

**Anderson Marcondes Santana**

Business Analyst | Technology Consultant | Global Mobility Professional

---

# 📜 License

MIT License

---

⭐ If you like this project, consider giving it a **star**.
