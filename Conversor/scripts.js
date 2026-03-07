const OER_APP_ID = "5c2081e32d134ef2a379ef109aad3514";

const MAP_CURRENCY_TO_CCA2_URL = "./assets/currency-to-country.json";
const FLAG_PLACEHOLDER = "./assets/flag-placeholder.svg";
const FLAG_SIZE = "w80";

const OER_TTL = 60 * 60 * 1000;
const PTAX_TTL = 24 * 60 * 60 * 1000;

const selectFrom = document.querySelector(".currency-select-from");
const selectTo = document.querySelector(".currency-select-to");
const inputAmount = document.querySelector(".input-amount");
const swapButton = document.querySelector(".swap-button");
const rateInfo = document.querySelector(".rate-info");
const copyResultButton = document.getElementById("copyResultButton");
const copyFeedback = document.getElementById("copyFeedback");
const tooltip = document.getElementById("tooltip");

const fromCode = document.getElementById("fromCode");
const fromName = document.getElementById("fromName");
const fromValue = document.getElementById("fromValue");
const fromFlag = document.getElementById("fromFlag");

const toCode = document.getElementById("toCode");
const toName = document.getElementById("toName");
const toValue = document.getElementById("toValue");
const toFlag = document.getElementById("toFlag");

const LANG = (navigator.language || "en").toLowerCase();
const UI_LANG = LANG.startsWith("pt") ? "pt" : "en";

const I18N = {
  pt: {
    convert_from: "Converter de",
    convert_to: "Converter para",
    amount: "Valor",
    amount_hint: "Digite o valor para converter. Exemplo: 100,50",
    swap: "⇄ Inverter",
    copy: "Copiar",
    copied: "Valor copiado.",
    copy_error: "Não foi possível copiar.",
    offline_using_cache: "Sem internet: usando cache salvo.",
    offline_no_cache: "Sem internet e sem cache. Conecte para atualizar as cotações.",
    source_oer: (mode, date) => `Fonte: OpenExchangeRates (${mode}) • ${date}`,
    source_ptax: (mode, date) => `Fonte: BCB PTAX Venda (${mode}) • ${date}`,
    same_currency: "Mesma moeda selecionada.",
    tooltip_from: "Selecione a moeda de origem, ou seja, a moeda que você tem agora.",
    tooltip_to: "Selecione a moeda de destino, ou seja, a moeda para a qual deseja converter.",
    tooltip_amount: "Informe o valor numérico que será convertido. Aceita vírgula ou ponto decimal.",
    tooltip_swap: "Troca rapidamente as moedas de origem e destino sem precisar selecionar novamente.",
    tooltip_rate: "Aqui aparece a fonte da cotação e se os dados vieram da API, cache ou modo offline.",
    start_message: "Preencha o valor e escolha as moedas para ver a conversão.",
    init_error: "Erro ao iniciar. Verifique APP_ID, internet e se a pasta assets está completa."
  },
  en: {
    convert_from: "Convert from",
    convert_to: "Convert to",
    amount: "Amount",
    amount_hint: "Type the amount to convert. Example: 100.50",
    swap: "⇄ Swap",
    copy: "Copy",
    copied: "Value copied.",
    copy_error: "Could not copy the value.",
    offline_using_cache: "Offline: using saved cache.",
    offline_no_cache: "Offline and no cache available. Connect to update rates.",
    source_oer: (mode, date) => `Source: OpenExchangeRates (${mode}) • ${date}`,
    source_ptax: (mode, date) => `Source: BCB PTAX Sell (${mode}) • ${date}`,
    same_currency: "Same currency selected.",
    tooltip_from: "Choose the source currency, meaning the currency you currently have.",
    tooltip_to: "Choose the target currency, meaning the currency you want to convert to.",
    tooltip_amount: "Enter the numeric amount to convert. Comma or dot decimal formats are accepted.",
    tooltip_swap: "Quickly swap source and target currencies without selecting them again.",
    tooltip_rate: "This area shows the exchange-rate source and whether the data came from API, cache, or offline mode.",
    start_message: "Enter an amount and choose the currencies to see the conversion.",
    init_error: "Initialization error. Check APP_ID, internet access, and whether the assets folder is complete."
  }
};

function t(key, ...args) {
  const dict = I18N[UI_LANG] || I18N.en;
  const value = dict[key];
  return typeof value === "function" ? value(...args) : (value ?? key);
}

