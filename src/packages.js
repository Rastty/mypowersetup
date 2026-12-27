import { replaceReviewedShoreMismatch } from "./caravan-shore-capacity-review.js?v=20261127-shorepair1";
import { isRecommendationEligible, requiredRecommendationCategories } from "./recommendation-coverage.js";
import { batteryDischargeEvidenceTier } from "./caravan-bms-buyer-evidence.js?v=20261122-pq200a1-24vhigh1-pq100a1-pq320proof1-caratec1-pqdual1";

// Keep the shopping list in a practical build/order sequence: storage and generation
// first, then regulation/conversion, then optional charging sources.
const PACKAGE_CATEGORIES = ["battery", "solar_panel", "controller", "inverter", "dc_charger", "shore_charger"];
const VALUE_SCORE_GAP = 15;
const MIN_VALUE_SCORE = 70;
const SOLAR_DEFAULT_MAX_PRICE_MULTIPLE = 2.5;

function effectivePrice(candidate) {
  const rawPrice = candidate?.product?.priceCzk;
  // Number(null) === 0: missing feed prices must NEVER be sold as free.
  if (rawPrice === null || rawPrice === undefined || rawPrice === "") return null;
  const price = Number(rawPrice);
  if (!Number.isFinite(price) || price <= 0) return null;
  return price * (candidate.product.recommendedQuantity || 1);
}

function cheapest(candidates) {
  return [...candidates]
    .filter((candidate) => effectivePrice(candidate) !== null)
    .sort((a, b) => effectivePrice(a) - effectivePrice(b) || b.score - a.score)[0]
    || candidates[0];
}

// "Economy" should mean best-value compatible choice, not simply the absolute
// cheapest feed row. Keep it within a conservative score band of the strongest
// match so a large price saving cannot silently trade away too much fit/data quality.
function bestValue(candidates) {
  // Feed prices are the native merchant amount (EUR/PLN/CZK/HUF), despite
  // `priceCzk`'s legacy name. Compare economy options only against the best
  // technical match's own currency; a numerically lower foreign-currency
  // amount is not evidence of a cheaper basket without a verified FX rate.
  const referenceCurrency = candidates[0]?.product?.priceCurrency || null;
  const priced = candidates.filter((candidate) =>
    (candidate.product.priceCurrency || null) === referenceCurrency && effectivePrice(candidate) !== null);
  if (!priced.length) return candidates[0];

  const finiteScores = priced.map(({ score }) => Number(score)).filter(Number.isFinite);
  if (!finiteScores.length) return cheapest(priced);

  const topScore = Math.max(...finiteScores);
  const scoreFloor = Math.max(topScore - VALUE_SCORE_GAP, Math.min(MIN_VALUE_SCORE, topScore));
  const safeBand = priced.filter(({ score }) => Number.isFinite(Number(score)) && Number(score) >= scoreFloor);
  return cheapest(safeBand.length ? safeBand : priced);
}

// A one-piece panel can win on exact Wp fit and quantity while costing several
// times more than a technically eligible multi-panel option. For the default
// rooftop shopping path, prefer comparable fit/data quality when the saving is
// substantial. Compare only known prices in the SAME explicit currency; the
// feed field `priceCzk` holds the original local amount in non-CZ markets.
function recommendedChoice(candidates, category) {
  const strongest = candidates[0];
  if (category !== "solar_panel" || !strongest) return strongest;
  const strongestPrice = effectivePrice(strongest);
  const currency = strongest.product.priceCurrency;
  if (strongestPrice === null || !currency) return strongest;

  const comparable = candidates.filter(({ product }) => product.priceCurrency === currency);
  const value = bestValue(comparable);
  const valuePrice = effectivePrice(value);
  if (valuePrice === null || valuePrice * SOLAR_DEFAULT_MAX_PRICE_MULTIPLE > strongestPrice
    || !Number.isFinite(value.score) || value.score < Math.max(MIN_VALUE_SCORE, strongest.score - VALUE_SCORE_GAP)
    || !Number.isFinite(value.fit) || value.fit < 1 || value.fit > 1.6) return strongest;
  return value;
}

function withReserve(candidates) {
  const preferred = candidates
    .filter((candidate) => Number.isFinite(candidate.fit) && candidate.fit >= 1.08 && candidate.fit <= 1.6)
    .sort((a, b) => Math.abs(a.fit - 1.25) - Math.abs(b.fit - 1.25) || b.score - a.score);
  return preferred[0] || candidates[0];
}

function eligibleCandidates(recommendations, category) {
  return (recommendations[category] || []).filter(isRecommendationEligible);
}

// One canonical buying choice for both a full package and a partially
// purchasable plan. Never promote an unavailable or stale merchant item.
export function selectRecommendedCategoryCandidate(recommendations, category) {
  const eligible = eligibleCandidates(recommendations, category);
  return eligible.length ? recommendedChoice(eligible, category) : null;
}

