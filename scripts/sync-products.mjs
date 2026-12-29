import { retiredAffiliateSource } from "../src/retired-affiliate-merchants.js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { parseProductFeed } from "../src/feed.js";
import { parseVselektroVerifiedFeed } from "../src/vselektro-feed.js";
import { projectCalculatorOffers, projectDcdcGuideOffers, projectInverterCalculatorOffers, projectSolarCalculatorOffers } from "../src/calculator-offer-catalog.js";
import { stageCzShoreOffers } from "./stage-cz-shore-offers.mjs";
import { observeCzStationCandidates } from "./lib/observe-cz-station-candidates.mjs";
import { projectCzEcoFlowStation, ECOFLOW_CZ_PRODUCT_API, selectCzStationOffers } from "../src/cz-station-offers.js";
import { assertCzBuyerFeedContinuity } from "../src/cz-buyer-feed-continuity.js";
import { syncPowerQueenEu } from "./lib/sync-powerqueen-eu.mjs";
import { loadSolarImportGoogleFallback, solarImportNeedsFallback } from "./lib/sync-solarimport-google.mjs";

const feeds = [
  ["reslshop", process.env.RESLSHOP_FEED_URL, true],
  ["solarimport", process.env.SOLAR_IMPORT_FEED_URL, false],
  ["batterycz", process.env.BATTERY_CZ_FEED_URL, false],
  // Approved VSelektro: no public recommendation eligibility until a live
  // merchant feed provides price, availability and current product metadata.
  ["vselektro", process.env.VSELEKTRO_FEED_URL, false]
];

const missing = feeds.filter(([, url, required]) => required && !url).map(([merchant]) => merchant);
if (missing.length) {
  throw new Error(`Chybí URL feedu pro: ${missing.join(", ")}`);
}

let previousCatalog = { generatedAt: null, sources: {}, products: [] };
try {
  const loaded = JSON.parse(await readFile("data/products.json", "utf8"));
  if (Array.isArray(loaded.products)) previousCatalog = loaded;
} catch {
  // A missing first-run catalog is fine. A feed still has to succeed below.
}
const previousProducts = previousCatalog.products || [];

const products = [];
const sources = {svetkaravanu:retiredAffiliateSource("svetkaravanu")};

// Power Queen EU is an approved EU affiliate source already used by SK/PL/HU.
// Reuse the same fail-closed live sync for CZ instead of duplicating product
// metadata or creating a Czech-only parser. The helper preserves stale items
// as unavailable diagnostics if the live source fails.
const powerqueen = await syncPowerQueenEu(previousCatalog);
products.push(...powerqueen.products);
sources.powerqueen_eu = powerqueen.source;