function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    element.textContent = t(key);
  });

  inputAmount.placeholder = UI_LANG === "pt" ? "Ex.: 100,00" : "E.g.: 100.00";
  rateInfo.textContent = t("start_message");
}

const cacheGet = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const cacheSet = (key, value) => localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: value }));
const cacheFresh = (key, ttlMs) => {
  const item = cacheGet(key);
  return item && (Date.now() - item.t) < ttlMs ? item.v : null;
};

async function fetchWithCache(key, ttlMs, fetcher) {
  const fresh = cacheFresh(key, ttlMs);
  if (fresh) return { data: fresh, mode: "cache" };

  const stale = cacheGet(key)?.v;

  try {
    const data = await fetcher();
    cacheSet(key, data);
    return { data, mode: "api" };
  } catch (error) {
    if (stale) return { data: stale, mode: "stale-cache" };
    throw error;
  }
}

function formatNumber(value) {
  return new Intl.NumberFormat(navigator.language || "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

function parseAmount(value) {
  const source = value.toString().trim().replace(/\s/g, "");
  const lastComma = source.lastIndexOf(",");
  const lastDot = source.lastIndexOf(".");

  if (!source) return Number.NaN;

  if (lastComma > -1 && lastDot > -1) {
    if (lastDot > lastComma) return Number(source.replace(/,/g, ""));
    return Number(source.replace(/\./g, "").replace(",", "."));
  }

  if (lastComma > -1) return Number(source.replace(/\./g, "").replace(",", "."));
  return Number(source.replace(/,/g, ""));
}

const currencyNames = new Intl.DisplayNames([navigator.language || "en"], { type: "currency" });

let CURRENCY_TO_CCA2 = {};

function flagUrlFromCurrency(code) {
  const cca2 = CURRENCY_TO_CCA2[code];
  if (!cca2 || cca2.length !== 2) return FLAG_PLACEHOLDER;
  return `https://flagcdn.com/${FLAG_SIZE}/${cca2.toLowerCase()}.png`;
}

function setFlag(imgEl, code) {
  imgEl.loading = "lazy";
  imgEl.decoding = "async";
  imgEl.referrerPolicy = "no-referrer";
  imgEl.src = flagUrlFromCurrency(code);
  imgEl.alt = `${code} flag`;
}

function updateFlags() {
  setFlag(fromFlag, selectFrom.value);
  setFlag(toFlag, selectTo.value);
}

const REGION_TO_CURRENCY = {
  BR: "BRL",
  US: "USD",
  GB: "GBP",
  IE: "EUR",
  PT: "EUR",
  ES: "EUR",
  FR: "EUR",
  DE: "EUR",
  IT: "EUR",
  NL: "EUR",
  BE: "EUR",
  AT: "EUR",
  AU: "AUD",
  CA: "CAD",
  NZ: "NZD",
  CH: "CHF",
  NO: "NOK",
  SE: "SEK",
  DK: "DKK",
  JP: "JPY",
  CN: "CNY",
  IN: "INR",
  MX: "MXN"
};

function getRegionFromIntlLocale() {
  try {
    if (typeof Intl.Locale === "function") {
      const locale = new Intl.Locale(navigator.language);
      const max = locale.maximize ? locale.maximize() : locale;
      if (max && max.region) return String(max.region).toUpperCase();
    }
  } catch {}
  return "";
}

function getRegionFromLanguage() {
  const parts = (navigator.language || "").split("-");
  return parts.length >= 2 ? parts[1].toUpperCase() : "";
}

function getRegionFromTimeZoneHeuristic() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  if (tz.includes("Sao_Paulo")) return "BR";
  if (tz.includes("London")) return "GB";
  if (tz.includes("Dublin")) return "IE";
  if (tz.includes("New_York") || tz.includes("Los_Angeles")) return "US";
  if (tz.includes("Tokyo")) return "JP";
  if (tz.includes("Sydney")) return "AU";
  return "";
}

function guessLocalCurrency() {
  const region = getRegionFromIntlLocale() || getRegionFromLanguage() || getRegionFromTimeZoneHeuristic();
  return REGION_TO_CURRENCY[region] || "USD";
}

async function getOERLatestUSD() {
  if (!OER_APP_ID || OER_APP_ID.includes("COLE_SEU_APP_ID")) {
    throw new Error("Missing OpenExchangeRates APP_ID");
  }

  return fetchWithCache("oer_latest_usd", OER_TTL, async () => {
    const url = `https://openexchangerates.org/api/latest.json?app_id=${encodeURIComponent(OER_APP_ID)}`;
    const response = await fetch(url);
    const json = await response.json();

    if (!response.ok || json?.error || !json?.rates) {
      throw new Error(json?.description || "OER request failed");
    }

    return json;
  });
}

function convertViaUSDRates(amount, from, to, rates) {
  const usdToFrom = from === "USD" ? 1 : Number(rates[from]);
  const usdToTo = to === "USD" ? 1 : Number(rates[to]);

  if (!Number.isFinite(usdToFrom) || !Number.isFinite(usdToTo)) {
    throw new Error(`Currency not supported: ${from} -> ${to}`);
  }

  const amountInUSD = amount / usdToFrom;
  return amountInUSD * usdToTo;
}

async function getPTAXVenda(moedaISO) {
  const key = `ptax_venda_${moedaISO}`;

  return fetchWithCache(key, PTAX_TTL, async () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");

    const dataInicial = `01-${mm}-${yyyy}`;
    const dataFinal = `${mm}-${dd}-${yyyy}`;

    const url =
      `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/` +
      `CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinal)?` +
      `@moeda='${moedaISO}'&@dataInicial='${dataInicial}'&@dataFinal='${dataFinal}'&$top=1&$orderby=dataHoraCotacao%20desc&$format=json`;

    const response = await fetch(url);
    const json = await response.json();

    if (!response.ok || !json?.value?.length) {
      throw new Error(`PTAX request failed for ${moedaISO}`);
    }

    return {
      cotacaoVenda: Number(json.value[0].cotacaoVenda),
      dataHoraCotacao: json.value[0].dataHoraCotacao
    };
  });
}

