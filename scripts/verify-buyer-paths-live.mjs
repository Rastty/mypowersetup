#!/usr/bin/env node
// Read-only public serving proof for CZ/SK/PL/HU buyer paths.
// A successful Pages deployment is not proof the CDN serves the updated
// HTML and versioned JS. This audit does not submit forms or click offers.
import { readFile } from "node:fs/promises";
import { acceptCalculatorOffersSnapshot, acceptDcdcGuideSnapshot, acceptInverterCalculatorSnapshot, acceptSolarCalculatorSnapshot, acceptSkSolarCalculatorSnapshot, acceptMarketSolarCalculatorSnapshot } from "../src/verified-offer-catalog-fetch.js";
import { selectGuideOffers } from "../src/guide-verified-offers.js";
import { selectPlS400Comparison, selectPlS400Panel, plS400SeparatePrice, acceptPlS400OffersSnapshot, PL_S400_COMPACT_CATALOG_PATH } from "../src/pl-s400-guide-offers.js";
import { selectInverterCalculatorOffers } from "../src/inverter-calculator-offers.js";
import { selectSolarCalculatorOffers } from "../src/solar-calculator-offers.js";
import { selectSkSolarCalculatorOffers } from "../src/sk-solar-calculator-offers.js";
import { selectMarketSolarCalculatorOffers } from "../src/pl-hu-solar-calculator-offers.js";

import { acceptMarketBatterySnapshot,reviewedMarketBatteryOffers } from "../src/market-battery-calculator-offers.js";

import { selectCzStationOffers } from "../src/cz-station-offers.js";

const PRODUCTION_ORIGIN = "https://mypowersetup.com";
export const PAGES = Object.freeze([
  Object.freeze({ path: "/pruvodce/spotreba-kompresorove-lednice/", kind: "fridge_guide" }),
  Object.freeze({ path: "/pruvodce/agm-vs-lifepo4/", kind: "battery_guide" }),
  Object.freeze({ path: "/pruvodce/victron-mppt-100-20-vs-100-30-vs-100-50/", kind: "mppt_guide" }),
  Object.freeze({ path: "/kalkulacky/vydrz-baterie/", kind: "battery_runtime" }),
  Object.freeze({ path: "/kalkulacky/kapacita-baterie/", kind: "battery_capacity" }),
  Object.freeze({ path: "/sk/kalkulacky/kapacita-baterie/", kind: "sk_battery_capacity" }),
  Object.freeze({ path: "/pl/kalkulatory/pojemnosc-akumulatora/", kind: "pl_battery_capacity" }),
  Object.freeze({ path: "/hu/kalkulatorok/akkumulator-kapacitas/", kind: "hu_battery_capacity" }),
  Object.freeze({ path: "/kalkulacky/mppt-regulator/", kind: "mppt_calculator" }),
  Object.freeze({ path: "/kalkulacky/vykon-menice/", kind: "inverter_calculator" }),
  Object.freeze({ path: "/kalkulacky/solarni-panely/", kind: "solar_calculator" }),
  Object.freeze({ path: "/sk/kalkulacky/solarne-panely/", kind: "sk_solar_calculator" }),
  Object.freeze({ path: "/pl/kalkulatory/panele-solarne/", kind: "pl_solar_calculator" }),
  Object.freeze({ path: "/pl/poradnik/oxe-s400-czy-zestaw-sp100w-kamper/", kind: "pl_s400_guide" }),
  Object.freeze({ path: "/pruvodce/power-station-nebo-pevna-instalace-karavan/", kind: "cz_station_guide" }),
  Object.freeze({ path: "/hu/kalkulatorok/napelem-teljesitmeny/", kind: "hu_solar_calculator" }),
  Object.freeze({ path: "/kalkulacky/dc-dc-nabijecka/", kind: "dcdc_calculator" }),
  Object.freeze({ path: "/pruvodce/kapacita-baterie-do-karavanu/", kind: "battery_offers_guide" }),
  Object.freeze({ path: "/pruvodce/lifepo4-100ah-nebo-200ah-karavan/", kind: "battery_offers_comparison" }),
  Object.freeze({ path: "/pruvodce/jak-vybrat-mppt-regulator/", kind: "mppt_offers_guide" }),
  Object.freeze({ path: "/pruvodce/jak-vybrat-dc-dc-nabijecku/", kind: "dcdc_offers_guide" }),
  Object.freeze({ path: "/pruvodce/dc-dc-nabijecka-18a-vs-30a-vs-50a-karavan/", kind: "dcdc_offers_comparison" }),
]);
export const ASSETS = Object.freeze([
  "src/calculator-landing-browser.js",
  "src/phase2-calculator-browser.js",
  "src/calculator-handoff.js",
  "src/calculator-copy.js",
  "src/community-attribution.js",
  "src/analytics.js",
  "src/community-navigation.js",
  "src/battery-calculator-offers-browser.js",
  "src/battery-calculator-offers.js",
  "src/market-battery-calculator-offers.js",
  "src/caravan-bms-manufacturer-proof.js",
  "src/mppt-calculator-offers-browser.js",
  "src/mppt-calculator-offers.js",
  "src/inverter-calculator-offers-browser.js",
  "src/inverter-calculator-offers.js",
  "src/solar-calculator-offers-browser.js",
  "src/dcdc-calculator-offers-browser.js",
  "src/affiliate-analytics.js",
  "src/awin-attribution.js",
  "src/solar-calculator-offers.js",
  "src/sk-solar-calculator-offers.js",
  "src/pl-hu-solar-calculator-offers.js",
  "src/guide-offer-impressions.js",
  "src/pl-s400-guide-offers.js",
  "src/cz-station-guide-offers.js",
  "src/cz-station-offers.js",
  "src/guide-verified-offers.js",
  "src/calculator-offer-catalog.js",
  "src/verified-offer-catalog-fetch.js",
]);
const TRANSIENT_HTTP = new Set([429, 502, 503, 504]);
const VERSIONED_BROWSER = /<script\b[^>]*\bsrc=["'](\/src\/calculator-landing-browser\.js\?v=[^"']+)["'][^>]*>/i;
const VERSIONED_PHASE2_BROWSER = /<script\b[^>]*\bsrc=["'](\/src\/phase2-calculator-browser\.js\?v=[^"']+)["'][^>]*>/i;
const GUIDE_WH = Object.freeze([270, 560]);
const EDITORIAL_BUYER_CATEGORIES = Object.freeze({
  "/pruvodce/kapacita-baterie-do-karavanu/": "battery",
  "/pruvodce/lifepo4-100ah-nebo-200ah-karavan/": "battery",
  "/pruvodce/jak-vybrat-mppt-regulator/": "controller",
  "/pruvodce/victron-mppt-100-20-vs-100-30-vs-100-50/": "controller",
  "/pruvodce/jak-vybrat-dc-dc-nabijecku/": "dc_charger",
  "/pruvodce/dc-dc-nabijecka-18a-vs-30a-vs-50a-karavan/": "dc_charger",
});
const EDITORIAL_VERSIONED_SCRIPT = /<script\b[^>]*\bsrc=["'](\/src\/guide-verified-offers\.js\?v=[^"']+)["'][^>]*>/gi;

