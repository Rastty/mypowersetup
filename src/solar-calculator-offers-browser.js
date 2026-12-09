import { buildAttributedAffiliateParameters } from "./affiliate-analytics.js?v=20261115-placement-events1";
import { decorateAwinAffiliateUrl } from "./awin-attribution.js?v=20261115-placement-subids1";
import { loadSolarCalculatorOffers, loadSkSolarCalculatorOffers, loadPlSolarCalculatorOffers, loadHuSolarCalculatorOffers } from "./verified-offer-catalog-fetch.js?v=20261209-pl-slim1";
import { createVerifiedGuideImpressionTracker } from "./guide-offer-impressions.js?v=20261115-placement-events1";
import {
  isSolarOfferStillEligible, selectSolarCalculatorOffers, solarOfferExpiresAt,
} from "./solar-calculator-offers.js";
import {
  isSkSolarOfferStillEligible, selectSkSolarCalculatorOffers, skSolarExpiresAt,
} from "./sk-solar-calculator-offers.js";
import {
  isMarketSolarOfferStillEligible, selectMarketSolarCalculatorOffers, marketSolarExpiresAt,
} from "./pl-hu-solar-calculator-offers.js?v=20261115-plhu-solar1-pl-slim1";

// One result/analytics/expiry implementation; only feed, approved SKUs and
// customer-facing currency/copy differ between the four markets.
const MARKETS = Object.freeze({
  cs: Object.freeze({
    analyticsMarket: "cz", merchant: "solarimport", currency: "CZK", numberLocale: "cs-CZ",
    load: loadSolarCalculatorOffers, select: selectSolarCalculatorOffers,
    eligible: isSolarOfferStillEligible, expiresAt: solarOfferExpiresAt,
    loading: "Ověřujeme ceny a dostupnost konkrétních panelů…",
    empty: "Pro zadaný výkon a napětí nyní nemáme vhodné čerstvé nabídky. Ověřte rozměry střechy, zapojení panelů a parametry MPPT v průvodci nebo Builderu.",
    expired: "Platnost ověřených nabídek vypršela. Spusťte nový výpočet.",
    invalid: "Nabídka mezitím vypršela. Spusťte nový výpočet.",
    price: "za uvedený počet · cena podle posledního feedu",
    count: "nominálně · rámové panely",
    link: "Ověřit cenu, rozměry a dostupnost →",
  }),
  sk: Object.freeze({
    analyticsMarket: "sk", merchant: "padabo_sk", currency: "EUR", numberLocale: "sk-SK",
    load: loadSkSolarCalculatorOffers, select: selectSkSolarCalculatorOffers,
    eligible: isSkSolarOfferStillEligible, expiresAt: skSolarExpiresAt,
    loading: "Overujeme ceny a dostupnosť konkrétnych panelov…",
    empty: "Pre zadaný výkon a napätie teraz nemáme vhodné aktuálne ponuky. Overte rozmery strechy, zapojenie panelov a parametre MPPT v sprievodcovi.",
    expired: "Platnosť overených ponúk vypršala. Spustite nový výpočet.",
    invalid: "Ponuka už nie je aktuálna. Spustite nový výpočet.",
    price: "za uvedený počet · cena podľa posledného feedu",
    count: "menovitý výkon · rámové panely",
    link: "Overiť cenu, rozmery a dostupnosť →",
  }),
  pl: Object.freeze({
    analyticsMarket: "pl", merchant: "padabo_pl", currency: "PLN", numberLocale: "pl-PL",
    load: loadPlSolarCalculatorOffers,
    select: (payload, result, now) => selectMarketSolarCalculatorOffers("pl", payload, result, now),
    eligible: (payload, result, offer, now) => isMarketSolarOfferStillEligible("pl", payload, result, offer, now),
    expiresAt: marketSolarExpiresAt,
    loading: "Sprawdzamy aktualne ceny i dostępność konkretnych paneli…",
    empty: "Dla tej mocy lub napięcia nie mamy obecnie aktualnych, zweryfikowanych ofert. Sprawdź wymiary dachu i parametry regulatora MPPT w poradniku.",
    expired: "Dane o cenie i dostępności straciły ważność. Uruchom obliczenie ponownie.",
    invalid: "Oferta straciła ważność. Uruchom obliczenie ponownie.",
    price: "za podaną liczbę · cena z ostatniego feedu",
    count: "moc nominalna · panel w ramie",
    link: "Sprawdź cenę, wymiary i dostępność →",
  }),
  hu: Object.freeze({
    analyticsMarket: "hu", merchant: "padabo_hu", currency: "HUF", numberLocale: "hu-HU",
    load: loadHuSolarCalculatorOffers,
    select: (payload, result, now) => selectMarketSolarCalculatorOffers("hu", payload, result, now),
    eligible: (payload, result, offer, now) => isMarketSolarOfferStillEligible("hu", payload, result, offer, now),
    expiresAt: marketSolarExpiresAt,
    loading: "Ellenőrizzük a konkrét panel árát és elérhetőségét…",
    empty: "Ehhez a teljesítményhez vagy feszültséghez jelenleg nincs friss, ellenőrzött ajánlat. Ellenőrizd a tetőméretet és az MPPT szabályozó adatait.",
    expired: "Az ár- és készletadatok érvényessége lejárt. Indíts új számítást.",
    invalid: "Az ajánlat már nem aktuális. Indíts új számítást.",
    price: "a megadott darabszámra · legutóbbi termékadat alapján",
    count: "névleges teljesítmény · keretes panel",
    link: "Ár, méret és elérhetőség ellenőrzése →",
  }),
});