function buildCurrencyListSorted(ratesObj) {
  const preferredTop = ["BRL", "GBP", "EUR", "USD"];
  const allCodes = Object.keys(ratesObj);
  const set = new Set(allCodes);
  const top = preferredTop.filter((code) => set.has(code));
  const rest = allCodes.filter((code) => !preferredTop.includes(code));

  rest.sort((a, b) => {
    const na = currencyNames.of(a) || a;
    const nb = currencyNames.of(b) || b;
    return na.localeCompare(nb, navigator.language || "en", { sensitivity: "base" });
  });

  return [...top, ...rest];
}

function populateSelects(codes) {
  selectFrom.innerHTML = "";
  selectTo.innerHTML = "";

  for (const code of codes) {
    const name = currencyNames.of(code) || code;
    const text = `${name} — ${code}`;

    const opt1 = document.createElement("option");
    opt1.value = code;
    opt1.textContent = text;
    selectFrom.appendChild(opt1);

    const opt2 = opt1.cloneNode(true);
    selectTo.appendChild(opt2);
  }
}

function updateTexts() {
  const from = selectFrom.value;
  const to = selectTo.value;

  fromCode.textContent = from;
  fromName.textContent = currencyNames.of(from) || from;

  toCode.textContent = to;
  toName.textContent = currencyNames.of(to) || to;
}

function updateUI() {
  updateTexts();
  updateFlags();
}

async function convertSmart(amount, from, to) {
  if (from === to) {
    return { converted: amount, meta: { source: "identity", mode: "", date: "" } };
  }

  const oerResp = await getOERLatestUSD();
  const oer = oerResp.data;
  const oerMode = oerResp.mode;
  const oerDate = new Date(oer.timestamp * 1000).toISOString();

  if (from === "BRL" || to === "BRL") {
    try {
      if (to === "BRL") {
        const ptResp = await getPTAXVenda(from);
        const ptax = ptResp.data;
        return {
          converted: amount * ptax.cotacaoVenda,
          meta: { source: "ptax", mode: ptResp.mode, date: ptax.dataHoraCotacao }
        };
      }

      if (from === "BRL") {
        const ptResp = await getPTAXVenda(to);
        const ptax = ptResp.data;
        return {
          converted: amount / ptax.cotacaoVenda,
          meta: { source: "ptax", mode: ptResp.mode, date: ptax.dataHoraCotacao }
        };
      }
    } catch {
      const converted = convertViaUSDRates(amount, from, to, oer.rates);
      return {
        converted,
        meta: { source: "oer", mode: `fallback-${oerMode}`, date: oerDate }
      };
    }
  }

  const converted = convertViaUSDRates(amount, from, to, oer.rates);
  return {
    converted,
    meta: { source: "oer", mode: oerMode, date: oerDate }
  };
}