function fail(code) { throw new Error(code); }
function normalText(text) { return String(text).replace(/\r\n/g, "\n").trimEnd(); }
export function checkPublicHtml(html, local, { path, kind }) {
  if (typeof html !== "string" || !html.includes("<html")) fail("PUBLIC_HTML_INVALID:" + path);
  if (!/<main\b/i.test(html)) fail("PUBLIC_MAIN_MISSING:" + path);
  if (/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html))
    fail("PUBLIC_NOINDEX:" + path);
  const canonicalHref = markup => markup.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)/i)?.[1] || null;
  const canonical = PRODUCTION_ORIGIN + path;
  // Alternate hreflang or article links cannot substitute for canonical.
  if (canonicalHref(html) !== canonical || canonicalHref(local) !== canonical)
    fail("PUBLIC_CANONICAL_MISMATCH:" + path);
  const category = EDITORIAL_BUYER_CATEGORIES[path];
  if (category) {
    const expectedScripts = [...local.matchAll(EDITORIAL_VERSIONED_SCRIPT)].map(match => match[1]);
    const actualScripts = [...html.matchAll(EDITORIAL_VERSIONED_SCRIPT)].map(match => match[1]);
    if (expectedScripts.length !== 1 || actualScripts.length !== 1 ||
        actualScripts[0] !== expectedScripts[0])
      fail("PUBLIC_EDITORIAL_SCRIPT_VERSION_DRIFT:" + path);
    const actualCategories = [...html.matchAll(/data-guide-category=["']([^"']+)["']/g)].map(match => match[1]);
    if (actualCategories.length !== 1 || actualCategories[0] !== category)
      fail("PUBLIC_EDITORIAL_CATEGORY_DRIFT:" + path);
  }
  if (kind === "cz_station_guide") {
    const scripts = source => [...source.matchAll(/<script[^>]* src=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]).filter(value=>value.startsWith("/src/cz-station-guide-offers.js?v="));
    const expected=scripts(local),observed=scripts(html);
    if(expected.length!==1 || observed.length!==1 || observed[0]!==expected[0]
      || !html.includes("data-cz-station-offers") || !html.includes("data-station-fallback")
      || !html.includes("DELTA 3 1500") || !html.includes("DELTA 3 Max")
      || !html.includes("Odkazy jsou affiliate")) fail("PUBLIC_CZ_STATION_GUIDE_DRIFT:"+path);
    return observed[0];
  }
  if (kind === "pl_s400_guide") {
    const paths = source => [...source.matchAll(/<script[^>]* src=["']([^"']+)["'][^>]*>/gi)].map(match => match[1]).filter(value => value.startsWith("/src/pl-s400-guide-offers.js?v="));
    const expected = paths(local), observed = paths(html);
    if (expected.length !== 1 || observed.length !== 1 || observed[0] !== expected[0]
      || !html.includes("data-pl-s400-offers")
      || !html.includes("guide-offer-fallback")
      || !html.includes('href="/pl/#kalkulator"'))
      fail("PUBLIC_PL_S400_GUIDE_DRIFT:" + path);
    return observed[0];
  }
  if (kind === "fridge_guide") {
    for (const wh of GUIDE_WH) {
      const href = '/kalkulacky/vydrz-baterie/?mps_from=fridge-guide&amp;dailyWh=' + wh;
      if (!local.includes('href="' + href + '"') || !html.includes('href="' + href + '"'))
        fail("PUBLIC_FRIDGE_SCENARIO_MISSING:" + wh);
    }
    if (!html.includes("268/557 Wh") || !html.includes("zaokrouhlili nahoru"))
      fail("PUBLIC_FRIDGE_ASSUMPTIONS_MISSING");
  }
  if (kind === "battery_guide" && !html.includes('href="/kalkulacky/vydrz-baterie/"'))
    fail("PUBLIC_BATTERY_GUIDE_LINK_MISSING");
  if (kind === "mppt_guide" && !html.includes('href="/kalkulacky/mppt-regulator/"'))
    fail("PUBLIC_MPPT_GUIDE_LINK_MISSING");
  if (kind === "dcdc_calculator") {
    if (!html.includes('data-phase2-calculator') || !html.includes('data-calculator-intent="dcdc-sizing"') ||
        !html.includes('data-dcdc-buyers') || !html.includes('data-dcdc-offer-list') ||
        !html.includes('data-calculator-result') || !html.includes('data-calculator-form'))
      fail("PUBLIC_DCDC_CALCULATOR_MISSING:" + path);
    const localScript = local.match(VERSIONED_PHASE2_BROWSER)?.[1];
    const liveScript = html.match(VERSIONED_PHASE2_BROWSER)?.[1];
    if (!localScript || liveScript !== localScript) fail("PUBLIC_DCDC_VERSION_DRIFT:" + path);
    return localScript;
  }
  if (["battery_runtime", "mppt_calculator", "battery_capacity", "sk_battery_capacity", "pl_battery_capacity", "hu_battery_capacity", "inverter_calculator", "solar_calculator", "sk_solar_calculator", "pl_solar_calculator", "hu_solar_calculator"].includes(kind)) {
    const intent = kind === "battery_runtime" ? "battery-autonomy"
      : ["battery_capacity","sk_battery_capacity","pl_battery_capacity","hu_battery_capacity"].includes(kind) ? "battery-capacity"
      : kind === "inverter_calculator" ? "inverter-sizing"
        : ["solar_calculator", "sk_solar_calculator", "pl_solar_calculator", "hu_solar_calculator"].includes(kind) ? "solar-sizing" : "mppt-sizing";
    if (!html.includes('data-calculator-intent="' + intent + '"') ||
        !html.includes("data-calculator-result") || !html.includes("data-calculator-form"))
      fail("PUBLIC_CALCULATOR_MISSING:" + path);
    const localScript = local.match(VERSIONED_BROWSER)?.[1];
    const liveScripts = [...html.matchAll(new RegExp(VERSIONED_BROWSER.source, "gi"))].map(m => m[1]);
    if (!localScript || liveScripts.length !== 1 || liveScripts[0] !== localScript)
      fail("PUBLIC_CALCULATOR_VERSION_DRIFT:" + path);
    if (kind === "battery_capacity" &&
        (!html.includes('data-battery-buyers') || !html.includes('data-battery-offer-list') ||
         !html.includes("Nejde o automatické potvrzení kompatibility")))
      fail("PUBLIC_BATTERY_BUYER_GUARD_MISSING");
    if (["sk_battery_capacity","pl_battery_capacity","hu_battery_capacity"].includes(kind) && (!html.includes('data-calculator-locale="'+kind.slice(0,2)+'"') || !html.includes("data-battery-buyers") || !html.includes("data-battery-offer-list"))) fail("PUBLIC_LOCAL_BATTERY_BUYER_GUARD_MISSING:"+path);
    if (kind === "inverter_calculator" &&
        (!html.includes('data-inverter-buyers') || !html.includes('data-inverter-offer-list')
         || !html.includes("není potvrzení úplné kompatibility")))
      fail("PUBLIC_INVERTER_BUYER_GUARD_MISSING");
    if (kind === "solar_calculator" &&
        (!html.includes('data-solar-buyers') || !html.includes('data-solar-offer-list')
         || !html.includes("Samotný součet Wp nedokazuje kompatibilitu sestavy.")))
      fail("PUBLIC_SOLAR_BUYER_GUARD_MISSING");
    if (kind === "sk_solar_calculator" &&
        (!html.includes('data-calculator-locale="sk"') || !html.includes('data-solar-buyers')
         || !html.includes('data-solar-offer-list')
         || !html.includes("Samotný súčet Wp nezaručuje kompatibilitu celej zostavy.")))
      fail("PUBLIC_SK_SOLAR_BUYER_GUARD_MISSING");
    if (kind === "pl_solar_calculator" &&
        (!html.includes('data-calculator-locale="pl"') || !html.includes('data-solar-buyers') ||
         !html.includes('data-solar-offer-list') || !html.includes("Suma Wp nie gwarantuje kompatybilności instalacji.")))
      fail("PUBLIC_PL_SOLAR_BUYER_GUARD_MISSING");
    if (kind === "hu_solar_calculator" &&
        (!html.includes('data-calculator-locale="hu"') || !html.includes('data-solar-buyers') ||
         !html.includes('data-solar-offer-list') || !html.includes("nem garantálja a rendszer kompatibilitását.")))
      fail("PUBLIC_HU_SOLAR_BUYER_GUARD_MISSING");
    if (kind === "battery_runtime" &&
        (!html.includes('name="dailyWh"') || !html.includes('name="batteryCapacityAh"') ||
         !html.includes('name="systemVoltage"') || !html.includes('name="batteryType"')))
      fail("PUBLIC_EDITABLE_BATTERY_FORM_MISSING");
    return localScript;
  }
  return null;
}