// Exact SKU photographs from approved full catalog snapshots 2026-11-29.
// Dimensions verified on the corresponding merchant product pages; no inference
// between sellers, variants or similar products. Display only, not a roof-fit gate.
const PANEL_CARD = Object.freeze({
  "solarimport:E8722": {photo:"https://cdn.myshoptet.com/usr/www.solar-import.cz/user/shop/orig/3437-2_victron-mono-130w-2025-09.jpg?68b6e629",mm:[1200,668,30]},
  "solarimport:E8934": {photo:"https://cdn.myshoptet.com/usr/www.solar-import.cz/user/shop/orig/3865-2_victron-mono-190w.jpg?6a38ee32",mm:[1485,668,30]},
  "padabo_sk:104344": {photo:"https://data.svetkaravanu.cz/data/tmp/102/2/180312_102.jpg?1741342404_1",mm:[1727,416,60]},
  "padabo_sk:109069": {photo:"https://data.svetkaravanu.cz/data/tmp/102/1/196671_102.jpg?1785940567_1",mm:[1485,668,30]},
  "padabo_pl:104344": {photo:"https://data.svetkaravanu.cz/data/tmp/102/2/180312_102.jpg?1741342404_1",mm:[1727,416,60]},
  "padabo_pl:109069": {photo:"https://data.svetkaravanu.cz/data/tmp/102/1/196671_102.jpg?1785940567_1",mm:[1485,668,30]},
  "padabo_hu:109069": {photo:"https://data.svetkaravanu.cz/data/tmp/102/1/196671_102.jpg?1785940567_1",mm:[1485,668,30]},
});
const CARD_COPY = Object.freeze({
  cs:{row:"Vedle sebe · bez mezer",grid:"Rozložení 2 × 2 · bez mezer",merchant:"Solar-import.cz",lowest:"Nejnižší cena ze zobrazených",unit:"Cena za panel",perWp:"Cena za Wp",dimensions:"Rozměry jednoho panelu",area:"Plocha samotných panelů",extra:"Nad cílový výkon",note:"Bez montážních mezer, držáků a stínů; ověřte rozložení, Voc/Isc a dostupnost všech kusů u prodejce. Affiliate odkaz."},
  sk:{row:"Vedľa seba · bez medzier",grid:"Rozloženie 2 × 2 · bez medzier",merchant:"Padabo.sk",lowest:"Najnižšia cena zo zobrazených",unit:"Cena za panel",perWp:"Cena za Wp",dimensions:"Rozmery jedného panela",area:"Plocha samotných panelov",extra:"Nad cieľový výkon",note:"Bez montážnych medzier, držiakov a tieňov; overte rozloženie, Voc/Isc a dostupnosť všetkých kusov u predajcu. Affiliate odkaz."},
  pl:{row:"Obok siebie · bez odstępów",grid:"Układ 2 × 2 · bez odstępów",merchant:"Padabo.pl",lowest:"Najniższa cena spośród pokazanych",unit:"Cena za panel",perWp:"Cena za Wp",dimensions:"Wymiary jednego panelu",area:"Powierzchnia samych paneli",extra:"Ponad moc docelową",note:"Bez odstępów montażowych, uchwytów i zacienienia; sprawdź układ, Voc/Isc i dostępność wszystkich sztuk u sprzedawcy. Link afiliacyjny."},
  hu:{row:"Egymás mellett · hézag nélkül",grid:"2 × 2 elrendezés · hézag nélkül",merchant:"Padabo.hu",lowest:"A megjelenítettek közül a legalacsonyabb ár",unit:"Panelenkénti ár",perWp:"Ár Wp-onként",dimensions:"Egy panel méretei",area:"A panelek saját területe",extra:"A célérték feletti teljesítmény",note:"Szerelési hézagok, tartók és árnyékok nélkül; ellenőrizd az elrendezést, a Voc/Isc értékeket és az összes darab elérhetőségét. Partnerlink."},
});

