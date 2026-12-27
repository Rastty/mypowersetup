import { buildAttributedAffiliateParameters } from "./affiliate-analytics.js?v=20261115-placement-events1";
import { decorateAwinAffiliateUrl } from "./awin-attribution.js?v=20261115-placement-subids1";
import { loadCalculatorOffers } from "./calculator-offer-catalog.js?v=20261109-lightweight-cz1";
import { createVerifiedGuideImpressionTracker } from "./guide-offer-impressions.js?v=20261115-placement-events1";
import {
  isMpptOfferStillEligible, mpptOfferExpiresAt, selectMpptCalculatorOffers,
} from "./mppt-calculator-offers.js";

import { loadMarketMpptOffers,selectMarketMpptOffers,isMarketMpptStillEligible,marketMpptExpiresAt } from "./market-mppt-calculator-offers.js?v=20261227-hu-mppt1";
const LOCAL=Object.freeze({
  hu:{merchant:"padabo_hu",currency:"HUF",numberLocale:"hu-HU",loading:"Elérhető MPPT készülékek ellenőrzése…",empty:"A megadott paraméterekhez nincs friss, ellenőrzött ajánlat. Folytasd a rendszertervezővel.",expired:"Az ajánlat érvényessége lejárt. Indíts új számítást.",nominal:" A · névleges PV-teljesítmény ",at:" Wp ",pv:" V mellett · max. Voc ",isc:" V / Isc ",price:" · a legutóbbi termékadat ára",link:"Ár ellenőrzése és vásárlás →"},
  "sk": {
    "merchant": "padabo_sk",
    "currency": "EUR",
    "numberLocale": "sk-SK",
    "loading": "Overujeme dostupné modely MPPT…",
    "empty": "Pre tieto parametre teraz nemáme čerstvý overený model. Pokračujte do Buildera.",
    "expired": "Platnosť ponúk vypršala. Spustite nový výpočet.",
    "nominal": " A · menovitý FV výkon ",
    "at": " Wp pri ",
    "pv": " V · max. Voc ",
    "isc": " V / Isc ",
    "price": " · cena z posledného feedu",
    "link": "Overiť cenu a parametre →"
  },
  "pl": {
    "merchant": "padabo_pl",
    "currency": "PLN",
    "numberLocale": "pl-PL",
    "loading": "Sprawdzamy dostępne modele MPPT…",
    "empty": "Dla tych parametrów nie mamy aktualnego zweryfikowanego modelu. Przejdź do Buildera.",
    "expired": "Dane ofert straciły ważność. Uruchom obliczenie ponownie.",
    "nominal": " A · znamionowa moc PV ",
    "at": " Wp przy ",
    "pv": " V · maks. Voc ",
    "isc": " V / Isc ",
    "price": " · cena z ostatniego feedu",
    "link": "Sprawdź cenę i parametry →"
  }
});
// Exact SKU photos from the approved full catalog snapshots of 2026-11-29.
// Bluetooth distinction: VictronConnect compatible products documentation.
const PHOTOS=Object.freeze({
  "padabo_hu:101985":"https://data.svetkaravanu.cz/data/tmp/102/0/167410_102.jpg?1723111301_1",
  "vselektro:victron-smartsolar-100-20":"https://vselektro.eu/solarni-regulator-victron-energy-mppt-smartsolar-100v-20a-145158--0-wm0.jpg",
  "vselektro:victron-smartsolar-100-30":"https://vselektro.eu/solarni-regulator-victron-energy-mppt-smartsolar-30a-868777--0-wm0.jpg",
  "vselektro:victron-smartsolar-100-50":"https://vselektro.eu/solarni-regulator-victron-energy-mppt-smartsolar-100v-50a-173640--0-wm0.jpg",
  "padabo_sk:24828":"https://data.svetkaravanu.cz/data/tmp/102/3/145093_102.jpg?1704378888_1",
  "padabo_pl:24828":"https://data.svetkaravanu.cz/data/tmp/102/3/145093_102.jpg?1704378888_1",
  "padabo_sk:101984":"https://data.svetkaravanu.cz/data/tmp/102/4/167404_102.jpg?1723110413_1",
  "padabo_pl:101984":"https://data.svetkaravanu.cz/data/tmp/102/4/167404_102.jpg?1723110413_1",
  "padabo_sk:101985":"https://data.svetkaravanu.cz/data/tmp/102/0/167410_102.jpg?1723111301_1",
  "padabo_pl:101985":"https://data.svetkaravanu.cz/data/tmp/102/0/167410_102.jpg?1723111301_1"
});
const CARD=Object.freeze({
 hu:{merchant:"Padabo.hu",lowest:"A megjelenített ajánlatok legalacsonyabb ára",output:"Töltőáram",headroom:"A számított áram felett",pv:"PV-teljesítmény a kiválasztott feszültségen",voc:"Max. PV Voc",isc:"Max. PV Isc",smart:"Beépített Bluetooth",blue:"A Bluetooth külön VE.Direct adaptert igényel",note:"Ellenőrizd a hidegben várható Voc értéket, Isc-t, a panelek kapcsolását, az akkumulátor töltési korlátját és profilját. A Wp és áram alapján történő választás nem igazolja a teljes rendszer kompatibilitását. Partnerlink."},
 cs:{merchant:"VSelektro.eu",lowest:"Nejnižší cena ze zobrazených",output:"Nabíjecí proud",headroom:"Nad vypočtený proud",pv:"FV výkon při zvoleném napětí",voc:"Max. PV Voc",isc:"Max. PV Isc",smart:"Integrovaný Bluetooth",blue:"Bluetooth vyžaduje samostatný VE.Direct adaptér",note:"Ověřte Voc v mrazu, Isc, zapojení panelů, nabíjecí limit a profil baterie. Výběr podle proudu a Wp není ověření instalace. Affiliate odkaz."},
 sk:{merchant:"Padabo.sk",lowest:"Najnižšia cena zo zobrazených",output:"Nabíjací prúd",headroom:"Nad vypočítaný prúd",pv:"FV výkon pri zvolenom napätí",voc:"Max. PV Voc",isc:"Max. PV Isc",smart:"Integrovaný Bluetooth",blue:"Bluetooth vyžaduje samostatný VE.Direct adaptér",note:"Overte Voc v mraze, Isc, zapojenie panelov, nabíjací limit a profil batérie. Výber podľa prúdu a Wp nie je overenie inštalácie. Affiliate odkaz."},
 pl:{merchant:"Padabo.pl",lowest:"Najniższa cena spośród pokazanych",output:"Prąd ładowania",headroom:"Ponad obliczony prąd",pv:"Moc PV przy wybranym napięciu",voc:"Maks. PV Voc",isc:"Maks. PV Isc",smart:"Wbudowany Bluetooth",blue:"Bluetooth wymaga osobnego adaptera VE.Direct",note:"Sprawdź Voc na mrozie, Isc, połączenie paneli, limit ładowania i profil akumulatora. Dobór według prądu i Wp nie potwierdza instalacji. Link afiliacyjny."}
});
function addText(parent, tag, content, className) {
  const element = parent.ownerDocument.createElement(tag);
  if (className) element.className = className;
  element.textContent = content;
  parent.append(element);
  return element;
}