export function checkServedAsset(served, local, asset) {
  // Explicit exact source parity: minified/stale/improperly deployed JS is
  // an observable failure; only line-ending and trailing-newline normalize.
  if (normalText(served) !== normalText(local))
    fail("PUBLIC_ASSET_SOURCE_DRIFT:" + asset);
  if (asset === "src/calculator-landing-browser.js") {
    if (!served.includes('prefill.from === "fridge-guide"') ||
        !served.includes("applyCalculatorHandoffPrefill(") ||
        !served.includes("form.addEventListener(\"input\", invalidateResult)") ||
        !served.includes("form.addEventListener(\"change\", invalidateResult)"))
      fail("PUBLIC_FRIDGE_BROWSER_GUARD_MISSING");
  }
  if (asset === "src/calculator-handoff.js") {
    if (!served.includes("applyFridgeGuidePrefill(") ||
        !served.includes("readCommunityAttribution(params.toString())") ||
        !served.includes("FRIDGE_GUIDE_WH.includes(wh)"))
      fail("PUBLIC_FRIDGE_HANDOFF_GUARD_MISSING");
  }
  return true;
}

// This is a source/readback proof, not an assertion of conversion or checkout.
// Returning zero eligible offers is a valid fail-closed outcome, not a sale.
export function checkPublicCompactCatalog(served, local, now = Date.now()) {
  if (Buffer.byteLength(served, "utf8") > 12_000) fail("PUBLIC_COMPACT_CATALOG_TOO_LARGE");
  if (normalText(served) !== normalText(local)) fail("PUBLIC_COMPACT_CATALOG_SOURCE_DRIFT");
  let payload;
  try { payload = JSON.parse(served); } catch { fail("PUBLIC_COMPACT_CATALOG_INVALID_JSON"); }
  if (!acceptCalculatorOffersSnapshot(payload)) fail("PUBLIC_COMPACT_CATALOG_INVALID_SCHEMA");
  const counts = Object.fromEntries(["battery", "controller"].map(category =>
    [category, selectGuideOffers(payload, category, now).length]));
  return Object.freeze({
    path: "/data/calculator-offers-cz.json",
    bytes: Buffer.byteLength(served, "utf8"),
    reviewedProducts: payload.products.length,
    eligibleBatteryOffers: counts.battery,
    eligibleControllerOffers: counts.controller,
    generatedAt: payload.generatedAt,
    sourceStatus: payload.sources.vselektro.status,
    source: "exact",
    outboundClickVerified: false,
    commissionVerified: false,
  });
}

