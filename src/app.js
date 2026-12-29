import { concurrentChargeReviewMarkup } from "./caravan-concurrent-charge-review.js?v=20261127-chargesum3-pqdual1";
import { dcdcValueNote } from "./reviewed-dcdc-value-profiles.js?v=20261127-dcdcvalue1";
import { shoreVariantNote } from "./carbest-shore-profiles.js?v=20261127-carbest1";
import { scrollToCaravanStep } from "./caravan-result-scroll.js?v=20261122-result-scroll1";
import { APPLIANCES } from "./catalog.js?v=20260823-custom1";
import { renderDcLoadVoltageNotice } from "./dc-voltage-help.js";
import { calculateSetup } from "./engine.js?v=20261119-voltage-dc-load1";
import { recommendProducts } from "./products.js?v=20261122-legacy70a-dpsi1-pq200a1-24vhigh1-pq100a1-pqstdheat1-cz1-value1-carbest1-dcdcvalue1-pq320proof1-monitor1-expansion1-caratec1-pqdual1";
import { buildResultShareText, copyText } from "./share.js?v=20260822-url1";
import { buildSetupUrl, decodeSetupQuery } from "./setup-url.js?v=20261023-safe-loads1";
import { calculateBatteryCablePlan, calculateDcCablePlan } from "./wiring.js?v=20260824-dcdccable1";
import { buildSystemDiagram } from "./system-diagram.js?v=20261119-diagram-dc-ac2";
import { calculateChargingPlan } from "./charging.js?v=20261117-charging-reason1";
import { chargingDecisionExplanation } from "./charging-decision-copy.js?v=20261117-charging-reason1";
import { calculateRoofFit } from "./roof.js?v=20260822-roof1";
import { buildInstallationPlan } from "./installation.js?v=20261117-installation-safety1";
import { buildProductPackages } from "./packages.js?v=20261121-partial-buyer1-stockvalue1-shorepair1-pq320proof1-caratec1-pqdual1";
import { featuredCaravanBasketBudgetMarkup } from "./caravan-featured-basket-budget.js?v=20261122-merchant-preview1";
import { buildCaravanBuyerChecklist } from "./caravan-buyer-checklist.js?v=20261122-mppt-cz1-stockvalue1-shorepair1-chargesum3-pq320proof1-caratec1-pqdual1";
import { purchaseReadyCaravanPackages } from "./caravan-package-readiness.js?v=20261122-legacy70a-24vhigh1-pq100a1-pqstdheat1-cz1-shorepair1-chargesum3-pq320proof1-caratec1-pqdual1";
import { caravanBasketPriceMarkup, caravanLinePrice, formatCaravanPrice } from "./caravan-basket-pricing.js?v=20261121-merchant1";
import { productCardPriceDetails, visibleRecommendationsForPackages } from "./recommendation-display.js?v=20261121-stock-aligned1";
import { czechProductPrice, czechPackagePrice, featuredCzechProducts } from "./cz-offer-presentation.js?v=20261121-stock-aligned1";
import { assessRecommendationCoverage } from "./recommendation-coverage.js?v=20261117-manual-charge1";
import { merchantPurchaseCta } from "./purchase-cta.js";
import { czechProductRequirement, czechProductDecisionFacts, czechPackageFitSummary, czechInverterVariantNote } from "./product-decision-facts.js?v=20261122-legacy70a-bmslabels1-24vhigh1-pq100a1-pqstdheat1-cz1-pq320proof1-caratec1-pqdual1";
import { calculatePowerStationProfile } from "./power-station.js?v=20260825-1";
import { mountUsageProfiles } from "./usage-profiles.js?v=20260827-1";
import { buildPlainLanguageVerdict } from "./verdict.js?v=20260827-1";
import { mountExistingSetupCheck } from "./existing-setup.js?v=20260827-2";
import { decorateAwinAffiliateUrl } from "./awin-attribution.js?v=20261122-builder-source1";
import { bindAffiliateImpressionTracking, trackAffiliateClick, trackAffiliateImpressions } from "./affiliate-analytics.js?v=20261108-viewport1";
import { bindBuilderResultInvalidation } from "./builder-result-freshness.js";
import { settledBuilderCatalogPayloads, currentBuilderPurchaseProducts, buildBuilderOfferEvidence, bindBuilderOfferClickGuard, showExpiredBuilderOfferNotice } from "./builder-offer-click-guard.js?v=20261118-hero-guard1-render1-partial1-retirement1";

const form = document.querySelector("#setup-form");
const applianceGrid = document.querySelector("#appliance-grid");
const selectedCount = document.querySelector("#selected-count");
const liveConsumption = document.querySelector("#live-consumption");
const applianceError = document.querySelector("#appliance-error");
const calculatorError = document.querySelector("#calculator-error");
let currentStep = 1;
let latestResult = null;
let latestShareUrl = "https://mypowersetup.com/#kalkulator";
let productCatalog = [];
let productCatalogUpdatedAt = null;
let productCatalogSources = {};
let productOfferEvidence = new Map();
let calculatorStarted = false;
const invalidateStaleResult = bindBuilderResultInvalidation({
  form,
  resultStep: form.querySelector('.form-step[data-step="3"]'),
  hasResult: () => Boolean(latestResult),
  onInvalidate: () => {
    latestResult = null;
    latestShareUrl = `${window.location.origin}${window.location.pathname}#kalkulator`;
    history.replaceState({}, "", `${window.location.pathname}#kalkulator`);
    setShareStatus("");
    document.querySelector('.step[data-step-target="3"]').disabled = true;
  },
});
const trackVisibleProductChoices = bindAffiliateImpressionTracking(document.querySelector(".form-step.result-step"), trackEvent);
bindBuilderOfferClickGuard({
  documentRoot: document,
  getEvidence: () => productOfferEvidence,
  onBlocked: (sourceLink) => showExpiredBuilderOfferNotice({
    documentRoot: document,
    sourceLink,
    message: "Nabídka už nemá aktuální produktové podklady. Před otevřením obchodu načtěte čerstvý katalog.",
    refreshLabel: "Načíst aktuální nabídky",
    reload: () => window.location.reload(),
  }),
});

renderAppliances();
mountUsageProfiles({
  locale: "cs",
  form,
  applianceGrid,
  appliances: APPLIANCES,
  onChange: () => { updateLiveSummary(); invalidateStaleResult(); },
  onSelect: (profile) => {
    trackCalculatorStarted("usage_profile");
    trackEvent("usage_profile_selected", { profile });
  },
});
const existingSetupCheck = mountExistingSetupCheck({
  target: document.querySelector("#existing-setup-check"),
  locale: "cs",
  getResult: () => latestResult,
  hasProductCategory: (category) => Boolean(document.querySelector(`[data-product-category="${category}"]`)),
  onUpgradeOpen: (category) => trackEvent("existing_setup_upgrade_opened", { category }),
  onAssessed: (assessment) => trackEvent("existing_setup_assessed", { bottleneck: assessment.primaryBottleneck || "none" })
});
bindChoiceCards();
bindNavigation();
bindResultSharing();
loadProductCatalog().then(restoreSetupFromUrl);
document.querySelector("#year").textContent = new Date().getFullYear();

async function loadProductCatalog() {
  try {
    const payloads = await settledBuilderCatalogPayloads([
      fetch("/data/products.json", { cache: "no-store" }),
      fetch("/data/products-ampul-cz.json", { cache: "no-store" })
    ]);
    productCatalog = payloads.flatMap((payload) => Array.isArray(payload.products) ? payload.products : []);
    productOfferEvidence = buildBuilderOfferEvidence(payloads);
    productCatalogUpdatedAt = payloads.map((payload) => payload.updatedAt || payload.generatedAt).filter(Boolean).sort().at(-1) || null;
    productCatalogSources = Object.assign({}, ...payloads.map((payload) =>
      payload.sources && typeof payload.sources === "object" ? payload.sources : {}
    ));
  } catch {
    productCatalog = [];
    productOfferEvidence = new Map();
    productCatalogUpdatedAt = null;
    productCatalogSources = {};
  }
}