for (const [merchant, url] of feeds) {
  if (!url) {
    const preserved = disablePreservedProducts(previousProducts, merchant);
    if (preserved.length > 0) products.push(...preserved);
    sources[merchant] = preserved.length > 0
      ? { status: "stale", error: "feed URL není nakonfigurována", preservedProducts: preserved.length, recommendationsDisabled: true }
      : { status: "disabled", error: "feed URL není nakonfigurována" };
    continue;
  }
  try {
    if (merchant === "vselektro") {
      const source = new URL(url);
      // Keyed export is a credential. Reject unexpected hosts, paths,
      // plaintext transport and redirects that could expose it.
      if (source.protocol !== "https:" || source.hostname !== "www.vselektro.eu"
        || source.pathname !== "/heureka/" || !source.searchParams.has("key")
        || !source.searchParams.get("key") || source.username || source.password || source.hash) {
        throw new Error("VSelektro feed URL nevyhovuje schválenému bezpečnostnímu formátu");
      }
    }
    let parsed = [];
    let primaryFailed = false;
    let primaryFailure = null;
    try {
      const response = await fetch(url, {
        redirect: merchant === "vselektro" ? "manual" : "follow",
        headers: {
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
          "accept": "application/xml,text/xml,application/rss+xml,text/plain;q=0.9,*/*;q=0.8",
          "accept-language": "cs-CZ,cs;q=0.9,en;q=0.7",
          "cache-control": "no-cache",
          "referer": new URL(url).origin + "/"
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const xml = await response.text();
      parsed = merchant === "vselektro"
        ? parseVselektroVerifiedFeed(xml).map((product) => ({
            ...product,
            // A successful live merchant fetch observes price/stock now; it does
            // NOT renew the independent 2026-10-13 technical specification review.
            offerObservedAt: new Date().toISOString()
          }))
        : parseProductFeed(xml, merchant);
      if (parsed.length === 0) throw new Error("feed neobsahuje použitelné produkty");
    } catch (error) {
      if (merchant !== "solarimport") throw error;
      // A genuinely unavailable primary export can also be recovered from the
      // credential-free merchant source; never log the keyed primary URL.
      primaryFailed = true;
      primaryFailure = /^HTTP [1-5][0-9]{2}$/.test(error?.message ?? "") ? error.message : "transport or invalid feed";
    }
    let feedSource = "primary";
    if (merchant === "solarimport" && (primaryFailed || solarImportNeedsFallback(parsed))) {
      // The primary feed can be syntactically valid yet omit entire reviewed
      // inverter/panel categories. Only a sufficiently complete independent
      // export from the same approved merchant can refresh those buyer paths.
      // A failed fallback is treated as a failed merchant sync, not success.
      console.warn("solarimport: hlavní export " + (primaryFailure ?? "neúplné ověřené kategorie") + "; kontrola schváleného veřejného exportu.");
      const fallback = await loadSolarImportGoogleFallback();
      parsed = fallback.products;
      feedSource = "public_google";
      console.log(`solarimport: primární export je neúplný nebo nedostupný; bezpečný veřejný export má ${fallback.reviewedInverters} měničů a ${fallback.reviewedPanels} panely.`);
    }
    products.push(...parsed);
    sources[merchant] = { status: "ok", parsedProducts: parsed.length, ...(merchant === "solarimport" ? { feedSource } : {}) };
    console.log(`${merchant}: načteno ${parsed.length} produktů.`);
  } catch (error) {
    // A feed URL may carry a bearer key. Never put that URL or a raw fetch
    // exception into tracked source diagnostics, CI logs or public JSON.
    const safeMessage = merchant === "vselektro"
      ? "VSelektro feed nedostupný nebo bez aktuálně ověřených kompatibilních produktů"
      : error.message;
    const preserved = disablePreservedProducts(previousProducts, merchant);
    if (preserved.length > 0) {
      products.push(...preserved);
      sources[merchant] = {
        status: "stale",
        error: safeMessage,
        preservedProducts: preserved.length,
        recommendationsDisabled: true
      };
      console.warn(`${merchant}: synchronizace selhala (${safeMessage}), ${preserved.length} posledních produktů zachováno jen jako diagnostická data a vyřazeno z doporučení.`);
    } else {
      sources[merchant] = { status: "error", error: safeMessage };
      console.error(`${merchant}: synchronizace selhala (${safeMessage}).`);
    }
  }
}

// Observe the exact two candidate rows before category filtering, using the
// existing merchant request only. No raw feed, links, IDs or prices in logs.
console.log("CZ_STATION_SOURCE_OBSERVATION " + JSON.stringify(observeCzStationCandidates(products, sources.svetkaravanu?.status)));
const relevant = products.filter((product) => product.category !== "other");
const catalogProducts = relevant.map((product) => ({
  ...product,
  description: product.description.slice(0, 500)
}));
if (products.length === 0) {
  throw new Error("Nepodařilo se načíst žádný produktový feed.");
}
const fullCatalog = { generatedAt: new Date().toISOString(), sources, products: catalogProducts };
// Stage only the independently observed merchant in runner temporary storage.
// This does not touch committed files or bypass the full catalog guard.
await stageCzShoreOffers({stagePath:process.env.MPS_CZ_SHORE_STAGE_PATH,source:sources.svetkaravanu,products:catalogProducts,previousGeneratedAt:previousCatalog.generatedAt,observedAt:fullCatalog.generatedAt});
// A successful-but-truncated feed is not evidence that reviewed stock vanished.
// Check BEFORE touching any committed artifact, so an unsafe refresh cannot
// replace a still-time-bounded buyer snapshot with empty recommendations.
assertCzBuyerFeedContinuity(previousCatalog, fullCatalog);
await mkdir("data", { recursive: true });
await writeFile(
  "data/products.json",
  `${JSON.stringify(fullCatalog)}\n`
);
// Reuse independently verified SKU selection; do not copy the entire
// 1.6 MB merchant catalog into a calculator result page on mobile.
const calculatorCatalog = projectCalculatorOffers(fullCatalog, Date.parse(fullCatalog.generatedAt));
const compactBytes = Buffer.byteLength(JSON.stringify(calculatorCatalog));
if (calculatorCatalog.products.length > 6 || compactBytes > 12_000) {
  throw new Error("CALCULATOR_OFFERS_PROJECTION_UNSAFE_SIZE");
}
await writeFile("data/calculator-offers-cz.json", `${JSON.stringify(calculatorCatalog)}\n`);
console.log(`Kalkulačky: ${calculatorCatalog.products.length} ověřených SKU, ${compactBytes} B namísto úplného katalogu.`);

// DC–DC editorial sections previously downloaded the full catalog. Generate
// a second bounded same-source projection only from exact approved SKUs.
// Its first publication is atomic with the normal scheduled catalog refresh.
const dcdcGuideCatalog = projectDcdcGuideOffers(fullCatalog, Date.parse(fullCatalog.generatedAt));
const dcdcBytes = Buffer.byteLength(JSON.stringify(dcdcGuideCatalog));
if (dcdcGuideCatalog.products.length > 4 || dcdcBytes > 6000) {
  throw new Error("DCDC_GUIDE_OFFERS_PROJECTION_UNSAFE_SIZE");
}
await writeFile("data/dcdc-guide-offers-cz.json", JSON.stringify(dcdcGuideCatalog) + String.fromCharCode(10));
console.log(`DC–DC průvodce: ${dcdcGuideCatalog.products.length} ověřených SKU, ${dcdcBytes} B.`);

const inverterCatalog = projectInverterCalculatorOffers(fullCatalog, Date.parse(fullCatalog.generatedAt));
const inverterBytes = Buffer.byteLength(JSON.stringify(inverterCatalog));
if (inverterCatalog.products.length > 13 || inverterBytes > 8500) {
  throw new Error("INVERTER_CALCULATOR_PROJECTION_UNSAFE_SIZE");
}
await writeFile("data/inverter-calculator-offers-cz.json", JSON.stringify(inverterCatalog) + "\n");
console.log(`Měniče: ${inverterCatalog.products.length} přesných 12/24V SKU, ${inverterBytes} B.`);

const solarCatalog = projectSolarCalculatorOffers(fullCatalog, Date.parse(fullCatalog.generatedAt));
const solarBytes = Buffer.byteLength(JSON.stringify(solarCatalog));
if (solarCatalog.products.length > 3 || solarBytes > 2700) {
  throw new Error("SOLAR_CALCULATOR_PROJECTION_UNSAFE_SIZE");
}
await writeFile("data/solar-calculator-offers-cz.json", JSON.stringify(solarCatalog) + "\n");
console.log(`Solární panely: ${solarCatalog.products.length} přesných 12V SKU, ${solarBytes} B.`);

// Only the approved EU standalone DELTA 3 Max variant, no bundle fallback.
let ecoflow=null;
try{
 const response=await fetch(ECOFLOW_CZ_PRODUCT_API,{redirect:"error",signal:AbortSignal.timeout(15000),headers:{"accept":"application/json","user-agent":"MyPowerSetup/1.0 (+https://mypowersetup.com/)"}});
 if(response.ok)ecoflow=await response.json();
}catch{}
const stationOffers=projectCzEcoFlowStation(ecoflow,new Date().toISOString());
if (stationOffers.products.length !== selectCzStationOffers(stationOffers, Date.parse(stationOffers.generatedAt)).length || Buffer.byteLength(JSON.stringify(stationOffers)) > 4000) throw new Error("CZ_STATION_PROJECTION_INVALID");
await writeFile("data/cz-station-offers.json", JSON.stringify(stationOffers) + "\n");
console.log("CZ_STATION_OFFERS_PROJECTED " + stationOffers.products.length);

console.log(`Uloženo ${catalogProducts.length} relevantních produktů z ${products.length} načtených položek.`);

function disablePreservedProducts(previousProducts, merchant) {
  return previousProducts.filter((product) => product.merchant === merchant)
    .map((product) => ({ ...product, available: false, staleSource: true }));
}