// This artifact intentionally appears only after the first merchant feed sync.
// Until then DC–DC guides keep their previously verified legacy full-catalog
// fallback. If committed, a stale/malformed public DC–DC view MUST fail audit.
export function checkPublicPlS400Catalog(served, local, now = Date.now()) {
  const bytes = Buffer.byteLength(served, "utf8");
  if (bytes > 4000) fail("PUBLIC_PL_S400_CATALOG_TOO_LARGE");
  if (normalText(served) !== normalText(local)) fail("PUBLIC_PL_S400_CATALOG_SOURCE_DRIFT");
  let payload;
  try { payload = JSON.parse(served); } catch { fail("PUBLIC_PL_S400_CATALOG_INVALID_JSON"); }
  if (!acceptPlS400OffersSnapshot(payload, Date.parse(payload?.generatedAt)))
    fail("PUBLIC_PL_S400_CATALOG_INVALID_SCHEMA");
  const eligible = selectPlS400Comparison(payload, now);
  return Object.freeze({
    path: PL_S400_COMPACT_CATALOG_PATH, bytes,
    generatedAt: payload.generatedAt,
    sourceStatus: payload.sources?.oxe_pl?.status ?? "unknown",
    eligibleComparisonOffers: eligible.length,
    eligibleSeparatePanel: Boolean(selectPlS400Panel(payload, now)),
    separatePurchaseComparison: plS400SeparatePrice(payload, now),
    source: "exact",
    outboundClickVerified: false, commissionVerified: false,
  });
}