function renderAppliances() {
  applianceGrid.innerHTML = APPLIANCES.map((appliance) => `
    <article class="appliance-card ${appliance.custom ? "is-custom" : ""}" data-appliance-card="${appliance.id}">
      <input id="appliance-${appliance.id}" type="checkbox" name="appliance" value="${appliance.id}" />
      <span class="appliance-icon" aria-hidden="true">${appliance.icon}</span>
      <label class="appliance-copy" for="appliance-${appliance.id}">
        <strong>${appliance.name}</strong>
        <small>${appliance.description}</small>
      </label>
      ${applianceControls(appliance)}
    </article>
  `).join("");

  applianceGrid.addEventListener("click", handleApplianceCardClick);
  applianceGrid.addEventListener("change", handleApplianceChange);
  applianceGrid.addEventListener("input", updateLiveSummary);
}

function applianceControls(appliance) {
  const common = `
    <label class="mini-field">
      <input type="number" min="0.01" max="24" step="0.05" value="${appliance.hours}" data-hours aria-label="Hodiny denně pro ${appliance.name}" /> h/den
    </label>
    <label class="mini-field">
      <input type="number" min="1" max="20" step="1" value="${appliance.quantity}" data-quantity aria-label="Počet kusů ${appliance.name}" /> ks
    </label>`;
  if (!appliance.custom) return `<span class="appliance-controls">${common}</span>`;
  return `<span class="appliance-controls custom-appliance-controls">
    <label class="mini-field custom-name-field"><input type="text" maxlength="60" value="Vlastní spotřebič" data-custom-name aria-label="Název vlastního spotřebiče" /></label>
    <label class="mini-field"><input type="number" min="1" max="10000" step="1" value="${appliance.watts}" data-watts aria-label="Příkon vlastního spotřebiče" /> W</label>
    ${common}
    <label class="mini-field custom-select-field"><select data-ac aria-label="Napájení vlastního spotřebiče"><option value="false">12/24 V DC</option><option value="true">230 V AC</option></select></label>
    <label class="mini-field custom-select-field"><select data-surge aria-label="Rozběh vlastního spotřebiče"><option value="1">Bez známé špičky</option><option value="2">Motor / kompresor · 2×</option></select></label>
  </span>`;
}

function handleApplianceCardClick(event) {
  const card = event.target.closest(".appliance-card");
  if (!card || event.target.closest("input, select, button, a, label")) return;
  const checkbox = card.querySelector('input[type="checkbox"][name="appliance"]');
  checkbox.checked = !checkbox.checked;
  checkbox.dispatchEvent(new Event("change", { bubbles: true }));
}

function bindChoiceCards() {
  document.querySelectorAll(".choice-card input").forEach((input) => {
    input.addEventListener("change", () => {
      document.querySelectorAll(`input[name="${input.name}"]`).forEach((peer) => {
        peer.closest(".choice-card").classList.toggle("is-selected", peer.checked);
      });
    });
  });
}

function bindNavigation() {
  document.querySelectorAll("[data-next]").forEach((button) => {
    button.addEventListener("click", () => {
      trackCalculatorStarted("next_button");
      showStep(currentStep + 1);
    });
  });
  document.querySelectorAll("[data-back]").forEach((button) => {
    button.addEventListener("click", () => showStep(currentStep - 1));
  });
  document.querySelector("#start-over").addEventListener("click", resetForm);
  form.addEventListener("input", () => trackCalculatorStarted("form_input"), { once: true });
  form.addEventListener("submit", handleSubmit);
  document.querySelector("#result-products-link").addEventListener("click", (event) => {
    trackEvent("product_recommendations_opened", {
      source: "result_next",
      result_next_variant: event.currentTarget?.dataset?.resultNextVariant || "product_matches",
    });
  });
  document.querySelector("#product-recommendations").addEventListener("click", (event) => {
    const summary = event.target.closest?.("summary");
    const details = summary?.parentElement;
    if (!details || details.open) return; // only intentional opening, not closing
    if (details.matches(".package-purchase-steps")) {
      trackEvent("package_variant_opened", {
        source: "package_disclosure",
        variant_id: details.dataset.packageDisclosure,
        item_count: Number(details.dataset.itemCount || 0),
        price_known: details.dataset.priceKnown === "true",
      });
    } else if (details.matches(".product-comparison-details")) {
      trackEvent("product_comparison_opened", { source: "product_comparison" });
    }
  });
}

function bindResultSharing() {
  document.querySelector("#result-share").addEventListener("click", shareResult);
  document.querySelector("#result-copy").addEventListener("click", () => copyResult("result_copied"));
  document.querySelector("#result-print").addEventListener("click", printResult);
}

function printResult() {
  if (!latestResult) return;
  trackEvent("result_print_requested");
  window.print();
}

function setShareStatus(message) {
  document.querySelector("#result-share-status").textContent = message;
}

async function copyResult(eventName) {
  if (!latestResult) return;
  const copied = await copyText(buildResultShareText(latestResult, "cs", latestShareUrl));
  setShareStatus(copied
    ? "Souhrn byl zkopírován do schránky."
    : "Kopírování se nepodařilo. Označte prosím výsledek ručně.");
  trackEvent(eventName, { success: copied });
}

async function shareResult() {
  if (!latestResult) return;
  if (typeof navigator.share !== "function") {
    await copyResult("result_share_fallback");
    return;
  }

  try {
    await navigator.share({
      title: "MyPowerSetup — návrh sestavy",
      text: buildResultShareText(latestResult, "cs", latestShareUrl)
    });
    setShareStatus("Výsledek byl připraven ke sdílení.");
    trackEvent("result_shared", { method: "native" });
  } catch (error) {
    if (error?.name !== "AbortError") await copyResult("result_share_fallback");
  }
}

function handleApplianceChange(event) {
  const checkbox = event.target.closest('input[type="checkbox"][name="appliance"]');
  if (checkbox) {
    checkbox.closest(".appliance-card").classList.toggle("is-selected", checkbox.checked);
    applianceError.hidden = true;
  }
  updateLiveSummary();
}

function getSelectedAppliances() {
  return APPLIANCES.map((appliance) => {
    const card = document.querySelector(`[data-appliance-card="${appliance.id}"]`);
    return {
      ...appliance,
      selected: card.querySelector('input[type="checkbox"]').checked,
      name: card.querySelector("[data-custom-name]")?.value.trim() || appliance.name,
      watts: Number(card.querySelector("[data-watts]")?.value ?? appliance.watts),
      hours: Number(card.querySelector("[data-hours]").value),
      quantity: Number(card.querySelector("[data-quantity]").value),
      ac: card.querySelector("[data-ac]")?.value === "true" || (!appliance.custom && appliance.ac),
      surge: Number(card.querySelector("[data-surge]")?.value ?? appliance.surge)
    };
  });
}

