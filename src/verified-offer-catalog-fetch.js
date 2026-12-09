// Shared read-only catalog fetch contract for CZ buyer-intent pages.
// No UI dependency: loading this module never initializes a second guide listener.
export const LIGHTWEIGHT_CATALOG_PATH = "/data/calculator-offers-cz.json";
export const DCDC_GUIDE_CATALOG_PATH = "/data/dcdc-guide-offers-cz.json";
export const INVERTER_CALCULATOR_CATALOG_PATH = "/data/inverter-calculator-offers-cz.json";
export const SOLAR_CALCULATOR_CATALOG_PATH = "/data/solar-calculator-offers-cz.json";
export const SK_SOLAR_CALCULATOR_CATALOG_PATH = "/data/solar-calculator-offers-sk.json";
export const PL_SOLAR_CALCULATOR_CATALOG_PATH = "/data/solar-calculator-offers-pl.json";
export const HU_SOLAR_CALCULATOR_CATALOG_PATH = "/data/solar-calculator-offers-hu.json";
export const FULL_CATALOG_PATH = "/data/products.json";
const SNAPSHOT_VERSION = 1;
const MAX_APPROVED_OFFERS = 6;

export function acceptCalculatorOffersSnapshot(payload) {
  if (payload?.schemaVersion !== SNAPSHOT_VERSION ||
      !Array.isArray(payload.products) || payload.products.length > MAX_APPROVED_OFFERS ||
      !payload.sources?.vselektro || typeof payload.generatedAt !== "string") return false;
  // A corrupt or contradictory snapshot is not a reason to download an
  // untrusted alternative catalog. Product matching still validates SKU ID,
  // affiliate destination, price, stock, physical specs and 72h source age.
  return payload.products.every(product =>
    ["battery", "controller"].includes(product?.category) &&
    typeof product?.id === "string" &&
    product.id.startsWith("vselektro:") &&
    typeof product.productUrl === "string" &&
    typeof product.affiliateUrl === "string"
  );
}

// A distinct, reviewed DC–DC view keeps calculator SKU shape and its
// existing six-SKU client contract untouched.
export function acceptDcdcGuideSnapshot(payload) {
  return payload?.schemaVersion === SNAPSHOT_VERSION
    && payload.projection === "dc_charger"
    && typeof payload.generatedAt === "string"
    && typeof payload.sources?.vselektro?.status === "string"
    && Array.isArray(payload.products)
    && payload.products.length <= 4
    && payload.products.every(product =>
      product?.category === "dc_charger"
      && product.merchant === "vselektro"
      && typeof product.id === "string"
      && product.id.startsWith("vselektro:victron-orion-")
      && typeof product.name === "string"
      && typeof product.productUrl === "string"
      && typeof product.affiliateUrl === "string");
}

export function acceptInverterCalculatorSnapshot(payload) {
  return payload?.schemaVersion === SNAPSHOT_VERSION
    && payload.projection === "inverter"
    && typeof payload.generatedAt === "string"
    && typeof payload.sources?.solarimport?.status === "string"
    && Array.isArray(payload.products) && payload.products.length <= 13
    && payload.products.every(p => p?.category === "inverter"
      && p.merchant === "solarimport"
      && typeof p.id === "string" && /^solarimport:E\d+$/.test(p.id)
      && typeof p.name === "string" && typeof p.productUrl === "string"
      && typeof p.affiliateUrl === "string");
}

export function acceptSolarCalculatorSnapshot(payload) {
  return payload?.schemaVersion === SNAPSHOT_VERSION
    && payload.projection === "solar_panel"
    && typeof payload.generatedAt === "string"
    && typeof payload.sources?.solarimport?.status === "string"
    && Array.isArray(payload.products) && payload.products.length <= 3
    && payload.products.every(p => p?.category === "solar_panel"
      && p.merchant === "solarimport"
      && ["solarimport:E8722", "solarimport:E8934"].includes(p.id)
      && typeof p.name === "string" && typeof p.productUrl === "string"
      && typeof p.affiliateUrl === "string");
}

export function acceptSkSolarCalculatorSnapshot(payload) {
  return payload?.schemaVersion === SNAPSHOT_VERSION
    && payload.projection === "solar_panel" && payload.market === "sk-SK"
    && typeof payload.generatedAt === "string"
    && typeof payload.sources?.padabo_sk?.status === "string"
    && Array.isArray(payload.products) && payload.products.length <= 2
    && payload.products.every(p => p?.category === "solar_panel"
      && p.merchant === "padabo_sk"
      && ["padabo_sk:109069", "padabo_sk:104344"].includes(p.id)
      && typeof p.name === "string" && typeof p.productUrl === "string"
      && typeof p.affiliateUrl === "string");
}