export function checkPublicDcdcGuideCatalog(served, local, now = Date.now()) {
  if (Buffer.byteLength(served, "utf8") > 6000) fail("PUBLIC_DCDC_CATALOG_TOO_LARGE");
  if (normalText(served) !== normalText(local)) fail("PUBLIC_DCDC_CATALOG_SOURCE_DRIFT");
  let payload;
  try { payload = JSON.parse(served); } catch { fail("PUBLIC_DCDC_CATALOG_INVALID_JSON"); }
  if (!acceptDcdcGuideSnapshot(payload)) fail("PUBLIC_DCDC_CATALOG_INVALID_SCHEMA");
  return Object.freeze({
    status: "PUBLIC_DCDC_CATALOG_VERIFIED",
    path: "/data/dcdc-guide-offers-cz.json",
    bytes: Buffer.byteLength(served, "utf8"),
    reviewedProducts: payload.products.length,
    eligibleDcdcOffers: selectGuideOffers(payload, "dc_charger", now).length,
    generatedAt: payload.generatedAt,
    sourceStatus: payload.sources.vselektro.status,
    outboundClickVerified: false,
    commissionVerified: false,
  });
}

export function checkPublicInverterCatalog(served, local, now = Date.now()) {
  if (Buffer.byteLength(served, "utf8") > 8500) fail("PUBLIC_INVERTER_CATALOG_TOO_LARGE");
  if (normalText(served) !== normalText(local)) fail("PUBLIC_INVERTER_CATALOG_SOURCE_DRIFT");
  let payload;
  try { payload = JSON.parse(served); } catch { fail("PUBLIC_INVERTER_CATALOG_INVALID_JSON"); }
  if (!acceptInverterCalculatorSnapshot(payload)) fail("PUBLIC_INVERTER_CATALOG_INVALID_SCHEMA");
  return Object.freeze({
    path: "/data/inverter-calculator-offers-cz.json",
    bytes: Buffer.byteLength(served), reviewedProducts: payload.products.length,
    eligible12v400w: selectInverterCalculatorOffers(payload, { inverterWatts: 400, systemVoltage: 12 }, now).length,
    eligible24v1300w: selectInverterCalculatorOffers(payload, { inverterWatts: 1300, systemVoltage: 24 }, now).length,
    generatedAt: payload.generatedAt, sourceStatus: payload.sources.solarimport.status,
    outboundClickVerified: false, commissionVerified: false,
  });
}

export function checkPublicSolarCatalog(served, local, now = Date.now()) {
  if (Buffer.byteLength(served, "utf8") > 2701) fail("PUBLIC_SOLAR_CATALOG_TOO_LARGE");
  if (normalText(served) !== normalText(local)) fail("PUBLIC_SOLAR_CATALOG_SOURCE_DRIFT");
  let payload;
  try { payload = JSON.parse(served); } catch { fail("PUBLIC_SOLAR_CATALOG_INVALID_JSON"); }
  if (!acceptSolarCalculatorSnapshot(payload)) fail("PUBLIC_SOLAR_CATALOG_INVALID_SCHEMA");
  return Object.freeze({
    path: "/data/solar-calculator-offers-cz.json",
    bytes: Buffer.byteLength(served), reviewedProducts: payload.products.length,
    eligible12v450wp: selectSolarCalculatorOffers(payload, { solarWatts: 450, systemVoltage: 12 }, now).length,
    eligible24v450wp: selectSolarCalculatorOffers(payload, { solarWatts: 450, systemVoltage: 24 }, now).length,
    generatedAt: payload.generatedAt, sourceStatus: payload.sources.solarimport.status,
    outboundClickVerified: false, commissionVerified: false,
  });
}

export function checkPublicSkSolarCatalog(served, local, now = Date.now()) {
  if (Buffer.byteLength(served, "utf8") > 2500) fail("PUBLIC_SK_SOLAR_CATALOG_TOO_LARGE");
  if (normalText(served) !== normalText(local)) fail("PUBLIC_SK_SOLAR_CATALOG_SOURCE_DRIFT");
  let payload;
  try { payload = JSON.parse(served); } catch { fail("PUBLIC_SK_SOLAR_CATALOG_INVALID_JSON"); }
  if (!acceptSkSolarCalculatorSnapshot(payload)) fail("PUBLIC_SK_SOLAR_CATALOG_INVALID_SCHEMA");
  return Object.freeze({
    path: "/data/solar-calculator-offers-sk.json", bytes: Buffer.byteLength(served),
    reviewedProducts: payload.products.length,
    eligible12v450wp: selectSkSolarCalculatorOffers(payload, { solarWatts: 450, systemVoltage: 12 }, now).length,
    eligible24v450wp: selectSkSolarCalculatorOffers(payload, { solarWatts: 450, systemVoltage: 24 }, now).length,
    generatedAt: payload.generatedAt, sourceStatus: payload.sources.padabo_sk.status,
    outboundClickVerified: false, commissionVerified: false,
  });
}

