import { reviewConcurrentCharging, reviewedBatteryChargingLimit } from "./caravan-concurrent-charge-review.js?v=20261127-chargesum3-pqdual1";
import { reviewShoreBatteryCapacity, replaceReviewedShoreMismatch } from "./caravan-shore-capacity-review.js?v=20261127-shorepair1";
import { batteryDischargeEvidenceTier } from "./caravan-bms-buyer-evidence.js?v=20261122-pq200a1-24vhigh1-pq100a1-pq320proof1-caratec1-pqdual1";
import { isRecommendationEligible } from "./recommendation-coverage.js";
import { selectRecommendedCategoryCandidate } from "./packages.js?v=20261121-partial-buyer1-stockvalue1-shorepair1-pq320proof1-caratec1-pqdual1";
import { caravanComponentRequirement } from "./caravan-component-requirements.js?v=20261121-bms-evidence1";
import { caravanPvNominalReview, controllerNominalPvWatts } from "./caravan-pv-array-review.js?v=20261121-actual-pv1";
import { reviewCaravanPvString } from "./caravan-pv-string-review.js?v=20261122-mppt-cz1";

// A technically compatible model is not a purchase-ready SKU without its
// actual approved product click URL. Keep the technical result, but mark the
// buying-plan category missing rather than render a dead checkout action.
function hasBuyableProductLink(product) {
  if (!product?.id || !product?.merchant || typeof product.affiliateUrl !== "string") return false;
  try {
    const uri = new URL(product.affiliateUrl);
    return uri.protocol === "https:" && Boolean(uri.hostname) && uri.pathname !== "/";
  } catch {
    return false;
  }
}

// Recover a complete buyer path only from a manufacturer-reviewed battery
// already eligible for the same calculation. Do not silently drop capacity,
// substitute an unreviewed BMS, change currency or infer multi-pack topology.
// When capacity increases, a present shore charger must positively cover it.
function chargeCompatibleBattery(rows, recommendations, setup, initialReview) {
  if(initialReview?.status!=="over_max"||!initialReview.allKnown
    ||!rows.every(row=>row.ready)||setup?.batteryType!=="lifepo4")return null;
  const index=rows.findIndex(row=>row.category==="battery");
  if(index<0)return null;
  const original=rows[index].product,capacity=original?.specs?.capacityAh;
  if(!Number.isFinite(capacity)||capacity<=0||!Number.isFinite(setup?.batteryAh)||setup.batteryAh<=0
    ||![12,24].includes(setup.systemVoltage)||original.specs.voltageV!==setup.systemVoltage
    ||!Number.isFinite(original.priceCzk)||original.priceCzk<=0
    ||!["CZK","EUR","PLN"].includes(original.priceCurrency))return null;
  const shoreIndex=rows.findIndex(row=>row.category==="shore_charger");
  const acRequired=rows.some(row=>row.category==="inverter")||Number(setup.inverterWatts)>0;
  const candidates=(recommendations.battery||[]).filter(candidate=>{
    const p=candidate.product,limit=reviewedBatteryChargingLimit(p),ah=p?.specs?.capacityAh;
    if(!isRecommendationEligible(candidate)||!p||p.id===original.id||p.available!==true
      ||!hasBuyableProductLink(p)||!limit||limit.maxA<initialReview.sumA
      ||limit.voltageV!==setup.systemVoltage||p.specs.batteryType!=="lifepo4"
      ||!Number.isFinite(ah)||ah<Math.max(capacity,setup.batteryAh)
      ||p.priceCurrency!==original.priceCurrency||!Number.isFinite(p.priceCzk)||p.priceCzk<=0
      ||(acRequired&&batteryDischargeEvidenceTier(p,setup)!==2))return false;
    if(shoreIndex>=0){
      const shore=reviewShoreBatteryCapacity(p,rows[shoreIndex].product);
      if(shore?.status==="manual_review"||(ah!==capacity&&shore?.status!=="within_reviewed_range"))return false;
    }
    return true;
  }).sort((a,b)=>a.product.specs.capacityAh-b.product.specs.capacityAh
    ||a.product.priceCzk-b.product.priceCzk||(b.score||0)-(a.score||0));
  const next=candidates[0]?.product;
  if(!next)return null;
  const updated=rows.map((row,i)=>i===index?{...row,product:next,quantity:1}:i===shoreIndex
    ?{...row,shoreCapacityReview:reviewShoreBatteryCapacity(next,row.product)}:row);
  const review=reviewConcurrentCharging(updated);
  if(!review?.allKnown||!["within_nameplate_limit","over_recommended"].includes(review.status))return null;
  return {rows:updated,review:{...review,replacement:{from:original.name,to:next.name,previousMaxA:initialReview.limit.maxA}}};
}