export function acceptMarketSolarCalculatorSnapshot(market, payload) {
  const merchant = `padabo_${market}`;
  return ["pl", "hu"].includes(market)
    && payload?.schemaVersion === SNAPSHOT_VERSION
    && payload.projection === "solar_panel" && payload.market === `${market}-${market.toUpperCase()}`
    && typeof payload.generatedAt === "string"
    && typeof payload.sources?.[merchant]?.status === "string"
    && Array.isArray(payload.products) && payload.products.length <= (market === "pl" ? 2 : 1)
    && payload.products.every(p => p?.category === "solar_panel"
      && p.merchant === merchant && [`${merchant}:109069`, ...(market === "pl" ? ["padabo_pl:104344"] : [])].includes(p.id)
      && typeof p.name === "string" && typeof p.productUrl === "string"
      && typeof p.affiliateUrl === "string");
}

async function loadReviewedView(path, accept, fetchImpl, timeoutMs) {
  const options = () => ({
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs),
  });
  try {
    const response = await fetchImpl(path, options());
    if (response.ok) {
      const payload = await response.json();
      return accept(payload) ? payload : null;
    }
    // Transitional compatibility: until the FIRST daily feed sync publishes
    // the new small artifact, keep existing purchase paths working. All
    // safety checks continue to use the same approved SKU gate.
    if (response.status !== 404 && response.status !== 410) return null;
    const legacy = await fetchImpl(FULL_CATALOG_PATH, options());
    return legacy.ok ? await legacy.json() : null;
  } catch {
    // No trustable feed, no public price, no affiliate clickout.
    return null;
  }
}

export function loadCalculatorOffers(fetchImpl = fetch, timeoutMs = 15_000) {
  return loadReviewedView(LIGHTWEIGHT_CATALOG_PATH, acceptCalculatorOffersSnapshot, fetchImpl, timeoutMs);
}

export function loadDcdcGuideOffers(fetchImpl = fetch, timeoutMs = 15_000) {
  return loadReviewedView(DCDC_GUIDE_CATALOG_PATH, acceptDcdcGuideSnapshot, fetchImpl, timeoutMs);
}


export async function loadInverterCalculatorOffers(fetchImpl = fetch, timeoutMs = 15_000) {
  // This view ships alongside the page; no heavy-catalog fallback. A missing
  // or untrusted snapshot always means no direct offer, never a blind clickout.
  try {
    const response = await fetchImpl(INVERTER_CALCULATOR_CATALOG_PATH, {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return acceptInverterCalculatorSnapshot(payload) ? payload : null;
  } catch { return null; }
}

export async function loadSolarCalculatorOffers(fetchImpl = fetch, timeoutMs = 15_000) {
  // Never fall back to the large feed or link to unreviewed panel variants.
  try {
    const response = await fetchImpl(SOLAR_CALCULATOR_CATALOG_PATH, {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return acceptSolarCalculatorSnapshot(payload) ? payload : null;
  } catch { return null; }
}

export async function loadSkSolarCalculatorOffers(fetchImpl = fetch, timeoutMs = 15_000) {
  try {
    const response = await fetchImpl(SK_SOLAR_CALCULATOR_CATALOG_PATH, {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return acceptSkSolarCalculatorSnapshot(payload) ? payload : null;
  } catch { return null; }
}


async function loadMarketSolarCalculatorOffers(market, path, fetchImpl, timeoutMs) {
  // No fallback to a full market feed or a different currency/merchant.
  try {
    const response = await fetchImpl(path, {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return acceptMarketSolarCalculatorSnapshot(market, payload) ? payload : null;
  } catch { return null; }
}

export function loadPlSolarCalculatorOffers(fetchImpl = fetch, timeoutMs = 15_000) {
  return loadMarketSolarCalculatorOffers("pl", PL_SOLAR_CALCULATOR_CATALOG_PATH, fetchImpl, timeoutMs);
}

export function loadHuSolarCalculatorOffers(fetchImpl = fetch, timeoutMs = 15_000) {
  return loadMarketSolarCalculatorOffers("hu", HU_SOLAR_CALCULATOR_CATALOG_PATH, fetchImpl, timeoutMs);
}

// DC–DC gets a separate tiny reviewed view once the next existing feed sync
// has generated it. A not-yet-published 404/410 uses the old full catalog,
// rather than removing already verified purchases before first refresh.
// Unknown/mixed categories keep the full catalog. All gates are rechecked.
export async function loadGuideCatalog(roots, fetchImpl = fetch, timeoutMs = 15_000) {
  const categories = Array.from(roots || [], root => root?.dataset?.guideCategory);
  if (categories.length && categories.every(category => category === "battery" || category === "controller"))
    return loadCalculatorOffers(fetchImpl, timeoutMs);
  if (categories.length && categories.every(category => category === "dc_charger"))
    return loadDcdcGuideOffers(fetchImpl, timeoutMs);
  try {
    const response = await fetchImpl(FULL_CATALOG_PATH, {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(timeoutMs),
    });
    return response.ok ? await response.json() : null;
  } catch {
    // A missing or failed catalog never authorizes unverified purchase links.
    return null;
  }
}