function updateLiveSummary() {
  const selected = getSelectedAppliances().filter((item) => item.selected);
  const total = selected.reduce((sum, item) => {
    const value = item.watts * item.hours * item.quantity;
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);
  selectedCount.textContent = selected.length;
  liveConsumption.textContent = formatEnergy(total);
}

function handleSubmit(event) {
  event.preventDefault();
  trackCalculatorStarted("submit");
  calculatorError.hidden = true;
  const appliances = getSelectedAppliances();
  if (!appliances.some((item) => item.selected)) {
    applianceError.textContent = "Vyberte alespoň jeden spotřebič.";
    applianceError.hidden = false;
    applianceError.scrollIntoView({ behavior: "smooth", block: "center" });
    trackEvent("calculation_failed", { reason: "no_appliance" });
    return;
  }
  const invalidAppliance = appliances.find((item) => item.selected && (
    !item.name || !Number.isFinite(item.watts) || item.watts < 1 || item.watts > 10000
    || !Number.isFinite(item.hours) || item.hours < 0.01 || item.hours > 24
    || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20
  ));
  if (invalidAppliance) {
    applianceError.textContent = "U vybraných spotřebičů zkontrolujte název, příkon, dobu používání a počet kusů.";
    applianceError.hidden = false;
    applianceError.scrollIntoView({ behavior: "smooth", block: "center" });
    trackEvent("calculation_failed", { reason: "invalid_appliance" });
    return;
  }

  try {
    const data = new FormData(form);
    latestResult = calculateSetup({
      appliances,
      autonomyDays: data.get("autonomyDays"),
      season: data.get("season"),
      batteryType: data.get("batteryType"),
      systemVoltage: data.get("systemVoltage")
    });
    latestResult.wiring = calculateBatteryCablePlan({
      inverterWatts: latestResult.inverterWatts,
      systemVoltage: latestResult.systemVoltage,
      oneWayLengthMeters: data.get("inverterCableLength")
    });
    latestResult.charging = calculateChargingPlan({
      dailyWh: latestResult.dailyWh,
      batteryAh: latestResult.batteryAh,
      batteryType: latestResult.batteryType,
      systemVoltage: latestResult.systemVoltage,
      starterVoltage: data.get("starterVoltage"),
      driveHoursPerDay: data.get("driveHoursPerDay"),
      shoreChargeHours: data.get("shoreChargeHours")
    });
    if (latestResult.charging?.dcDc?.enabled) {
      latestResult.charging.dcDc.inputWiring = calculateDcCablePlan({
        currentAmps: latestResult.charging.dcDc.estimatedInputCurrentAmps,
        voltage: latestResult.charging.starterVoltage,
        oneWayLengthMeters: data.get("dcDcInputCableLength")
      });
    }
    latestResult.roof = calculateRoofFit({
      solarWatts: latestResult.solarWatts,
      availableLengthMeters: data.get("roofLength"),
      availableWidthMeters: data.get("roofWidth")
    });
    latestShareUrl = buildSetupUrl({
      appliances,
      autonomyDays: data.get("autonomyDays"),
      season: data.get("season"),
      batteryType: data.get("batteryType"),
      systemVoltage: data.get("systemVoltage"),
      inverterCableLength: data.get("inverterCableLength"),
      driveHoursPerDay: data.get("driveHoursPerDay"),
      starterVoltage: data.get("starterVoltage"),
      dcDcInputCableLength: data.get("dcDcInputCableLength"),
      shoreChargeHours: data.get("shoreChargeHours"),
      roofLength: data.get("roofLength"),
      roofWidth: data.get("roofWidth")
    }, "cs", window.location.origin);
    history.replaceState({}, "", latestShareUrl.replace(window.location.origin, ""));

    renderResult(latestResult);
    trackEvent("calculation_completed", {
      dailyWh: latestResult.dailyWh,
      batteryAh: latestResult.batteryAh,
      solarWatts: latestResult.solarWatts,
      systemVoltage: latestResult.systemVoltage,
      applianceCount: appliances.filter((item) => item.selected).length,
      hasCustomAppliance: appliances.some((item) => item.selected && item.custom),
      batteryType: latestResult.batteryType,
      season: data.get("season"),
      hasDcDc: Boolean(latestResult.charging?.dcDc?.enabled),
      hasShoreCharging: Boolean(latestResult.charging?.shore?.enabled)
    });
    showStep(3);
  } catch (error) {
    // A failed/partial render must never leave a shareable or purchasable stale result.
    invalidateStaleResult();
    console.error("Výpočet sestavy selhal", error);
    calculatorError.textContent = error?.message === "ROOF_DIMENSIONS_INCOMPLETE"
      ? "Pro kontrolu střechy vyplňte délku i šířku volného obdélníku, nebo nechte obě pole prázdná."
      : error?.message === "ROOF_DIMENSIONS_INVALID"
        ? "Rozměry volné plochy střechy jsou mimo podporovaný rozsah."
        : "Výpočet se nepodařilo zobrazit. Obnovte prosím stránku a zkuste to znovu.";
    calculatorError.hidden = false;
    calculatorError.scrollIntoView({ behavior: "smooth", block: "center" });
    trackEvent("calculation_failed", {
      reason: error?.message === "ROOF_DIMENSIONS_INCOMPLETE"
        ? "roof_incomplete"
        : error?.message === "ROOF_DIMENSIONS_INVALID" ? "roof_invalid" : "unexpected"
    });
  }
}

function trackCalculatorStarted(source) {
  if (calculatorStarted) return;
  calculatorStarted = trackEvent("calculator_started", { source });
}

function renderResult(result) {
  existingSetupCheck.setResult(result);
  document.querySelector("#print-generated-at").textContent =
    `Vytvořeno ${new Date().toLocaleDateString("cs-CZ")} · mypowersetup.com`;
  document.querySelector("#result-intro").textContent =
    `Pro odhadovanou spotřebu ${formatEnergy(result.dailyWh)} denně a ${result.autonomyDays} ${dayWord(result.autonomyDays)} autonomie.`;
  document.querySelector("#result-verdict").textContent = buildPlainLanguageVerdict(result, "cs");

  document.querySelector("#result-grid").innerHTML = [
    resultCard("Baterie", `${result.batteryAh} Ah`, `${formatEnergy(result.batteryWh)} · ${result.systemVoltage} V · ${result.batteryLabel}`, true),
    resultCard("Solární panely", `${result.solarWatts} Wp`, `${result.seasonLabel.toLowerCase()} · včetně rezervy`),
    resultCard("Čistý sinus měnič", result.inverterWatts ? `${result.inverterWatts} W` : "Není nutný", result.inverterWatts ? "pro vybrané 230V spotřebiče" : "všechny vybrané spotřebiče jsou DC"),
    resultCard("MPPT regulátor", `${result.controllerAmps} A`, `pro ${result.systemVoltage}V systém`)
  ].join("");

  document.querySelector("#result-reasons").innerHTML = [
    explanationCard("Baterie", `${formatEnergy(result.dailyWh)} × ${result.autonomyDays} ${dayWord(result.autonomyDays)}`, `Po započtení ${result.assumptions.batteryMarginPercent}% rezervy a ${result.assumptions.usableDepthPercent}% využitelné kapacity vychází ${formatEnergy(result.batteryWh)}.`),
    explanationCard("Solár", `${formatEnergy(result.dailyWh)} ÷ ${formatNumber(result.calculation.peakSunHours)} slunečních hodin`, `Po systémových ztrátách a rezervě zaokrouhlujeme nahoru na ${result.solarWatts} Wp.`),
    explanationCard("Napětí", `${result.systemVoltage}V systém`, result.calculation.automaticVoltage === result.systemVoltage ? "Automatická volba podle velikosti baterie a výkonu měniče." : `Ruční volba; automatický návrh by použil ${result.calculation.automaticVoltage} V.`),
    explanationCard("Měnič", result.inverterWatts ? `${result.inverterWatts} W` : "Není potřeba", result.inverterWatts ? `Porovnáváme souběžný AC odběr přibližně ${Math.round(result.calculation.estimatedConcurrentWatts)} W a rozběhovou špičku ${Math.round(result.calculation.largestStartWatts)} W.` : "Mezi vybranými zařízeními není 230V spotřebič."),
    ...(result.wiring ? [explanationCard(
      "Kabel baterie–měnič",
      result.wiring.recommendedCrossSectionMm2 ? `nejméně ${result.wiring.recommendedCrossSectionMm2} mm²` : "individuální návrh",
      `Pro délku ${formatNumber(result.wiring.oneWayLengthMeters)} m a návrhový proud ${result.wiring.designCurrentAmps} A vychází minimum pouze podle cíle úbytku do ${result.wiring.maxVoltageDropPercent} %. Finální průřez a pojistku vždy určete podle manuálu měniče, zatížitelnosti kabelu, teploty a způsobu uložení.`
    )] : [])
  ].join("");

  const largestWh = Math.max(...result.applianceRows.map((item) => item.dailyWh));
  document.querySelector("#consumption-breakdown").innerHTML = result.applianceRows
    .sort((a, b) => b.dailyWh - a.dailyWh)
    .map((item) => `
      <div class="breakdown-row">
        <div class="breakdown-label"><span>${escapeHtml(item.name)}</span><strong>${formatEnergy(item.dailyWh)}</strong></div>
        <div class="breakdown-bar"><i style="width:${Math.max(5, (item.dailyWh / largestWh) * 100)}%"></i></div>
      </div>
    `).join("");

  const checks = [
    ...result.warnings.map((text) => ({ text, warning: true })),
    { text: "Porovnejte vstupní příkony s výrobními štítky svých spotřebičů." },
    { text: "Ověřte rozběhové špičky, kabeláž, jištění, BMS a podmínky montáže." },
    { text: "Pojistka chrání kabel: její DC napětí, vypínací schopnost, typ a proud musí odpovídat manuálu zařízení i skutečné instalaci." },
    { text: "U panelů a MPPT samostatně ověřte Voc a Isc při nejnižší očekávané teplotě." }
  ];
  document.querySelector("#result-notes").innerHTML = checks
    .map(({ text, warning }) => `<li class="${warning ? "is-warning" : ""}">${escapeHtml(text)}</li>`)
    .join("");

  document.querySelector("#system-diagram").innerHTML = buildSystemDiagram(result, "cs");
  renderChargingPlan(result.charging, result.systemVoltage);
  renderRoofFit(result.roof);
  renderInstallationPlan(result);
  renderPowerStationComparison(result);

  renderProductRecommendations(result);
}

function renderPowerStationComparison(result) {
  const profile = calculatePowerStationProfile(result);
  const target = document.querySelector("#power-station-profile");
  const verdict = {
    compact: ["Kompaktní power station dává smysl k porovnání", "Výsledek se vejde do běžné přenosné kategorie. Rozhodují ale konkrétní výstupy, konektory a způsob dobíjení."],
    large: ["Porovnávejte velkou nebo rozšiřitelnou power station", "Požadavky jsou vyšší; pečlivě ověřte hmotnost, rozšíření baterie, solární vstup a trvalý výkon."],
    individual: ["Vestavná sestava bude obvykle vhodnější", "Potřebná kapacita nebo výkon přesahují běžnou přenosnou kategorii. Power station může vyžadovat rozšiřující baterie či individuální návrh."]
  }[profile.profile];
  target.innerHTML = [
    powerStationCard("Orientační závěr", verdict[0], verdict[1]),
    powerStationCard("Minimální jmenovitá kapacita", `${profile.capacityWh} Wh`, `Počítáme s ${profile.assumptions.capacityReservePercent}% rezervou a pouze ${profile.assumptions.usableRatioPercent}% využitím jmenovité kapacity.`),
    powerStationCard("Trvalý AC výstup", profile.acOutputWatts ? `alespoň ${profile.acOutputWatts} W` : "Není nutný", profile.acOutputWatts ? "Ověřte také krátkodobý rozběhový výkon konkrétního modelu." : "Vybrané spotřebiče nevyžadují 230 V."),
    powerStationCard("Solární vstup", `alespoň ${profile.solarInputWatts} W`, "Pro využití navrženého pole. Ověřte také povolené napětí Voc, proud a konektory."),
    powerStationCard("12V DC výstup", profile.dcContinuousWatts ? `nejméně ${profile.dcOutputAmpsAt12V} A` : "Bez DC požadavku", profile.dcContinuousWatts ? `Součet zadaných DC příkonů je ${Math.round(profile.dcContinuousWatts)} W; ověřte regulovaný výstup a souběh zásuvek.` : "Ve výběru není DC spotřebič.")
  ].join("");
}

function powerStationCard(label, value, description) {
  return `<article class="charging-card"><span>${label}</span><strong>${value}</strong><p>${description}</p></article>`;
}

function renderInstallationPlan(result) {
  const target = document.querySelector("#installation-plan");
  target.innerHTML = buildInstallationPlan(result, "cs").map((circuit, index) => `
    <article class="installation-card">
      <span>${String(index + 1).padStart(2, "0")}</span>
      <div><strong>${escapeHtml(circuit.label)}</strong><p>${escapeHtml(circuit.detail)}</p></div>
    </article>
  `).join("");
}

function renderRoofFit(roof) {
  const target = document.querySelector("#roof-fit");
  if (!roof?.checked) {
    target.innerHTML = '<article class="roof-fit-card is-unchecked"><strong>Kontrola není zapnutá</strong><p>V pokročilém nastavení doplňte délku a šířku největšího volného obdélníku na střeše.</p></article>';
    return;
  }
  const status = roof.fits ? "Referenční sestava se geometricky vejde" : "Referenční sestava se do zadané plochy nevejde";
  const detail = `${roof.requiredQuantity}× ${roof.referencePanelWatts} Wp · panel ${formatNumber(roof.referencePanelLengthMeters)} × ${formatNumber(roof.referencePanelWidthMeters)} m · celkem ${roof.installedWatts} Wp`;
  const capacity = `Do obdélníku ${formatNumber(roof.availableLengthMeters)} × ${formatNumber(roof.availableWidthMeters)} m vychází při jednotné orientaci nejvýše ${roof.capacity} ks.`;
  target.innerHTML = `<article class="roof-fit-card ${roof.fits ? "is-fit" : "is-warning"}"><strong>${status}</strong><p>${detail}</p><small>${capacity} Nezapočítáváme montážní mezery, držáky, stínění ani servisní přístup.</small></article>`;
}

function renderChargingPlan(plan, systemVoltage) {
  const target = document.querySelector("#charging-options");
  if (!plan) {
    target.innerHTML = "";
    return;
  }
  const inputEstimate = plan.dcDc.enabled && plan.dcDc.estimatedInputCurrentAmps
    ? ` Orientační odběr ze ${plan.starterVoltage}V startovací soustavy při uvažovaném výstupním proudu je přibližně ${plan.dcDc.estimatedInputCurrentAmps} A; při individuálním návrhu je nutné jej ověřit.`
    : "";
  const dcDcVoltageCheck = systemVoltage === 24
    ? " Pro 24V nástavbovou baterii musí nabíječka výslovně podporovat převod ze startovací soustavy na 24 V."
    : "";
  const dcDcCable = plan.dcDc.inputWiring
    ? plan.dcDc.inputWiring.recommendedCrossSectionMm2
      ? ` Pro zadanou délku ${formatNumber(plan.dcDc.inputWiring.oneWayLengthMeters)} m vychází nejméně ${plan.dcDc.inputWiring.recommendedCrossSectionMm2} mm² pouze podle cíle úbytku do ${plan.dcDc.inputWiring.maxVoltageDropPercent} %.`
      : ` Pro zadanou délku ${formatNumber(plan.dcDc.inputWiring.oneWayLengthMeters)} m je nutný individuální návrh přívodu; výpočet podle úbytku překračuje 120 mm².`
    : "";
  target.innerHTML = [
    chargingCard("DC–DC z alternátoru", plan.dcDc, `Vstup ${plan.starterVoltage} V, výstup pro ${systemVoltage}V baterii.${inputEstimate}${dcDcCable} Jde o návrhový odhad při 90% účinnosti, nikoli náhradu údajů výrobce. Průřez může být nutné zvětšit podle proudové zatížitelnosti, teploty, uložení, svorek a manuálu; pojistku tento výpočet neurčuje. Ověřte volnou kapacitu alternátoru, skutečný maximální vstupní proud, kabeláž, jištění a podporu chytrého alternátoru.${dcDcVoltageCheck}`),
    chargingCard("Nabíječka z 230 V", plan.shore, `Výstup pro ${systemVoltage}V baterii. Nabíjecí profil, teplotní kompenzace a maximální proud musí povolit výrobce baterie a BMS.`)
  ].join("");
}

function chargingCard(label, option, check) {
  if (!option.enabled) return `<article class="charging-card is-disabled"><span>${label}</span><strong>Vypnuto</strong><p>Pro tento zdroj jste nastavili 0 hodin.</p></article>`;
  const value = option.suggestedCurrentAmps ? `alespoň ${option.suggestedCurrentAmps} A` : "individuální návrh";
  const reason = chargingDecisionExplanation(option, "cs", formatNumber(option.hours));
  return `<article class="charging-card ${option.needsIndividualDesign ? "is-warning" : ""}"><span>${label}</span><strong>${value}</strong><p>${reason}</p><small>${check}</small></article>`;
}

function renderProductRecommendations(result) {
  const heading = document.querySelector("#product-heading");
  const intro = document.querySelector("#product-intro");
  const groups = document.querySelector("#recommendation-groups");
  const rankedRecommendations = recommendProducts(currentBuilderPurchaseProducts(productCatalog, productOfferEvidence), result, 24, productCatalogSources);
  const packages = buildProductPackages(rankedRecommendations, result);
  const coverage = assessRecommendationCoverage(rankedRecommendations, result, "cs");
  const buyerPlan = buildCaravanBuyerChecklist({
    coverage, packages, recommendations: rankedRecommendations, setup: result, locale: "cs",
  });
  // Keep the immediately visible products synchronized with actual buyable,
  // confirmed-stock basket items; technical rankings remain unchanged.
  const recommendations = visibleRecommendationsForPackages(rankedRecommendations, packages, 3, buyerPlan);
  const featured = featuredCzechProducts(recommendations, packages, 6, buyerPlan);
  const categoryLabels = {
    battery: "Baterie",
    solar_panel: "Solární panely",
    inverter: "Měniče",
    controller: "MPPT regulátory",
    dc_charger: "DC–DC nabíječky z alternátoru",
    shore_charger: "Nabíječky z 230 V"
  };
  const total = Object.values(recommendations).reduce((sum, items) => sum + items.length, 0);
  const categoryCount = Object.values(recommendations).filter((items) => items.length).length;
  renderCaravanBuyerChecklist(buyerPlan);
  const hasRecommendedPackage = purchaseReadyCaravanPackages(packages, buyerPlan).some(({ id }) => id === "recommended");
  trackEvent("product_coverage_calculated", {
    locale: "cs",
    required_categories: coverage.required.length,
    covered_categories: coverage.covered.length,
    missing_categories: coverage.missing.join(","),
  });
  const resultNext = document.querySelector("#result-next");
  resultNext.hidden = false;
  // Purchase CTA reflects confirmed-stock, checkout-ready BOM rows, not
  // the number of technical catalog matches (which may be unavailable).
  const readyToBuy = buyerPlan?.readyCount || 0;
  document.querySelector("#result-product-count").textContent = hasRecommendedPackage
    ? "Všechny potřebné produktové kategorie mají potvrzenou dostupnou nákupní možnost. Před objednáním ověřte parametry, sklad a dopravu u prodejce."
    : readyToBuy
      ? `K nákupu máme ověřeno ${readyToBuy} z ${buyerPlan.requiredCount} potřebných kategorií. Chybějící položky jsou označené v nákupním plánu.`
      : "Pro tento výpočet zatím nemáme skladově potvrzenou nákupní nabídku. Nákupní plán ukazuje požadované parametry chybějících součástí.";
  const resultProductsLink = document.querySelector("#result-products-link");
  // The checklist is useful even without a single eligible merchant offer.
  resultProductsLink.hidden = !buyerPlan?.requiredCount;
  resultProductsLink.href = "#caravan-buyer-checklist";
  resultProductsLink.textContent = hasRecommendedPackage ? "Zobrazit doporučenou sestavu ↓"
    : readyToBuy ? `Otevřít nákupní plán (${readyToBuy}/${buyerPlan.requiredCount}) ↓`
    : "Zkontrolovat chybějící části ↓";
  resultProductsLink.dataset.resultNextVariant = hasRecommendedPackage ? "complete_package" : readyToBuy ? "partial_buyable_plan" : "requirements_only";
  const freshness = productCatalogUpdatedAt
    ? ` Produktová data byla načtena ${new Date(productCatalogUpdatedAt).toLocaleDateString("cs-CZ")}.`
    : "";
  const voltageNotice = renderDcLoadVoltageNotice(result.dcLoadVoltageWarning, "cs");
  document.querySelector("#featured-recommendations").innerHTML = voltageNotice + (featured.length
    ? `<section class="featured-picks" aria-labelledby="featured-picks-title"><div class="featured-picks-heading"><div><span class="step-kicker">Rovnou k ověřeným nabídkám</span><h5 id="featured-picks-title">Co doporučujeme k vašemu výpočtu</h5></div><span class="featured-picks-count">${featured.length} ${featured.length === 1 ? "produkt" : "produkty"}</span></div>${featuredCaravanBasketBudgetMarkup(buyerPlan, "cs", merchantLabel)}<div class="featured-picks-grid">${featured.map((item) => featuredProductCard(item)).join("")}</div><p class="featured-picks-note">Některé odkazy jsou partnerské a při nákupu můžeme získat provizi; technický výběr to nemění. Cenu v Kč uvádíme jen u nabídky v této měně. Parametry, sklad a dopravu vždy ověřte u prodejce.</p></section>`
    : "");

  if (total === 0) {
    document.querySelector("#package-variants").innerHTML = "";
    heading.textContent = "Momentálně bez ověřené nákupní nabídky";
    intro.textContent = "Produkty zveřejníme až po ověření jejich parametrů proti výsledku vaší sestavy. Nebudeme vás posílat na obecnou homepage ani označovat neověřený produkt za kompatibilní.";
    groups.innerHTML = buyerPlan?.requiredCount ? '<a class="button button-secondary" href="#caravan-buyer-checklist">Zobrazit požadované parametry ↓</a>' : "";
    trackAffiliateImpressions([], trackEvent);
    return;
  }

  heading.textContent = "Komponenty odpovídající vašemu výpočtu";
  intro.textContent = `Konkrétní produkty a odkazy na prodejce najdete hned níže. Nejprve ověřujeme technickou kompatibilitu, potom porovnáváme dostupné možnosti.${freshness}`;
  trackEvent("featured_recommendations_rendered", { locale: "cs", product_count: featured.length });
  renderProductPackages(purchaseReadyCaravanPackages(packages, buyerPlan), coverage);
  const coverageNotice = coverage.complete ? "" : `<p class="recommendation-coverage-note"><strong>Co katalog zatím nepokrývá:</strong> ${coverage.message}</p>`;
  const productGroups = Object.entries(recommendations)
    .filter(([, items]) => items.length)
    .map(([category, items]) => `
      <section class="product-group" id="product-group-${category}" data-product-category="${category}">
        <h5>${categoryLabels[category]}</h5>
        ${czechProductRequirement(category, result) ? `<p class="product-requirement">${escapeHtml(czechProductRequirement(category, result))}</p>` : ""}
        <div class="product-grid">
          ${items.map(({ product, reason, checks, verify }, index) => productCard(product, reason, checks, verify, index === 0 ? "recommended" : "alternative", result)).join("")}
        </div>
      </section>
    `).join("");
  groups.innerHTML = `${coverageNotice}<details class="product-comparison-details"><summary><span>Porovnat jednotlivé produkty</span><small>${total} ověřených shod v ${categoryCount} kategoriích</small></summary><div class="product-comparison-groups">${productGroups}</div></details>`;
  trackVisibleProductChoices();
}

function verifiedSmartSolarManualLink(product) {
  if (product?.merchant !== "vselektro" || !product?.verifiedAt) return "";
  const url = product?.specs?.chargingProfileEvidenceUrl;
  if (typeof url !== "string") return "";
  try {
    const manual = new URL(url);
    if (manual.protocol !== "https:" || manual.hostname !== "www.victronenergy.com"
      || !manual.pathname.startsWith("/media/pg/Manual_SmartSolar_MPPT_")) return "";
    return `<a class="caravan-manufacturer-proof" href="${escapeHtml(manual.href)}" target="_blank" rel="noopener noreferrer" data-manufacturer-charging-proof>Ověřit LiFePO₄ profil u výrobce</a>`;
  } catch { return ""; }
}

// The same verified model-specific warning accompanies every purchase CTA.
function czechInverterVariantMarkup(product) {
  const note = czechInverterVariantNote(product) || shoreVariantNote(product,"cs") || dcdcValueNote(product,"cs");
  return note ? `<small class="caravan-item-requirement" ${product.category==="dc_charger" ? "data-dcdc-reviewed-note" : product.category==="shore_charger" ? "data-shore-variant-selection" : "data-inverter-variant-selection"}>${escapeHtml(note)}</small>` : "";
}

function renderCaravanBuyerChecklist(plan) {
  const target = document.querySelector("#caravan-buyer-checklist");
  if (!target || !plan) return;
  const stateTitle = plan.complete
    ? "Váš nákupní plán: všechny produktové kategorie pokryté"
    : plan.status === "partial"
      ? "Váš nákupní plán: ověřené součásti a co ještě chybí"
      : "Nákupní plán: zatím bez ověřené produktové shody";
  const stateNote = plan.complete
    ? "Máme produktové shody pro každou vypočtenou kategorii. Jde o samostatné nákupy; kabeláž, jištění, montáž a konečnou kompatibilitu vždy ověřte s odborníkem."
    : "Toto není kompletní sestava. Nakoupit můžete jen ověřené položky níže; chybějící kategorie neobjednávejte naslepo. Kabeláž, jištění a montáž vyžadují samostatnou kontrolu.";
  const labels = {
    battery: "Baterie",
    solar_panel: "Solární panel",
    controller: "MPPT regulátor",
    inverter: "Měnič 230 V",
    dc_charger: "DC–DC nabíječka",
    shore_charger: "Nabíječka 230 V",
  };
  target.innerHTML = `<section class="caravan-buying-plan" data-buying-plan-state="${plan.status}" aria-labelledby="caravan-buying-plan-title">
    <div class="caravan-buying-plan-heading">
      <div><span class="step-kicker">Nákup podle skutečného výpočtu</span><h4 id="caravan-buying-plan-title">${stateTitle}</h4></div>
      <strong class="caravan-buying-plan-count">${plan.readyCount} z ${plan.requiredCount} ověřených kategorií</strong>
    </div>
    <p class="caravan-buying-plan-note">${stateNote}</p>
    ${concurrentChargeReviewMarkup(plan.concurrentChargeReview,"cs")}
    <ol class="caravan-buying-plan-rows">${plan.rows.map(({ category, product, ready, quantity, requirement, missingReason, installedPvWp, nominalPvWp, pvWiringReview, shoreCapacityReview }) => `<li data-buying-category="${escapeHtml(category)}" data-shopping-quantity="${ready ? quantity : 0}" class="${ready ? "is-ready" : "is-missing"}">
      <span class="caravan-buying-plan-mark" aria-hidden="true">${ready ? "✓" : "!"}</span>
      <div class="caravan-buying-plan-item"><strong>${escapeHtml(labels[category] || category)}</strong>
        <span>${ready ? `${quantity} ks · ${escapeHtml(product.name)}` : missingReason === "stock_unconfirmed" ? "Vhodný produkt existuje, ale skladovost není potvrzená — zatím nelze doporučit nákup" : missingReason === "shore_capacity_review" ? "Nabíječka nemá potvrzenou vhodnost pro skutečnou kapacitu vybrané baterie; zvolte jinou nabíječku nebo ověřte s odborníkem." : missingReason === "pv_nominal_review" ? "Vybraných " + installedPvWp + " Wp panelů přesahuje jmenovitý FV výkon dostupného MPPT (" + nominalPvWp + " Wp). Ověřte s výrobcem možné předimenzování a vstupní limity." : missingReason === "pv_electrical_review" ? "Pro tyto panely chybí potvrzené zapojení k dostupnému MPPT: zkontrolujte napětí Voc za mrazu, zkratový proud Isc, zapojení a rozběhové napětí." : "Chybí ověřený vhodný produkt — individuálně ověřte před nákupem"}</span>
        ${requirement ? `<small class="caravan-item-requirement">${escapeHtml(requirement)}</small>` : ""}
        ${ready ? czechInverterVariantMarkup(product) : ""}
        ${shoreCapacityReview?.status==="within_reviewed_range" ? `<small class="caravan-item-requirement" data-shore-capacity-review>Vybraná baterie ${shoreCapacityReview.actualAh} Ah je v doporučeném rozsahu nabíječky ${shoreCapacityReview.minAh}–${shoreCapacityReview.maxAh} Ah. Ověřte nabíjecí profil a BMS.</small>` : ""}
        ${pvWiringReview ? `<small class="caravan-item-requirement" data-pv-wiring-review>Kontrola výrobních limitů: ${pvWiringReview.series} panel(ů) v sérii × ${pvWiringReview.parallel} paralelní větev; Voc za ${pvWiringReview.coldAmbientC} °C přibližně ${pvWiringReview.coldVocV} V, Isc při ${pvWiringReview.hotCellC} °C přibližně ${pvWiringReview.hotIscA} A. Návrh neověřuje kabeláž, montáž ani skutečné teploty. <a href="${escapeHtml(pvWiringReview.manufacturerUrl)}" target="_blank" rel="noopener noreferrer" data-manufacturer-pv-proof>Specifikace ${escapeHtml(pvWiringReview.manufacturerName)}</a></small>` : ""}
      </div>
      ${ready ? `<a class="caravan-buying-plan-link" href="${escapeHtml(attributedAwinUrl(product, category, "recommended", "caravan-plan"))}" target="_blank" rel="sponsored noopener" data-affiliate-click data-source="caravan-plan" data-recommendation-role="recommended" data-product-id="${escapeHtml(product.id)}" data-merchant="${escapeHtml(product.merchant)}" data-category="${escapeHtml(category)}">${escapeHtml(merchantPurchaseCta("cs", merchantLabel(product.merchant)))}</a>` : ""}
      ${ready && category === "controller" ? verifiedSmartSolarManualLink(product) : ""}
       ${ready && caravanLinePrice({ready,product,quantity}, "cs") ? `<span class="caravan-line-amount">${escapeHtml(formatCaravanPrice(caravanLinePrice({ready,product,quantity}, "cs").amount, "CZK", "cs"))} za ${quantity} ks</span>` : ""}
    </li>`).join("")}</ol>
    ${plan.manualDesign ? '<p class="caravan-buying-plan-manual">Pozor: alespoň jeden způsob nabíjení potřebuje individuální návrh a není součástí potvrzené nákupní sestavy.</p>' : ""}
    ${caravanBasketPriceMarkup(plan, "cs", merchantLabel)}
    <p class="caravan-buying-plan-disclosure">Některé odkazy jsou partnerské. Ceny, dostupnost, konečnou kompatibilitu a dopravu zkontrolujte přímo u prodejce.</p>
  </section>`;
  trackEvent("caravan_buying_plan_rendered", {
    locale: "cs",
    state: plan.status,
    verified_categories: plan.readyCount,
    required_categories: plan.requiredCount,
  });
}

function renderProductPackages(variants, coverage) {
  const target = document.querySelector("#package-variants");
  const copy = {
    economy: ["Úsporná", "Cenově úspornější kompatibilní volba; ceny porovnáváme jen ve stejné měně."],
    recommended: ["Doporučená", "Vyvážená volba parametrů, dostupných údajů a ceny."],
    reserve: ["S větší rezervou", "Mírně vyšší technická rezerva, kde ji katalog nabízí."],
  };
  if (!variants.length) {
    target.innerHTML = "";
    return;
  }
  const stalePriceNote = Object.values(productCatalogSources).some((source) => source?.status === "stale")
    ? '<p class="catalog-source-note is-stale"><strong>Aktualizace cen:</strong> U jednoho obchodu používáme poslední úspěšně načtený feed. Aktuální cenu a dostupnost vždy potvrďte na stránce produktu.</p>'
    : "";
  const manualChargingNote = coverage?.manualDesignMessage
    ? `<p class="recommendation-coverage-note is-manual-design"><strong>Individuální návrh nabíjení:</strong> ${escapeHtml(coverage.manualDesignMessage)}</p>`
    : "";
  target.innerHTML = `<div class="package-intro"><strong>Začněte doporučenou variantou</strong><p>Doporučený nákupní seznam je otevřený rovnou. Pokud katalog nabízí další odlišné sestavy, můžete je rozbalit a porovnat. Totožné nákupní seznamy nezobrazujeme dvakrát. Všechny zobrazené varianty splňují vypočtený požadavek na komponenty. Každý odkaz vede na konkrétní produkt u prodejce, nejde o společný nákupní košík. Výpočet neobsahuje veškerý instalační materiál ani montáž.</p>${manualChargingNote}${stalePriceNote}</div><div class="package-grid">${variants.map((variant) => {
    const [label, description] = copy[variant.id];
    const isRecommended = variant.id === "recommended";
    const priceCzk = czechPackagePrice(variant);
    const pricesKnown = priceCzk !== null;
    const priceLabel = pricesKnown ? formatPrice(priceCzk, "CZK") : "Cenu sestavy ověřte u prodejců";
    const priceNote = pricesKnown
      ? "Orientační součet cen v Kč; doprava a montáž nejsou zahrnuté."
      : "Část cen není v Kč nebo není ověřena; celkovou cenu nezobrazujeme.";
    return `<article class="package-card ${isRecommended ? "is-recommended" : ""}"><span>${label}</span><small class="package-coverage">Pokrytí výpočtu: ${variant.items.length}/${variant.requiredCategoryCount} kategorií</small><p>${description}</p><b>${priceLabel}</b><small class="package-price-note">${priceNote}</small><details class="package-purchase-steps" data-package-disclosure="${escapeHtml(variant.id)}" data-item-count="${variant.items.length}" data-price-known="${pricesKnown}" ${isRecommended ? "open" : ""}><summary>Nákupní seznam · ${variant.items.length} ${variant.items.length === 1 ? "produkt" : variant.items.length < 5 ? "produkty" : "produktů"}</summary><p class="package-purchase-guidance">Postupujte podle pořadí položek; před objednáním ověřte dostupnost a parametry u prodejce.</p><ul>${variant.items.map(({ category, product }) => packageProductLink(category, product, variant.id)).join("")}</ul></details></article>`;
  }).join("")}</div>`;
  trackEvent("package_variants_rendered", {
    source: "result_packages",
    variant_count: variants.length,
    recommended_item_count: variants.find(({ id }) => id === "recommended")?.items.length || 0,
    priced_variant_count: variants.filter((variant) => czechPackagePrice(variant) !== null).length,
  });
}

function packageProductLink(category, product, packageId) {
  const quantity = product.recommendedQuantity || 1;
  const quantityLabel = quantity > 1 ? `${quantity} ks · ` : "";
  const itemPrice = czechProductPrice(product, quantity);
  const itemPriceLabel = itemPrice === null ? "" : `${formatPrice(itemPrice, "CZK")}${quantity > 1 ? " celkem" : ""} · `;
  const fitSummary = product.merchant === "vselektro" ? czechPackageFitSummary(product, latestResult) : null;
  return `<li><small>${packageCategoryLabel(category)}</small><strong>${escapeHtml(product.name)}</strong><span class="package-product-meta">${quantityLabel}${escapeHtml(itemPriceLabel)}${escapeHtml(merchantLabel(product.merchant))}</span>${fitSummary ? `<span class="package-product-decision">${escapeHtml(fitSummary)}</span>` : ""}${czechInverterVariantMarkup(product)}<a class="package-product-link" href="${escapeHtml(attributedAwinUrl(product, category, packageId === "economy" ? "budget" : packageId, "package"))}" target="_blank" rel="sponsored noopener" data-affiliate-click data-source="package" data-package-id="${escapeHtml(packageId)}" data-recommendation-role="${escapeHtml(packageId === "economy" ? "budget" : packageId)}" data-product-id="${escapeHtml(product.id)}" data-merchant="${escapeHtml(product.merchant)}" data-category="${escapeHtml(product.category)}">${escapeHtml(merchantPurchaseCta("cs", merchantLabel(product.merchant)))}</a></li>`;
}

function attributedAwinUrl(product, category, recommendationRole, source) {
  return decorateAwinAffiliateUrl(product?.affiliateUrl, { market: "cz", category, recommendationRole, source, buyerFlow: "caravan-builder" });
}

function packageCategoryLabel(category) {
  return ({ battery: "Baterie", solar_panel: "Solár", inverter: "Měnič", controller: "MPPT", dc_charger: "DC–DC nabíječka", shore_charger: "Nabíječka 230 V" })[category] || category;
}

function productCard(product, reason, checks, verify, recommendationRole, setup) {
  const decisionFacts = czechProductDecisionFacts(product, setup);
  const { quantity } = productCardPriceDetails(product);
  const unitPrice = czechProductPrice(product);
  const totalPrice = czechProductPrice(product, quantity);
  const priceLabel = quantity > 1
    ? `${quantity} ks · ${totalPrice === null ? "Cena u prodejce" : `${formatPrice(totalPrice, "CZK")} celkem`}`
    : unitPrice === null ? "Cena u prodejce" : formatPrice(unitPrice, "CZK");
  const unitPriceLabel = quantity > 1 && unitPrice !== null ? `${formatPrice(unitPrice, "CZK")} za kus · ` : "";
  const factsHtml = decisionFacts.length ? `<dl class="product-decision-facts">${decisionFacts.map(({ label, value }) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>` : "";
  const sourceIsStale = productCatalogSources[product.merchant]?.status === "stale";
  const sourceNote = sourceIsStale
    ? '<p class="product-source-status is-stale"><strong>Starší produktový feed:</strong> Parametry prošly kontrolou shody, ale cenu a dostupnost ověřte po prokliku.</p>'
    : "";
  return `
    <article class="product-card">
      ${product.imageUrl ? `<img src="${escapeHtml(product.imageUrl)}" alt="" loading="lazy" />` : ""}
      <div class="product-card-copy">
        <span class="product-recommendation-role is-${escapeHtml(recommendationRole)}">${recommendationRole === "recommended" ? "Doporučená volba" : "Kompatibilní alternativa"}</span>
        <span>${escapeHtml(product.brand || merchantLabel(product.merchant))} · ${escapeHtml(merchantLabel(product.merchant))}</span>
        <h6>${escapeHtml(product.name)}</h6>
        <p class="product-reason"><strong>Proč sedí:</strong> ${escapeHtml(reason)}</p>
        ${factsHtml}
        <ul class="product-checks">${checks.map((check) => `<li>${escapeHtml(check)}</li>`).join("")}</ul>
        <p class="product-verify"><strong>Před nákupem:</strong> ${escapeHtml(verify)}</p>
        ${sourceNote}
        ${czechInverterVariantMarkup(product)}
        <div class="product-card-action">
          <span class="product-price"><strong>${priceLabel}</strong><small>${unitPrice === null ? "Aktuální cenu ověřte u prodejce" : `${unitPriceLabel}${sourceIsStale ? "Cena z posledního úspěšného feedu" : "Cena z produktového feedu"}`}</small></span>
          <a href="${escapeHtml(attributedAwinUrl(product, product.category, recommendationRole, "product-card"))}" target="_blank" rel="sponsored noopener" data-affiliate-click data-source="product-card" data-recommendation-role="${escapeHtml(recommendationRole)}" data-product-id="${escapeHtml(product.id)}" data-merchant="${escapeHtml(product.merchant)}" data-category="${escapeHtml(product.category)}">${escapeHtml(merchantPurchaseCta("cs", merchantLabel(product.merchant)))}</a>
        </div>
      </div>
    </article>
  `;
}

function featuredProductCard({ product, category, reason }) {
  const quantity = product.recommendedQuantity || 1;
  const price = czechProductPrice(product, quantity);
  const merchant = merchantLabel(product.merchant);
  return `<article class="featured-pick-card" data-featured-category="${escapeHtml(category)}">
    ${product.imageUrl ? `<img src="${escapeHtml(product.imageUrl)}" alt="" loading="lazy" />` : '<span class="featured-pick-placeholder" aria-hidden="true">✓</span>'}
    <div class="featured-pick-copy"><span class="featured-pick-category">${escapeHtml(packageCategoryLabel(category))} · doporučená volba</span><h6>${escapeHtml(product.name)}</h6><p>${escapeHtml(reason || "Ověřená shoda s parametry vašeho výpočtu.")}</p><small>${escapeHtml(merchant)}${quantity > 1 ? ` · ${quantity} ks` : ""}</small></div>
    <div class="featured-pick-action"><strong>${price === null ? "Cena u prodejce" : formatPrice(price, "CZK")}</strong><a href="${escapeHtml(attributedAwinUrl(product, category, "recommended", "result-featured"))}" target="_blank" rel="sponsored noopener" data-affiliate-click data-source="result-featured" data-recommendation-role="recommended" data-product-id="${escapeHtml(product.id)}" data-merchant="${escapeHtml(product.merchant)}" data-category="${escapeHtml(category)}">${escapeHtml(merchantPurchaseCta("cs", merchant))}</a>${czechInverterVariantMarkup(product)}</div>
  </article>`;
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-affiliate-click]");
  if (!link) return;
  trackAffiliateClick(link, trackEvent);
});