// Mounted on the Czech, Slovak and Polish MPPT landings. Reuses the approved, exact-SKU,
// live-feed gate without promising total electrical compatibility from Wp/A
// alone. It never inserts a purchase link for an unverified or expired offer.
export function mountMpptCalculatorBuyers(root, {
  fetchImpl = globalThis.fetch,
  now = Date.now,
  windowRoot = globalThis.window,
} = {}) {
  const section = root?.querySelector?.("[data-mppt-buyers]");
  const locale=root?.dataset?.calculatorLocale;
  const market=Object.hasOwn(LOCAL,locale)?LOCAL[locale]:null;
  if (!section || root.dataset.calculatorIntent !== "mppt-sizing" ||
      (locale !== "cs" && !market) || typeof fetchImpl !== "function") return null;
  const list = section.querySelector("[data-mppt-offer-list]");
  const fallback = section.querySelector("[data-mppt-offer-fallback]");
  if (!list || !fallback) return null;
  const documentRoot = section.ownerDocument;
  const impressionTracker = createVerifiedGuideImpressionTracker({
    documentRoot,
    sections: [section],
    getAnalytics: () => windowRoot?.MyPowerSetupAnalytics,
    Observer: windowRoot?.IntersectionObserver,
    now,
    allowedSources: ["mppt-calculator-match"],
    allowedMerchants: [market?.merchant || "vselektro"],
  });
  let generation = 0;
  let activeResult = null;
  let expiryTimer = null;

  function cancelExpiry() {
    if (expiryTimer !== null) windowRoot?.clearTimeout?.(expiryTimer);
    expiryTimer = null;
  }

  function clearOffers() {
    cancelExpiry();
    list.replaceChildren();
    list.hidden = true;
    section.dataset.liveOffers = "0";
    impressionTracker?.scan();
  }

  function invalidate() {
    generation++;
    activeResult = null;
    clearOffers();
    fallback.hidden = false;
    section.hidden = true;
  }

  function noOffers(message) {
    clearOffers();
    fallback.textContent = message;
    fallback.hidden = false;
    section.hidden = false;
  }

  function render(payload, calculation, token) {
    if (token !== generation || !activeResult) return;
    section.dataset.buyerFetchState = "selecting";
    const current = now();
    const offers = market ? selectMarketMpptOffers(locale,payload,calculation,current) : selectMpptCalculatorOffers(payload, calculation, current);
    clearOffers();
    if (!offers.length) {
      section.dataset.buyerFetchState = "empty";
      noOffers(market?.empty || "Pro zadané parametry nyní nemáme čerstvou ověřenou nabídku. Porovnejte proud, Wp, Voc a Isc v průvodci nebo navrhněte celou sestavu v Builderu.");
      return;
    }

    const copy=CARD[locale];
    const validOffers=offers.filter(o=>{const exp=market?marketMpptExpiresAt(payload):mpptOfferExpiresAt(payload,o);return Number.isFinite(exp)&&exp>current;});
    const lowest=Math.min(...validOffers.map(o=>o.priceCzk));
    let earliestExpiry = Infinity;
    for (const offer of validOffers) {
      const expiresAt = market ? marketMpptExpiresAt(payload) : mpptOfferExpiresAt(payload, offer);
      if (!Number.isFinite(expiresAt) || expiresAt <= current) continue;
      earliestExpiry = Math.min(earliestExpiry, expiresAt);
      const item = documentRoot.createElement("li");
      item.className="mppt-product-card";
      addText(item, "strong", offer.name,"mppt-product-title");
      const photo=Object.hasOwn(PHOTOS,offer.id)?PHOTOS[offer.id]:null;
      if(photo){const img=documentRoot.createElement("img");img.className="mppt-product-photo";img.width=112;img.height=112;img.alt=offer.name;img.loading="lazy";img.decoding="async";img.referrerPolicy="no-referrer";img.addEventListener("error",()=>img.remove(),{once:true});item.append(img);img.src=photo;}
      addText(item, "span",
        market ? offer.specs.currentA+market.nominal+offer.specs.maxPvWattsBySystemVoltage[calculation.systemVoltage]+market.at+calculation.systemVoltage+market.pv+offer.specs.maxPvVocV+market.isc+offer.specs.maxPvIscA+" A" : offer.specs.currentA + " A · FV limit " +
          offer.specs.maxPvWattsBySystemVoltage[calculation.systemVoltage] + " Wp při " +
          calculation.systemVoltage + " V",
        "calculator-mppt-offer-facts mppt-product-summary");
      addText(item, "span", new Intl.NumberFormat(market?.numberLocale || "cs-CZ", {
        style: "currency", currency: market?.currency || "CZK", maximumFractionDigits: market ? 2 : 0,
      }).format(offer.priceCzk) + (market?.price || " · cena dle poslední ověřené nabídky"),
      "calculator-mppt-offer-facts mppt-product-price");
      addText(item,"small",copy.merchant,"mppt-product-merchant");
      if(validOffers.length>1&&offer.priceCzk===lowest)addText(item,"small",copy.lowest,"mppt-product-lowest");
      const facts=documentRoot.createElement("dl");facts.className="mppt-product-facts";
      const metric=(label,value)=>{const entry=documentRoot.createElement("div");addText(entry,"dt",label);addText(entry,"dd",value);facts.append(entry);};
      metric(copy.output,offer.specs.currentA+" A");
      metric(copy.headroom,"+"+(offer.specs.currentA-calculation.controllerAmps)+" A");
      metric(copy.pv,offer.specs.maxPvWattsBySystemVoltage[calculation.systemVoltage]+" Wp / "+calculation.systemVoltage+" V");
      metric(copy.voc,offer.specs.maxPvVocV+" V");
      metric(copy.isc,offer.specs.maxPvIscA+" A");
      item.append(facts);
      if(photo)addText(item,"small",offer.id.endsWith(":101984")?copy.blue:copy.smart,"mppt-product-connectivity");
      addText(item,"small",copy.note,"mppt-product-note");

      const link = addText(item, "a", market?.link || "Ověřit aktuální cenu a parametry →", "calculator-mppt-offer-link");
      link.href = decorateAwinAffiliateUrl(offer.affiliateUrl, {
        market: market ? locale : "cz", category: "controller", source: "product-card", placement: "mppt_calculator",
      });
      link.target = "_blank";
      link.rel = "sponsored noopener noreferrer";
      link.dataset.affiliateClick = "";
      link.dataset.productId = offer.id;
      link.dataset.merchant = market?.merchant || "vselektro";
      link.dataset.category = "controller";
      link.dataset.source = "mppt-calculator-match";
      link.dataset.offerExpiresAt = String(expiresAt);
      const click = (event) => {
        if (event.type === "auxclick" ? event.button !== 1
          : event.button !== 0 && event.button !== undefined) return;
        // The result must still match the actual unmodified form, with current
        // source evidence. A stale click can never count as an affiliate event.
        if (token !== generation || section.hidden ||
            !(market ? isMarketMpptStillEligible(locale,payload,activeResult,offer,now()) : isMpptOfferStillEligible(payload, activeResult, offer, now()))) {
          event.preventDefault();
          event.stopPropagation();
          noOffers(market?.expired || "Nabídka mezitím vypršela. Spusťte nový výpočet a zkontrolujte čerstvé produkty.");
          return;
        }
        windowRoot?.MyPowerSetupAnalytics?.track?.("affiliate_click", buildAttributedAffiliateParameters(link));
      };
      link.addEventListener("click", click);
      link.addEventListener("auxclick", click);
      list.append(item);
    }
    if (!list.childElementCount) {
      noOffers(market?.empty || "Aktuálně nemáme dostatečně čerstvou nabídku. Pokračujte do průvodce nebo Builderu.");
      return;
    }
    list.hidden = false;
    fallback.hidden = true;
    section.dataset.liveOffers = String(list.childElementCount);
    section.hidden = false;
    section.dataset.buyerFetchState = "shown";
    impressionTracker?.scan();
    if (Number.isFinite(earliestExpiry) && windowRoot?.setTimeout) {
      expiryTimer = windowRoot.setTimeout(() => {
        if (token === generation) noOffers(market?.expired || "Platnost ověřených cen vypršela. Znovu spusťte výpočet pro aktuální nabídky.");
      }, Math.max(1, earliestExpiry - now() + 1));
    }
  }

  async function update(calculation) {
    invalidate();
    if (!calculation || calculation.panelWatts === undefined) return;
    activeResult = Object.freeze({
      panelWatts: calculation.panelWatts,
      controllerAmps: calculation.controllerAmps,
      systemVoltage: calculation.systemVoltage,
      batteryType: calculation.batteryType,
    });
    const token = generation;
    section.dataset.buyerFetchState = "loading";
    section.dataset.buyerGeneration = String(token);
    section.hidden = false;
    fallback.textContent = market?.loading || "Ověřujeme čerstvé nabídky přesných modelů MPPT…";
    fallback.hidden = false;
    let payload = null;
    try {
      payload = market ? await loadMarketMpptOffers(locale,fetchImpl) : await loadCalculatorOffers(fetchImpl);
      section.dataset.buyerFetchState = payload ? "parsed" : "missing";
    } catch {
      section.dataset.buyerFetchState = "failed";
      // Fail closed: no live feed, no offer, price, or outbound link.
    }
    if (token !== generation || !activeResult) return;
    render(payload, activeResult, token);
  }

  documentRoot.addEventListener?.("visibilitychange", () => {
    if (!documentRoot.hidden && activeResult) void update(activeResult);
  });
  windowRoot?.addEventListener?.("focus", () => {
    if (activeResult) void update(activeResult);
  });
  return Object.freeze({ update, invalidate });
}