// The real buyer checklist is based only on existing technically vetted and
// currently eligible recommendations. It never invents a missing product.
export function buildCaravanBuyerChecklist({ coverage, packages = [], recommendations = {}, setup = null, locale = setup?.locale || "cs" } = {}) {
  if (!coverage || !Array.isArray(coverage.required)) return null;
  const recommended = packages.find((variant) => variant?.id === "recommended");
  const packageByCategory = new Map((recommended?.items || [])
    .filter(({ category, product }) => category && product)
    .map(({ category, product }) => [category, product]));
  const rows = coverage.required.map((category) => {
    const packageProduct = packageByCategory.get(category);
    const candidates = recommendations[category] || [];
    // Only explicit, currently confirmed product stock may create a purchase-
    // ready basket row. An unknown feed stock flag is NOT evidence of stock.
    // Prefer a confirmed-in-stock vetted alternative even if a higher ranked
    // candidate has missing stock evidence.
    const availableOffers = candidates.filter((item) =>
      isRecommendationEligible(item) && item.product?.available === true
      && hasBuyableProductLink(item.product));
    // Reuse the canonical best-value choice but only among actual purchasable
    // links; an unlinked technical recommendation must not block a valid SKU.
    const packageMatch = availableOffers.find((item) =>
      item.product.id === packageProduct?.id);
    const candidate = packageMatch || selectRecommendedCategoryCandidate(
      { [category]: availableOffers }, category);
    const product = candidate?.product || null;
    const quantity = product && Number.isSafeInteger(product.recommendedQuantity) && product.recommendedQuantity > 0
      ? product.recommendedQuantity : 1;
    const uncertainStock = !product && candidates.some((item) =>
      isRecommendationEligible(item) && item.product?.available == null
      && hasBuyableProductLink(item.product));
    return {
      category, product, ready: Boolean(product), quantity,
      missingReason: !product && uncertainStock ? "stock_unconfirmed" : !product ? "no_buyable_offer" : null,
      requirement: caravanComponentRequirement(setup, category, locale),
    };
  });
  // Check the actual 1–4 panel quantity selected for the basket, not just
  // the calculator target Wp. A rated MPPT below installed Wp requires
  // manual manufacturer overpaneling review; it is not purchase-ready as a
  // complete automatically selected package.
  const panelRow = rows.find((row) => row.category === "solar_panel" && row.ready);
  const controllerIndex = rows.findIndex((row) => row.category === "controller" && row.ready);
  if (panelRow && controllerIndex >= 0 && setup?.systemVoltage) {
    const selectedController = rows[controllerIndex];
    const review = caravanPvNominalReview(panelRow, selectedController.product, setup.systemVoltage);
    if (review.needsManualReview) {
      const alternatives = (recommendations.controller || []).filter((candidate) =>
        isRecommendationEligible(candidate) && candidate.product?.available === true
        && hasBuyableProductLink(candidate.product)
        && !caravanPvNominalReview(panelRow, candidate.product, setup.systemVoltage).needsManualReview);
      // Prefer a manufacturer-rated match; an undocumented PV power rating
      // remains a component candidate but never gains proof it does not have.
      const known = alternatives.filter(({ product }) =>
        controllerNominalPvWatts(product, setup.systemVoltage) !== null);
      const replacement = selectRecommendedCategoryCandidate({controller: known.length ? known : alternatives}, "controller");
      rows[controllerIndex] = replacement
        ? {...selectedController, product: replacement.product, ready: true, missingReason: null}
        : {...selectedController, product: null, ready: false, quantity: 1,
          missingReason: "pv_nominal_review", installedPvWp: review.actualWp, nominalPvWp: review.nominalWp};
    }
  }

  // When both the exact EcoFlow panel and a verified Victron MPPT model
  // have electrical source evidence, try an actual series/parallel layout.
  // A missing controller limit must NEVER be represented as proof of a
  // cold-weather-safe PV string. Preserve other purchasable rows if manual
  // review is needed for the regulator.
  const purchasedPanel = rows.find((row) => row.category === "solar_panel" && row.ready);
  const mpptIndex = rows.findIndex((row) => row.category === "controller" && row.ready);
  if (purchasedPanel && mpptIndex >= 0) {
    const selected = rows[mpptIndex];
    const electrical = reviewCaravanPvString(purchasedPanel, selected.product, setup?.systemVoltage);
    if (electrical?.status === "within_reviewed_limits") {
      rows[mpptIndex] = {...selected, pvWiringReview: electrical};
    } else if (electrical?.status === "manual_review") {
      const other = (recommendations.controller || []).filter((item) =>
        isRecommendationEligible(item) && item.product?.available === true
        && hasBuyableProductLink(item.product));
      const replacement = other.find((item) =>
        reviewCaravanPvString(purchasedPanel, item.product, setup?.systemVoltage)?.status
          === "within_reviewed_limits");
      rows[mpptIndex] = replacement
        ? {...selected, product: replacement.product,
          pvWiringReview: reviewCaravanPvString(purchasedPanel, replacement.product, setup?.systemVoltage)}
        : {...selected, product: null, ready: false, quantity: 1,
          missingReason: "pv_electrical_review", installedPvWp: electrical.actualWp,
          pvElectricalIssue: electrical.reason};
    }
  }

  // Re-check the actual battery, including when a partial plan has no
  // recommended package or stock fallback changes the chosen battery.
  const actualBattery=rows.find(row=>row.category==="battery"&&row.ready)?.product;
  const shoreIndex=rows.findIndex(row=>row.category==="shore_charger"&&row.ready);
  if(actualBattery&&shoreIndex>=0&&["cs","sk","pl"].includes(locale)){
    const selected=rows[shoreIndex];
    const review=reviewShoreBatteryCapacity(actualBattery,selected.product);
    if(review?.status==="manual_review"){
      const alternatives=(recommendations.shore_charger||[]).filter(item=>
        isRecommendationEligible(item)&&item.product?.available===true&&hasBuyableProductLink(item.product));
      const replacement=replaceReviewedShoreMismatch(alternatives,{product:selected.product},actualBattery,
        eligible=>selectRecommendedCategoryCandidate({shore_charger:eligible},"shore_charger"));
      rows[shoreIndex]=replacement
        ? {...selected,product:replacement.product,shoreCapacityReview:reviewShoreBatteryCapacity(actualBattery,replacement.product)}
        : {...selected,product:null,ready:false,quantity:1,missingReason:"shore_capacity_review",shoreCapacityReview:review};
    }else if(review)rows[shoreIndex]={...selected,shoreCapacityReview:review};
  }
  let concurrentChargeReview = ["cs","sk","pl"].includes(locale) ? reviewConcurrentCharging(rows) : null;
  if(!coverage.manualDesignCharging?.length){
    const alternative=chargeCompatibleBattery(rows,recommendations,setup,concurrentChargeReview);
    if(alternative){
      rows.splice(0,rows.length,...alternative.rows);
      concurrentChargeReview=alternative.review;
    }
  }
  const available = rows.filter((row) => row.ready).length;
  const manualDesign = Boolean(coverage.manualDesignCharging?.length) || concurrentChargeReview?.status==="over_max";
  const complete = rows.length > 0 && available === rows.length && !manualDesign;
  return {
    rows,
    systemVoltage: setup?.systemVoltage ?? null,
    // Pass the actual requested inverter load to economy/reserve basket safety.
    inverterWatts: setup?.inverterWatts ?? null,
    readyCount: available,
    requiredCount: rows.length,
    complete,
    manualDesign,
    concurrentChargeReview,
    status: complete ? "complete" : available ? "partial" : "unavailable",
  };
}