let debounceTimer = null;
let copyFeedbackTimer = null;

function scheduleConvert() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    convert();
  }, 250);
}

function setCopyFeedback(message) {
  clearTimeout(copyFeedbackTimer);
  copyFeedback.textContent = message;
  copyFeedbackTimer = setTimeout(() => {
    copyFeedback.textContent = "";
  }, 2000);
}

async function copyConvertedValue() {
  const value = toValue.textContent?.trim();
  if (!value || value === "—") return;

  try {
    await navigator.clipboard.writeText(value);
    setCopyFeedback(t("copied"));
  } catch {
    setCopyFeedback(t("copy_error"));
  }
}

function formatMetaInfo(meta) {
  if (meta.source === "identity") return t("same_currency");
  if (meta.source === "ptax") return t("source_ptax", meta.mode, meta.date || "");
  return t("source_oer", meta.mode, meta.date || "");
}

async function convert() {
  const amount = parseAmount(inputAmount.value);

  if (!Number.isFinite(amount) || amount <= 0) {
    fromValue.textContent = "—";
    toValue.textContent = "—";
    rateInfo.textContent = t("start_message");
    return;
  }

  const from = selectFrom.value;
  const to = selectTo.value;

  try {
    const { converted, meta } = await convertSmart(amount, from, to);
    fromValue.textContent = formatNumber(amount);
    toValue.textContent = formatNumber(converted);
    rateInfo.textContent = formatMetaInfo(meta);

    if (meta.mode === "stale-cache") {
      rateInfo.textContent += ` — ${t("offline_using_cache")}`;
    }
  } catch (error) {
    console.error("CONVERT ERROR:", error);
    fromValue.textContent = formatNumber(amount);
    toValue.textContent = "—";
    rateInfo.textContent = t("offline_no_cache");
  }
}

function swapCurrencies() {
  const from = selectFrom.value;
  const to = selectTo.value;
  selectFrom.value = to;
  selectTo.value = from;
  updateUI();
  convert();
}

function showTooltip(target) {
  const key = target.dataset.tooltipKey;
  if (!key) return;

  tooltip.textContent = t(key);
  tooltip.setAttribute("aria-hidden", "false");
  tooltip.classList.add("is-visible");

  const rect = target.getBoundingClientRect();
  const top = Math.max(12, rect.top + window.scrollY - 54);
  const left = Math.min(window.innerWidth - 280, Math.max(12, rect.left + window.scrollX + rect.width / 2 - 120));

  tooltip.style.top = `${top}px`;
  tooltip.style.left = `${left}px`;
}

function hideTooltip() {
  tooltip.classList.remove("is-visible");
  tooltip.setAttribute("aria-hidden", "true");
}

function bindTooltips() {
  document.querySelectorAll("[data-tooltip-key]").forEach((element) => {
    element.addEventListener("mouseenter", () => showTooltip(element));
    element.addEventListener("mouseleave", hideTooltip);
    element.addEventListener("focus", () => showTooltip(element));
    element.addEventListener("blur", hideTooltip);
  });
}

async function init() {
  applyI18n();
  bindTooltips();

  const mapRes = await fetch(MAP_CURRENCY_TO_CCA2_URL);
  if (!mapRes.ok) throw new Error("Could not load assets/currency-to-country.json");
  CURRENCY_TO_CCA2 = await mapRes.json();

  const oerResp = await getOERLatestUSD();
  const oer = oerResp.data;
  const codes = buildCurrencyListSorted(oer.rates);
  populateSelects(codes);

  const local = guessLocalCurrency();
  selectFrom.value = codes.includes(local) ? local : (codes.includes("BRL") ? "BRL" : "USD");
  selectTo.value = codes.includes("USD") ? "USD" : codes[0];

  inputAmount.value = "100";

  updateUI();
  convert();

  selectFrom.addEventListener("change", () => {
    updateUI();
    scheduleConvert();
  });

  selectTo.addEventListener("change", () => {
    updateUI();
    scheduleConvert();
  });

  inputAmount.addEventListener("input", scheduleConvert);
  swapButton.addEventListener("click", swapCurrencies);
  copyResultButton.addEventListener("click", copyConvertedValue);
}

document.addEventListener("DOMContentLoaded", () => {
  init().catch((error) => {
    console.error("INIT ERROR:", error);
    alert(t("init_error"));
  });
});