// Regular, same-orientation rectangles only; no mounting gaps, obstacles,
// allowable load, mixed rotation, wiring, electrical or installation claim.
export function solarArrayFootprints(mm, quantity) {
  if (!Array.isArray(mm) || mm.length < 2 || !mm.slice(0,2).every(v=>Number.isSafeInteger(v)&&v>0&&v<=10000)
    || !Number.isSafeInteger(quantity) || quantity<2 || quantity>4) return [];
  const [length,width]=mm;
  const layouts=[{kind:"row",lengthMm:length,widthMm:width*quantity}];
  if(quantity===4)layouts.push({kind:"grid",lengthMm:2*length,widthMm:2*width});
  return layouts;
}

const add = (parent, tag, content, className) => {
  const element = parent.ownerDocument.createElement(tag);
  if (className) element.className = className;
  element.textContent = content;
  parent.append(element);
  return element;
};

export function mountSolarCalculatorBuyers(root, {
  fetchImpl = globalThis.fetch, now = Date.now, windowRoot = globalThis.window,
} = {}) {
  const section = root?.querySelector?.("[data-solar-buyers]");
  const market = MARKETS[root?.dataset?.calculatorLocale];
  if (!section || root.dataset.calculatorIntent !== "solar-sizing"
    || !market || typeof fetchImpl !== "function") return null;
  const list = section.querySelector("[data-solar-offer-list]");
  const fallback = section.querySelector("[data-solar-offer-fallback]");
  if (!list || !fallback) return null;
  const doc = section.ownerDocument;
  const impressions = createVerifiedGuideImpressionTracker({
    documentRoot: doc, sections: [section],
    getAnalytics: () => windowRoot?.MyPowerSetupAnalytics,
    Observer: windowRoot?.IntersectionObserver, now,
    allowedSources: ["solar-calculator-match"], allowedMerchants: [market.merchant],
  });
  let generation = 0;
  let active = null;
  let timer = null;

  function clear() {
    if (timer !== null) windowRoot?.clearTimeout?.(timer);
    timer = null;
    list.replaceChildren();
    list.hidden = true;
    section.dataset.liveOffers = "0";
    impressions?.scan();
  }
  function invalidate() {
    generation++;
    active = null;
    clear();
    fallback.hidden = false;
    section.hidden = true;
  }
  function noOffers(message) {
    clear();
    fallback.textContent = message;
    fallback.hidden = false;
    section.hidden = false;
  }

  function show(payload, result, token) {
    if (token !== generation || !active) return;
    const current = now();
    const offers = market.select(payload, result, current);
    clear();
    if (!offers.length) {
      noOffers(market.empty);
      return;
    }
    const expiry = market.expiresAt(payload);
    if (!Number.isFinite(expiry) || expiry <= current) {
      noOffers(market.expired);
      return;
    }
    const copy = CARD_COPY[root.dataset.calculatorLocale];
    const lowest = Math.min(...offers.map(o => o.recommendedQuantity * o.priceCzk));
    const currency = new Intl.NumberFormat(market.numberLocale, {style:"currency",currency:market.currency,maximumFractionDigits:["EUR","PLN"].includes(market.currency)?2:0});
    const perWp = new Intl.NumberFormat(market.numberLocale, {style:"currency",currency:market.currency,minimumFractionDigits:2,maximumFractionDigits:2});
    const number = new Intl.NumberFormat(market.numberLocale,{maximumFractionDigits:2});
    for (const offer of offers) {
      const item = doc.createElement("li");
      item.className = "solar-product-card";
      const metadata = Object.hasOwn(PANEL_CARD,offer.id) ? PANEL_CARD[offer.id] : null;
      const watts = offer.recommendedQuantity * offer.specs.powerW;
      const total = offer.recommendedQuantity * offer.priceCzk;
      add(item, "strong", offer.name, "solar-product-title");
      if(metadata){
        const img=doc.createElement("img");
        img.className="solar-product-photo";img.width=112;img.height=112;img.loading="lazy";img.decoding="async";img.referrerPolicy="no-referrer";img.alt=offer.name;
        img.addEventListener("error",()=>img.remove(),{once:true});
        item.append(img);img.src=metadata.photo;
      }
      add(item, "span", `${offer.recommendedQuantity} × ${offer.specs.powerW} Wp = ${watts} Wp ${market.count}`, "calculator-mppt-offer-facts solar-product-power");
      add(item, "span", currency.format(total) + ` · ${market.price}`, "calculator-mppt-offer-facts solar-product-price");
      add(item,"small",copy.merchant,"solar-product-merchant");
      if(offers.length>1&&total===lowest)add(item,"small",copy.lowest,"solar-product-lowest");
      const facts=doc.createElement("dl");facts.className="solar-product-facts";
      const metric=(label,value)=>{const entry=doc.createElement("div");add(entry,"dt",label);add(entry,"dd",value);facts.append(entry);};
      metric(copy.unit,currency.format(offer.priceCzk));
      metric(copy.perWp,perWp.format(offer.priceCzk/offer.specs.powerW)+"/Wp");
      metric(copy.extra,"+"+number.format(watts-result.solarWatts)+" Wp");
      if(metadata){
        metric(copy.dimensions,metadata.mm.join(" × ")+" mm");
        metric(copy.area,number.format(metadata.mm[0]*metadata.mm[1]*offer.recommendedQuantity/1e6)+" m²");
        for(const layout of solarArrayFootprints(metadata.mm,offer.recommendedQuantity))
          metric(copy[layout.kind],layout.lengthMm+" × "+layout.widthMm+" mm");
      }
      item.append(facts);
      add(item,"small",copy.note,"solar-product-note");
      const link = add(item, "a", market.link, "calculator-mppt-offer-link");
      link.href = decorateAwinAffiliateUrl(offer.affiliateUrl, {
        market: market.analyticsMarket, category: "solar_panel", source: "product-card", placement: "solar_calculator",
      });
      link.rel = "sponsored noopener noreferrer";
      link.target = "_blank";
      link.dataset.affiliateClick = "";
      link.dataset.source = "solar-calculator-match";
      link.dataset.category = "solar_panel";
      link.dataset.merchant = market.merchant;
      link.dataset.productId = offer.id;
      link.dataset.offerExpiresAt = String(expiry);
      const onClick = event => {
        if (event.type === "auxclick" ? event.button !== 1
          : event.button !== 0 && event.button !== undefined) return;
        if (token !== generation || !active || section.hidden
          || !market.eligible(payload, active, offer, now())) {
          event.preventDefault();
          event.stopPropagation();
          noOffers(market.invalid);
          return;
        }
        windowRoot?.MyPowerSetupAnalytics?.track?.("affiliate_click", buildAttributedAffiliateParameters(link));
      };
      link.addEventListener("click", onClick);
      link.addEventListener("auxclick", onClick);
      list.append(item);
    }
    list.hidden = false;
    fallback.hidden = true;
    section.hidden = false;
    section.dataset.liveOffers = String(list.childElementCount);
    impressions?.scan();
    if (windowRoot?.setTimeout) {
      timer = windowRoot.setTimeout(() => {
        if (token === generation) noOffers(market.expired);
      }, Math.max(1, expiry - now() + 1));
    }
  }

  async function update(result) {
    invalidate();
    if (!result || !Number.isSafeInteger(result.solarWatts)) return;
    active = Object.freeze({ solarWatts: result.solarWatts, systemVoltage: result.systemVoltage });
    const token = generation;
    section.hidden = false;
    fallback.textContent = market.loading;
    fallback.hidden = false;
    section.dataset.buyerFetchState = "loading";
    const payload = await market.load(fetchImpl);
    if (token !== generation || !active) return;
    show(payload, active, token);
  }

  doc.addEventListener?.("visibilitychange", () => {
    if (!doc.hidden && active) void update(active);
  });
  windowRoot?.addEventListener?.("focus", () => {
    if (active) void update(active);
  });
  return Object.freeze({ update, invalidate });
}