function packageQuality(items) {
  const scores = items.map(({ score }) => Number(score)).filter(Number.isFinite);
  if (!scores.length) return { matchScore: null, minimumItemScore: null };
  const clampScore = (score) => Math.max(0, Math.min(100, score));
  const normalized = scores.map(clampScore);
  return {
    matchScore: Math.round(normalized.reduce((sum, score) => sum + score, 0) / normalized.length),
    minimumItemScore: Math.round(Math.min(...normalized)),
  };
}

// For the mature caravan buying flows, choose from actual checkout-ready
// candidates BEFORE selecting value, default and reserve. A higher-scored
// unknown-stock or unlinked product must not hide a purchasable package.
// Keep the original technical-only fallback if there is no buyable candidate;
// the buyer plan still withholds checkout for that missing category.
function confirmedCheckout(candidate) {
  const product=candidate?.product;
  if (!product?.id || !product?.merchant || product.available!==true
    || !isRecommendationEligible(candidate) || typeof product.affiliateUrl!=="string") return false;
  try {
    const url=new URL(product.affiliateUrl);
    return url.protocol==="https:"&&Boolean(url.hostname)&&url.pathname!=="/";
  } catch {return false;}
}
function packageSelectionPool(candidates,category,setup) {
  if(!["cs","sk","pl"].includes(setup?.locale))return candidates;
  const buyable=candidates.filter(confirmedCheckout);
  if(!buyable.length)return candidates;
  // Do not let a cheap or oversized unknown-BMS alternative silently
  // downgrade a manufacturer-documented, adequate discharge rating.
  if(category==="battery"&&Number(setup.inverterWatts)>0){
    const proven=buyable.filter(({product})=>batteryDischargeEvidenceTier(product,setup)===2);
    if(proven.length)return proven;
  }
  return buyable;
}

function buildVariant(id, categories, recommendations, selector, setup) {
  const items = [];
  for(const category of categories) {
    const candidates = packageSelectionPool(eligibleCandidates(recommendations, category),category,setup);
    let selected = candidates.length ? selector(candidates, category) : null;
    if(category==="shore_charger"&&["cs","sk","pl"].includes(setup?.locale)){
      const battery=items.find(item=>item.category==="battery")?.product;
      // Preserve a technical-only candidate for buyer-plan diagnostics if no
      // proven replacement is available; readiness still blocks checkout.
      selected=replaceReviewedShoreMismatch(candidates,selected,battery,eligible=>selector(eligible,category))||selected;
    }
    if(selected)items.push({category,...selected});
  }
  const priced = items.map(effectivePrice);
  const currencies = new Set(items.map(({ product }) => product.priceCurrency).filter(Boolean));
  // The feed's `priceCzk` field contains LOCAL currency amounts on foreign
  // markets. Retain separately priced subtotals; never add PLN, EUR and CZK.
  const currencyTotals = new Map();
  let unpricedItemCount = 0;
  for (const candidate of items) {
    const price = effectivePrice(candidate);
    const currency = candidate.product.priceCurrency;
    if (price === null || typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
      unpricedItemCount += 1;
      continue;
    }
    currencyTotals.set(currency, (currencyTotals.get(currency) || 0) + price);
  }
  const completeSingleCurrency = currencies.size === 0
    || (currencies.size === 1 && items.every(({ product }) => product.priceCurrency === [...currencies][0]));
  return {
    id,
    items,
    ...packageQuality(items),
    purchaseSequence: items.map(({ category }) => category),
    requiredCategoryCount: categories.length,
    totalPriceCzk: priced.every((price) => price !== null) && completeSingleCurrency
      ? priced.reduce((total, price) => total + price, 0)
      : null,
    totalCurrency: currencies.size === 1 ? [...currencies][0] : null,
    priceSubtotals: [...currencyTotals].map(([currency, amount]) => ({ currency, amount })),
    unpricedItemCount,
  };
}

function signature(variant) {
  return variant.items.map(({ category, product }) => `${category}:${product.id}`).join("|");
}

export function buildProductPackages(recommendations, setup) {
  if (!recommendations || !setup) return [];
  const required = new Set(requiredRecommendationCategories(setup));
  const categories = PACKAGE_CATEGORIES.filter((category) => required.has(category));
  if (categories.length < 2 || categories.some((category) => eligibleCandidates(recommendations, category).length === 0)) return [];

  const candidates = [
    // Put the strongest fit first so the default decision path is obvious.
    // Economy and reserve remain safe alternatives, not competing defaults.
    buildVariant("recommended", categories, recommendations, recommendedChoice, setup),
    buildVariant("economy", categories, recommendations, bestValue, setup),
    buildVariant("reserve", categories, recommendations, withReserve, setup),
  ];
  const recommendedSignature = signature(candidates.find(({ id }) => id === "recommended"));
  const seen = new Set();
  return candidates.filter((variant) => {
    const key = signature(variant);
    if (!key) return false;
    // If an alternative collapses to the same products as the recommended route,
    // keep the recommended label instead of presenting the same basket as "budget".
    if (variant.id !== "recommended" && key === recommendedSignature) return false;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