function trackEvent(event, parameters = {}) {
  return Boolean(window.MyPowerSetupAnalytics?.track(event, parameters));
}

function formatPrice(price, currency = "CZK") {
  return currency === "CZK" && Number.isFinite(price) && price > 0
    ? new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(price)
    : "Cena u prodejce";
}

function merchantLabel(merchant) {
  return ({
    reslshop: "Reslshop.cz",
    svetkaravanu: "SvětKaravanů.cz",
    solarimport: "Solar-import.cz",
    batterycz: "Battery.cz",
    vselektro: "VšeElektro.eu",
    ampul_cz: "Ampul.eu",
    powerqueen_eu: "Power Queen EU"
  })[merchant] || merchant;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function resultCard(label, value, description, accent = false) {
  return `
    <article class="result-card ${accent ? "is-accent" : ""}">
      <span>${label}</span>
      <strong>${value}</strong>
      <small>${description}</small>
    </article>
  `;
}

function explanationCard(label, formula, explanation) {
  return `<article><span>${label}</span><strong>${formula}</strong><p>${explanation}</p></article>`;
}

function formatNumber(value) {
  return Number(value).toLocaleString("cs-CZ", { maximumFractionDigits: 1 });
}

function showStep(step) {
  currentStep = Math.max(1, Math.min(3, step === 3 && !latestResult ? 2 : step));
  document.querySelectorAll(".form-step").forEach((section) => {
    const isVisible = Number(section.dataset.step) === currentStep;
    section.hidden = !isVisible;
    section.classList.toggle("is-visible", isVisible);
  });

  document.querySelectorAll(".step").forEach((button, index) => {
    const buttonStep = index + 1;
    button.disabled = buttonStep > currentStep;
    button.classList.toggle("is-active", buttonStep === currentStep);
    button.classList.toggle("is-complete", buttonStep < currentStep);
  });

  if (currentStep > 1) {
    document.querySelector(`.step[data-step-target="${currentStep}"]`).disabled = false;
  }
  scrollToCaravanStep(currentStep);
}

function resetForm() {
  invalidateStaleResult();
  form.reset();
  calculatorStarted = false;
  document.querySelectorAll(".choice-card").forEach((card) => {
    const input = card.querySelector("input");
    card.classList.toggle("is-selected", input.checked);
  });
  document.querySelectorAll(".appliance-card").forEach((card) => card.classList.remove("is-selected"));
  document.querySelectorAll("[data-usage-profile]").forEach((button) => {
    button.classList.remove("is-selected");
    button.setAttribute("aria-pressed", "false");
  });
  latestResult = null;
  latestShareUrl = `${window.location.origin}/#kalkulator`;
  history.replaceState({}, "", "/#kalkulator");
  setShareStatus("");
  updateLiveSummary();
  showStep(1);
}

function restoreSetupFromUrl() {
  const config = decodeSetupQuery(window.location.search, APPLIANCES.map((item) => item.id));
  if (!config) return;

  config.appliances.forEach((saved) => {
    const card = document.querySelector(`[data-appliance-card="${saved.id}"]`);
    if (!card) return;
    card.querySelector('input[type="checkbox"]').checked = true;
    card.querySelector("[data-hours]").value = saved.hours;
    card.querySelector("[data-quantity]").value = saved.quantity;
    if (saved.id === "custom") {
      card.querySelector("[data-custom-name]").value = saved.name;
      card.querySelector("[data-watts]").value = saved.watts;
      card.querySelector("[data-ac]").value = String(saved.ac);
      card.querySelector("[data-surge]").value = String(saved.surge);
    }
    card.classList.add("is-selected");
  });
  for (const [name, value] of Object.entries({
    autonomyDays: config.autonomyDays,
    season: config.season,
    batteryType: config.batteryType,
    systemVoltage: config.systemVoltage,
    inverterCableLength: config.inverterCableLength,
    driveHoursPerDay: config.driveHoursPerDay,
    starterVoltage: config.starterVoltage,
    dcDcInputCableLength: config.dcDcInputCableLength,
    shoreChargeHours: config.shoreChargeHours,
    roofLength: config.roofLength,
    roofWidth: config.roofWidth
  })) {
    const input = form.elements.namedItem(name);
    if (input && value !== undefined && value !== null) input.value = value;
  }
  document.querySelectorAll(".choice-card").forEach((card) => {
    card.classList.toggle("is-selected", card.querySelector("input").checked);
  });
  updateLiveSummary();
  trackCalculatorStarted("shared_url");
  form.requestSubmit();
}

function formatEnergy(wh) {
  if (wh >= 1000) {
    return `${(wh / 1000).toLocaleString("cs-CZ", { maximumFractionDigits: 2 })} kWh`;
  }
  return `${Math.round(wh).toLocaleString("cs-CZ")} Wh`;
}

function dayWord(days) {
  if (days === 1) return "den";
  if (days >= 2 && days <= 4) return "dny";
  return "dnů";
}