export function checkPublicMarketSolarCatalog(market, served, local, now = Date.now()) {
  if (!["pl", "hu"].includes(market)) fail("PUBLIC_SOLAR_MARKET_UNKNOWN");
  if (Buffer.byteLength(served, "utf8") > 1600) fail("PUBLIC_MARKET_SOLAR_CATALOG_TOO_LARGE:" + market);
  if (normalText(served) !== normalText(local)) fail("PUBLIC_MARKET_SOLAR_CATALOG_SOURCE_DRIFT:" + market);
  let payload;
  try { payload = JSON.parse(served); } catch { fail("PUBLIC_MARKET_SOLAR_CATALOG_INVALID_JSON:" + market); }
  if (!acceptMarketSolarCalculatorSnapshot(market, payload)) fail("PUBLIC_MARKET_SOLAR_CATALOG_INVALID_SCHEMA:" + market);
  return Object.freeze({
    path: `/data/solar-calculator-offers-${market}.json`, bytes: Buffer.byteLength(served),
    reviewedProducts: payload.products.length,
    eligible12v450wp: selectMarketSolarCalculatorOffers(market, payload, { solarWatts: 450, systemVoltage: 12 }, now).length,
    eligible24v450wp: selectMarketSolarCalculatorOffers(market, payload, { solarWatts: 450, systemVoltage: 24 }, now).length,
    generatedAt: payload.generatedAt, sourceStatus: payload.sources[`padabo_${market}`].status,
    outboundClickVerified: false, commissionVerified: false,
  });
}

async function fetchPage(fetchImpl, url, contentType, sleep, onRetry) {
  let response;
  for (let attempt = 0; attempt < 3; attempt++) {
    response = await fetchImpl(url, {
      redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(20000),
      headers: { accept: contentType === "html" ? "text/html"
        : contentType === "json" ? "application/json" : "text/javascript,application/javascript,*/*",
        "user-agent": "MyPowerSetup-buyer-paths-live-proof/1.0" },
    });
    if (!TRANSIENT_HTTP.has(response.status) || attempt === 2) break;
    onRetry();
    await sleep(250 * (2 ** attempt));
  }
  if (!response.ok) fail("PUBLIC_HTTP_" + response.status + ":" + url.pathname);
  const resolved = new URL(response.url);
  if (resolved.origin !== url.origin || resolved.pathname !== url.pathname ||
      resolved.search !== url.search || resolved.hash)
    fail("PUBLIC_ROUTE_DRIFT:" + url.pathname);
  const type = response.headers.get("content-type") || "";
  if (contentType === "html" && !type.includes("text/html")) fail("PUBLIC_NON_HTML:" + url.pathname);
  if (contentType === "js" && !/(?:java|ecma)script|text\/plain/.test(type))
    fail("PUBLIC_NON_JS:" + url.pathname);
  if (contentType === "json" && !/(?:application\/json|text\/plain)/.test(type))
    fail("PUBLIC_NON_JSON:" + url.pathname);
  return response.text();
}

export function checkPublicCzStationCatalog(served,local,now=Date.now()){
 const bytes=Buffer.byteLength(served,"utf8");
 if(bytes>4000)fail("PUBLIC_CZ_STATION_CATALOG_TOO_LARGE");
 if(normalText(served)!==normalText(local))fail("PUBLIC_CZ_STATION_CATALOG_SOURCE_DRIFT");
 let payload;
 try{payload=JSON.parse(served)}catch{fail("PUBLIC_CZ_STATION_CATALOG_INVALID_JSON")}
 const when=Date.parse(payload?.generatedAt);
 const validTimestamp=typeof payload?.generatedAt==="string" && Number.isFinite(when) && new Date(when).toISOString()===payload.generatedAt;
 if(payload?.schemaVersion!==1 || payload.market!=="cs-CZ" || !["ok","unavailable"].includes(payload.sourceStatus)
  || !Array.isArray(payload.products) || payload.products.length>2
  || (!validTimestamp && !(payload.generatedAt===null && payload.sourceStatus==="unavailable" && payload.products.length===0))
  || (payload.products.length>0 && (!validTimestamp || selectCzStationOffers(payload,when).length!==payload.products.length)))
  fail("PUBLIC_CZ_STATION_CATALOG_INVALID_SCHEMA");
 return Object.freeze({path:"/data/cz-station-offers.json",bytes,generatedAt:payload.generatedAt,sourceStatus:payload.sourceStatus,
  eligibleOffers:selectCzStationOffers(payload,now).length,source:"exact",outboundClickVerified:false,commissionVerified:false});
}

export async function verifyBuyerPathsLive({
  fetchImpl = fetch,
  readLocal = path => readFile(path, "utf8"),
  sleep = ms => new Promise(resolve => setTimeout(resolve, ms)),
  origin = PRODUCTION_ORIGIN,
  now = Date.now,
} = {}) {
  const base = new URL(origin);
  if (base.href !== PRODUCTION_ORIGIN + "/") fail("PUBLIC_ORIGIN_NOT_ALLOWLISTED");
  let retries = 0;
  const checkedPages = [];
  const browserVersions = new Map();
  for (const page of PAGES) {
    const relative = page.path.slice(1) + "index.html";
    const local = await readLocal(relative);
    const publicHtml = await fetchPage(fetchImpl, new URL(page.path, base), "html", sleep, () => retries++);
    const browserScript = checkPublicHtml(publicHtml, local, page);
    if (browserScript) browserVersions.set(page.kind, browserScript);
    checkedPages.push({ path: page.path, http: 200, canonical: "exact", content: "verified" });
  }
  if (!browserVersions.has("battery_runtime") || !browserVersions.has("battery_capacity") ||
      !browserVersions.has("sk_battery_capacity") || !browserVersions.has("pl_battery_capacity") || !browserVersions.has("hu_battery_capacity") || !browserVersions.has("mppt_calculator") || !browserVersions.has("inverter_calculator") ||
      !browserVersions.has("solar_calculator") || !browserVersions.has("sk_solar_calculator") ||
      !browserVersions.has("pl_solar_calculator") || !browserVersions.has("hu_solar_calculator") ||
      !browserVersions.has("dcdc_calculator") || !browserVersions.has("pl_s400_guide") || !browserVersions.has("cz_station_guide"))
    fail("PUBLIC_CALCULATOR_COVERAGE_INCOMPLETE");

  const checkedAssets = [];
  const localBrowser = await readLocal("src/calculator-landing-browser.js");
  const phase2Browser = await readLocal("src/phase2-calculator-browser.js");
  const mpptBuyer = await readLocal("src/mppt-calculator-offers-browser.js");
  const batteryBuyer = await readLocal("src/battery-calculator-offers-browser.js");
  const marketBattery = await readLocal("src/market-battery-calculator-offers.js");
  const buyerModules = await Promise.all([
    "battery", "mppt", "inverter", "solar", "dcdc",
  ].map(name => readLocal(`src/${name}-calculator-offers-browser.js`)));
  for (const asset of ASSETS) {
    const local = await readLocal(asset);
    // Resolve the *actual* versioned import used by the served calculator
    // browser. Checking an unversioned dependency could miss stale CDN bytes.
    const dependency = ["src/calculator-handoff.js", "src/calculator-copy.js",
      "src/battery-calculator-offers-browser.js",
      "src/market-battery-calculator-offers.js",
      "src/caravan-bms-manufacturer-proof.js",
      "src/mppt-calculator-offers-browser.js",
      "src/inverter-calculator-offers-browser.js",
      "src/solar-calculator-offers-browser.js",
      "src/dcdc-calculator-offers-browser.js",
      "src/affiliate-analytics.js",
      "src/guide-offer-impressions.js",
      "src/awin-attribution.js",
      "src/calculator-offer-catalog.js"].includes(asset);
    const importer = asset === "src/caravan-bms-manufacturer-proof.js" ? marketBattery
      : ["src/calculator-offer-catalog.js","src/market-battery-calculator-offers.js"].includes(asset) ? batteryBuyer
      : asset === "src/dcdc-calculator-offers-browser.js" ? phase2Browser
      : asset === "src/awin-attribution.js" || asset === "src/affiliate-analytics.js"
        || asset === "src/guide-offer-impressions.js"
        ? buyerModules[0] : localBrowser;
    const imports = [...importer.matchAll(/from ["']\.\/([^"']+)["']/g)].map(match => match[1]);
    const imported = dependency
      ? imports.find(value => value.startsWith(asset.split("/").at(-1) + "?v="))
      : null;
    if (asset === "src/calculator-offer-catalog.js" &&
        !mpptBuyer.includes(`from "./${imported}"`))
      fail("PUBLIC_BUYER_CATALOG_IMPORT_DRIFT");
    if (asset === "src/awin-attribution.js" &&
        buyerModules.some(source => !source.includes(`from "./${imported}"`)))
      fail("PUBLIC_AFFILIATE_PLACEMENT_IMPORT_DRIFT");
    if (asset === "src/affiliate-analytics.js" &&
        buyerModules.some(source => !source.includes(`from "./${imported}"`)))
      fail("PUBLIC_AFFILIATE_EVENT_IMPORT_DRIFT");
    if (asset === "src/guide-offer-impressions.js" &&
        buyerModules.some(source => !source.includes(`from "./${imported}"`)))
      fail("PUBLIC_AFFILIATE_IMPRESSION_IMPORT_DRIFT");
    if (dependency && !imported) fail("PUBLIC_VERSIONED_IMPORT_MISSING:" + asset);
    const paths = asset === "src/calculator-landing-browser.js"
      ? [...new Set([...browserVersions.entries()]
        .filter(([kind]) => !["dcdc_calculator","pl_s400_guide","cz_station_guide"].includes(kind)).map(([, path]) => path))]
      : asset === "src/phase2-calculator-browser.js" ? [browserVersions.get("dcdc_calculator")]
      : asset === "src/pl-s400-guide-offers.js" ? [browserVersions.get("pl_s400_guide")]
      : asset === "src/cz-station-guide-offers.js" ? [browserVersions.get("cz_station_guide")]
      : [dependency ? "/src/" + imported : "/" + asset];
    for (const path of paths) {
      const served = await fetchPage(fetchImpl, new URL(path, base), "js", sleep, () => retries++);
      checkServedAsset(served, local, asset);
      checkedAssets.push({ asset, servedPath: path, source: "exact", http: 200 });
    }
  }
  // Independently read back the public materialized view. An approved SKU
  // in GitHub alone does not prove the live Pages CDN serves that product.
  const catalogPath = "/data/calculator-offers-cz.json";
  const publicCatalog = await fetchPage(fetchImpl, new URL(catalogPath, base), "json", sleep, () => retries++);
  const compactCatalog = checkPublicCompactCatalog(
    publicCatalog, await readLocal(catalogPath.slice(1)), now()
  );
  const dcdcPath = "/data/dcdc-guide-offers-cz.json";
  let dcdcLocal;
  try {
    dcdcLocal = await readLocal(dcdcPath.slice(1));
  } catch (error) {
    // The first scheduled merchant sync will produce this new artifact.
    // Don't falsely report an HTTP 404 as an observed available offer.
    if (error?.code !== "ENOENT") throw error;
  }
  const dcdcCatalog = dcdcLocal === undefined
    ? Object.freeze({status: "LEGACY_FULL_CATALOG_UNTIL_FIRST_SYNC", source: "not_published"})
    : checkPublicDcdcGuideCatalog(
      await fetchPage(fetchImpl, new URL(dcdcPath, base), "json", sleep, () => retries++),
      dcdcLocal, now()
    );
  const inverterPath = "/data/inverter-calculator-offers-cz.json";
  const inverterCatalog = checkPublicInverterCatalog(
    await fetchPage(fetchImpl, new URL(inverterPath, base), "json", sleep, () => retries++),
    await readLocal(inverterPath.slice(1)), now()
  );
  const solarPath = "/data/solar-calculator-offers-cz.json";
  const solarCatalog = checkPublicSolarCatalog(
    await fetchPage(fetchImpl, new URL(solarPath, base), "json", sleep, () => retries++),
    await readLocal(solarPath.slice(1)), now()
  );
  const skSolarPath = "/data/solar-calculator-offers-sk.json";
  const skSolarCatalog = checkPublicSkSolarCatalog(
    await fetchPage(fetchImpl, new URL(skSolarPath, base), "json", sleep, () => retries++),
    await readLocal(skSolarPath.slice(1)), now()
  );
  const marketSolarCatalogs = {};
  for (const market of ["pl", "hu"]) {
    const path = `/data/solar-calculator-offers-${market}.json`;
    marketSolarCatalogs[market] = checkPublicMarketSolarCatalog(market,
      await fetchPage(fetchImpl, new URL(path, base), "json", sleep, () => retries++),
      await readLocal(path.slice(1)), now());
  }
  const marketBatteryCatalogs={};
  for(const market of ["sk","pl","hu"]){
   const path=`/data/battery-calculator-offers-${market}.json`;
   const served=await fetchPage(fetchImpl,new URL(path,base),"json",sleep,()=>retries++);
   const local=await readLocal(path.slice(1));
   if(normalText(served)!==normalText(local))fail("PUBLIC_MARKET_BATTERY_CATALOG_DRIFT:"+market);
   const payload=JSON.parse(served);
   if(!acceptMarketBatterySnapshot(market,payload)||reviewedMarketBatteryOffers(market,payload,Date.parse(payload.generatedAt)).length!==payload.products.length)fail("PUBLIC_MARKET_BATTERY_CATALOG_INVALID:"+market);
   marketBatteryCatalogs[market]={source:"exact",reviewedProducts:reviewedMarketBatteryOffers(market,payload,now()).length,outboundClickVerified:false,commissionVerified:false};
  }
  const plS400Path = PL_S400_COMPACT_CATALOG_PATH;
  const plS400Catalog = checkPublicPlS400Catalog(
    await fetchPage(fetchImpl, new URL(plS400Path, base), "json", sleep, () => retries++),
    await readLocal(plS400Path.slice(1)), now()
  );
  const stationPath="/data/cz-station-offers.json";
  const czStationCatalog=checkPublicCzStationCatalog(await fetchPage(fetchImpl,new URL(stationPath,base),"json",sleep,()=>retries++),await readLocal(stationPath.slice(1)),now());
  return Object.freeze({
    status: "PUBLIC_BUYER_HTML_JS_AND_CATALOG_VERIFIED",
    czStationCatalog,
    origin: base.origin, pages: checkedPages, assets: checkedAssets,
    browserVersions: Object.fromEntries(browserVersions),
    compactCatalog,
    dcdcCatalog,
    inverterCatalog,
    solarCatalog,
    skSolarCatalog,
    marketSolarCatalogs,
    marketBatteryCatalogs,
    plS400Catalog,
    transientRetries: retries,
    browserInteractionsVerified: false,
    seoUpliftMeasured: false,
    productionActions: 0,
  });
}

if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  try {
    const report = await verifyBuyerPathsLive();
    console.log("BUYER_PATHS_LIVE_READBACK " + JSON.stringify(report));
  } catch (error) {
    console.error("BUYER_PATHS_LIVE_READBACK " + JSON.stringify({
      status: "NOT_VERIFIED",
      reason: String(error?.message || error).slice(0, 200),
      productionActions: 0,
    }));
    process.exitCode = 1;
  }
}
