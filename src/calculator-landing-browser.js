import "./analytics.js";
import { buildCalculatorLandingAnalyticsParameters, rememberCalculatorAttribution } from "./calculator-attribution.js?v=20261127-fridge-estimate1";
import { calculateLanding } from "./calculator-landing.js?v=20261219-cz-voltage-wh1";
import { classifyCalculatorContinuation, classifyCalculatorSpecialistHandoff, getCalculatorCopy } from "./calculator-copy.js?v=20261127-fridge-estimate1";
import { invalidateCalculatedResult } from "./calculator-result-visibility.js";
import { applyCalculatorHandoffPrefill, buildCalculatorHandoffUrl, calculatorHandoffTarget } from "./calculator-handoff.js?v=20261219-cz-voltage-wh1";
import { mountMpptCalculatorBuyers } from "./mppt-calculator-offers-browser.js?v=20261227-hu-mppt1";
import { mountBatteryCalculatorBuyers } from "./battery-calculator-offers-browser.js?v=20261230-hu-powerqueen1";
import { mountInverterCalculatorBuyers } from "./inverter-calculator-offers-browser.js?v=20261129-inverter-card1";
import { mountSolarCalculatorBuyers } from "./solar-calculator-offers-browser.js?v=20261129-solar-card1-pl-slim1-roof1";

const root = document.querySelector("[data-calculator-landing]");

if (root) {
  const form = root.querySelector("[data-calculator-form]");
  const resultPanel = root.querySelector("[data-calculator-result]");
  const errorPanel = root.querySelector("[data-calculator-error]");
  // Keep a visible, localized explanation while hiding stale metrics and
  // outbound continuation links. No HTML duplication across 13 public routes.
  const staleNotice = document.createElement("p");
  staleNotice.className = "calculator-help";
  staleNotice.dataset.calculatorStale = "";
  staleNotice.setAttribute("role", "status");
  staleNotice.hidden = true;
  staleNotice.textContent = getCalculatorCopy(root.dataset.calculatorLocale || "cs").staleResult;
  errorPanel.insertAdjacentElement("afterend", staleNotice);
  const intent = root.dataset.calculatorIntent || "battery-capacity";
  const locale = root.dataset.calculatorLocale || "cs";
  const copy = getCalculatorCopy(locale);
  const runtimeGoal = intent === "battery-autonomy" ? root.querySelector("[data-runtime-goal]") : null;
  let runtimeSnapshot = null;
  const landingPath = window.location.pathname;
  const landingParameters = buildCalculatorLandingAnalyticsParameters({ sourcePath: landingPath, intent, locale });
  const mpptBuyers = intent === "mppt-sizing" && ["cs","sk","pl","hu"].includes(locale)
    ? mountMpptCalculatorBuyers(root) : null;
  const batteryBuyers = intent === "battery-capacity" && ["cs","sk","pl","hu"].includes(locale)
    ? mountBatteryCalculatorBuyers(root) : null;
  const inverterBuyers = intent === "inverter-sizing" && ["cs","sk","pl"].includes(locale)
    ? mountInverterCalculatorBuyers(root) : null;
  const solarBuyers = intent === "solar-sizing" && ["cs", "sk", "pl", "hu"].includes(locale)
    ? mountSolarCalculatorBuyers(root) : null;
  if (!landingParameters) throw new Error(`CALCULATOR_LANDING_ATTRIBUTION_MISMATCH:${landingPath}:${intent}:${locale}`);

  const formatNumber = new Intl.NumberFormat(copy.numberLocale, {
    maximumFractionDigits: 1,
  });
  const n = (value) => formatNumber.format(value);

  // Handoff URLs contain only validated, non-personal electrical inputs.
  // Never auto-submit: visitors can inspect and change the receiving form.
  const prefill = applyCalculatorHandoffPrefill({
    form, intent, locale, pathname: landingPath, search: window.location.search,
  });
  if (prefill) {
    const notice = document.createElement("p");
    notice.className = "calculator-help";
    notice.setAttribute("role", "status");
    const voltagePrefill = {cs:"Převzali jsme spotřebu, dny, napětí a chemii. Zkontrolujte je a spusťte výpočet; proudový limit baterie ověřte zvlášť.",sk:"Prevzali sme spotrebu, dni, napätie a typ batérie. Skontrolujte údaje a spustite výpočet; prúdový limit overte samostatne.",pl:"Przeniesiono zużycie, dni, napięcie i technologię. Sprawdź dane i oblicz ponownie; limit prądu zweryfikuj osobno."};
    const fridgeCapacityNote = {cs:"Převzali jsme celkovou denní spotřebu z kalkulačky lednice. Zvolte počet dní bez dobíjení, napětí a chemii baterie a spusťte výpočet. Napětí lednice se nepřenáší.",sk:"Prevzali sme celkovú dennú spotrebu z kalkulačky chladničky. Zvoľte počet dní bez dobíjania, napätie a typ batérie a spustite výpočet. Napätie chladničky sa neprenáša.",pl:"Przeniesiono całkowite dobowe zużycie z kalkulatora lodówki. Wybierz liczbę dni bez ładowania, napięcie i technologię akumulatora, a następnie oblicz. Napięcie lodówki nie jest przenoszone."};
    const fridgeSolarNote={cs:"Převzali jsme celkovou denní spotřebu z kalkulačky lednice. Zvolte sezónu, napětí a chemii baterie a spusťte výpočet. Napětí lednice se nepřenáší.",sk:"Prevzali sme celkovú dennú spotrebu z kalkulačky chladničky. Zvoľte sezónu, napätie a typ batérie a spustite výpočet. Napätie chladničky sa neprenáša.",pl:"Przeniesiono całkowite dobowe zużycie z kalkulatora lodówki. Wybierz porę roku, napięcie i technologię akumulatora, a następnie oblicz. Napięcie lodówki nie jest przenoszone."};
    const runtimeDaysNote = {cs:"Převzali jsme spotřebu, napětí, typ baterie a požadovaný počet dní. Zkontrolujte hodnoty a spusťte výpočet pro dostupné ověřené nabídky.",sk:"Prevzali sme spotrebu, napätie, typ batérie a požadovaný počet dní. Skontrolujte hodnoty a spustite výpočet pre dostupné overené ponuky.",pl:"Przeniesiono zużycie, napięcie, technologię i wybraną liczbę dni. Sprawdź wartości i oblicz, aby zobaczyć dostępne zweryfikowane oferty."};
    const tripNote={cs:"Převzali jsme nejvyšší denní spotřebu z plánovače cesty, zaokrouhlenou nahoru po 10 Wh. Zvolte vlastní napětí, typ baterie a další parametry. Jde o nový výpočet, nikoli potvrzení velikosti nebo kompatibility předchozího upgradu.",sk:"Prevzali sme najvyššiu dennú spotrebu z plánovača cesty, zaokrúhlenú nahor na 10 Wh. Zvoľte vlastné napätie, typ batérie a ďalšie parametre. Ide o nový výpočet, nie potvrdenie veľkosti alebo kompatibility predošlého upgradu.",pl:"Przeniesiono najwyższe dobowe zużycie z planera podróży, zaokrąglone w górę do 10 Wh. Wybierz własne napięcie, technologię akumulatora i pozostałe parametry. To nowe obliczenie, nie potwierdzenie rozmiaru ani zgodności poprzedniej modernizacji."};
    notice.textContent = ["trip-battery","trip-solar"].includes(prefill.from) ? tripNote[locale] : prefill.from === "battery-autonomy" && prefill.values.autonomyDays ? runtimeDaysNote[locale] : prefill.from === "fridge-solar" ? fridgeSolarNote[locale] : prefill.from === "fridge-capacity" ? fridgeCapacityNote[locale] : prefill.from === "voltage-system" ? voltagePrefill[locale] : prefill.from === "fridge-guide" ? copy.guidePrefillNote : prefill.from === "fridge-estimate" ? copy.estimatePrefillNote : copy.prefillNote;
    form.insertAdjacentElement("afterbegin", notice);
  }

  function track(event, parameters = {}) {
    return Boolean(window.MyPowerSetupAnalytics?.track(event, { ...landingParameters, ...parameters }));
  }

  function trackLandingView() {
    if (!track("calculator_landing_view")) return false;
    rememberCalculatorAttribution({
      sourcePath: landingPath,
      intent,
      locale,
      storage: window.sessionStorage,
    });
    return true;
  }

  function trackContinuation(event) {
    const link = event.target.closest?.("a[href]");
    const continuationSection = link?.closest?.("[data-calculator-continuation-section]");
    if (!link || (!root.contains(link) && !continuationSection)) return;
    let url;
    try { url = new URL(link.href, window.location.origin); } catch { return; }
    if (url.origin !== window.location.origin) {
      // The only measured external destination is the already-reviewed
      // portfolio MPPT checker; the same user-consent gate applies.
      // This event contains NO panel inputs, referer URL or affiliate ID.
      const specialist = classifyCalculatorSpecialistHandoff({
        href: link.href,
        sourceSection: continuationSection?.dataset?.calculatorContinuationSection,
        intent, locale,
      });
      if (specialist) track("calculator_landing_continue", specialist);
      return;
    }
    const destinationType = classifyCalculatorContinuation(url.pathname, url.hash, locale);
    if (!destinationType) return;
    track("calculator_landing_continue", {
      destination_type: destinationType,
      destination_path: `${url.pathname}${url.hash || ""}`,
      ...(continuationSection ? { source_section: continuationSection.dataset.calculatorContinuationSection } : {}),
    });
  }

  function updateHandoffLink(result, inputs, desiredAutonomyDays) {
    if (intent === "voltage-system") return;
    const target = calculatorHandoffTarget(intent, locale);
    const actions = resultPanel.querySelector(".calculator-actions");
    if (!target || !actions) return;
    const href = buildCalculatorHandoffUrl({ intent, locale, result, inputs, desiredAutonomyDays });
    // Reuse CZ's existing MPPT continuation rather than showing duplicate CTAs.
    let link = actions.querySelector("[data-calculator-handoff]")
      || actions.querySelector(`a[href="${target.path}"]`);
    if (!href) {
      if (link) link.hidden = true; // E.g. solar exceeds MPPT's 5000 Wp input limit.
      return;
    }
    if (!link) {
      link = document.createElement("a");
      link.className = "calculator-cta calculator-cta-secondary";
      actions.append(link);
    }
    link.setAttribute("data-calculator-handoff", "");
    link.textContent = intent === "battery-autonomy" ? copy.nextBattery
      : intent === "battery-capacity" ? copy.nextSolar : copy.nextMppt;
    if (intent === "battery-autonomy" && desiredAutonomyDays !== undefined && runtimeGoal) link.textContent = runtimeGoal.dataset.nextLabel;
    link.setAttribute("href", href);
    link.hidden = false;
  }

  function updateRuntimeGoal() {
    if (!runtimeGoal || !runtimeSnapshot) return;
    const days = runtimeGoal.querySelector("[data-runtime-goal-days]").value;
    if (!/^[1-7]$/.test(days)) { runtimeGoal.hidden = true; return; }
    const {result,inputs} = runtimeSnapshot;
    const goal = calculateLanding("battery-capacity", {dailyWh:result.dailyWh,systemVoltage:result.systemVoltage,batteryType:inputs.batteryType,autonomyDays:days},locale).result;
    runtimeGoal.querySelector("[data-runtime-goal-ah]").textContent = n(goal.batteryAh) + " Ah";
    runtimeGoal.querySelector("[data-runtime-goal-wh]").textContent = n(goal.batteryWh) + " Wh";
    runtimeGoal.querySelector("[data-runtime-goal-delta]").textContent = n(Math.max(0,goal.batteryAh-Number(inputs.batteryCapacityAh))) + " Ah";
    updateHandoffLink(result,inputs,days);
    runtimeGoal.hidden = false;
  }
  runtimeGoal?.querySelector("[data-runtime-goal-days]")?.addEventListener("change", updateRuntimeGoal);

  function setText(selector, value) {
    const element = root.querySelector(selector);
    if (element) element.textContent = value;
  }

  function renderWarnings(warnings = []) {
    const list = root.querySelector("[data-result-warnings]");
    if (!list) return;
    list.replaceChildren();
    warnings.forEach((warning) => {
      const item = document.createElement("li");
      item.textContent = warning;
      list.append(item);
    });
    list.hidden = warnings.length === 0;
  }

  function renderBattery(result) {
    setText("[data-result-battery-wh]", `${n(result.batteryWh)} Wh`);
    setText("[data-result-battery-ah]", `${n(result.batteryAh)} Ah`);
    setText("[data-result-voltage]", `${result.systemVoltage} V`);
    setText("[data-result-battery-type]", result.batteryLabel);
    setText("[data-result-summary]", copy.batterySummary({ n, result }));
    setText("[data-result-reserve]", copy.batteryReserve({ n, result }));
  }

  function renderBatteryAutonomy(result) {
    setText("[data-result-autonomy-days]", `${n(result.autonomyDays)} ${copy.autonomyDayUnit || "dne"}`);
    setText("[data-result-autonomy-hours]", `${n(result.autonomyHours)} h`);
    setText("[data-result-usable-wh]", `${n(result.usableWh)} Wh`);
    setText("[data-result-planning-wh]", `${n(result.planningWh)} Wh`);
    setText("[data-result-summary]", copy.autonomySummary({ n, result }));
    setText("[data-result-reserve]", copy.autonomyReserve({ n, result }));
  }

  function renderSolar(result) {
    setText("[data-result-solar-watts]", `${n(result.solarWatts)} Wp`);
    setText("[data-result-controller-amps]", `${n(result.controllerAmps)} A`);
    setText("[data-result-voltage]", `${result.systemVoltage} V`);
    setText("[data-result-season]", result.seasonLabel);
    setText("[data-result-summary]", copy.solarSummary({ n, result }));
    setText("[data-result-reserve]", copy.solarReserve({ n, result }));
  }

  function renderMppt(result) {
    setText("[data-result-panel-watts]", `${n(result.panelWatts)} Wp`);
    setText("[data-result-controller-amps]", `${n(result.controllerAmps)} A`);
    setText("[data-result-voltage]", `${result.systemVoltage} V`);
    setText("[data-result-charge-voltage]", `${n(result.controllerSizingVoltage)} V`);
    setText("[data-result-summary]", copy.mpptSummary({ n, result }));
    setText("[data-result-reserve]", copy.mpptReserve({ n, result }));
  }

  function renderInverter(result) {
    setText("[data-result-inverter-watts]", `${n(result.inverterWatts)} W`);
    setText("[data-result-surge-watts]", `${n(result.largestStartWatts)} W`);
    setText("[data-result-concurrent-watts]", `${n(result.estimatedConcurrentWatts)} W`);
    setText("[data-result-voltage]", `${result.systemVoltage} V`);
    setText("[data-result-summary]", copy.inverterSummary({ n, result }));
  }

  function renderVoltageSystem(result) {
    setText("[data-result-voltage-decision]", `${result.systemVoltage} V`);
    setText("[data-result-battery-wh]", `${n(result.batteryWh)} Wh`);
    setText("[data-result-inverter-watts]", `${n(result.inverterWatts)} W`);
    setText("[data-result-daily-wh]", `${n(result.dailyWh)} Wh`);
    setText("[data-result-summary]", copy.voltageSummary({ n, result }));
    if (!result.comparison) return;
    const comparison = root.querySelector("[data-voltage-comparison]");
    if (!comparison) return;
    const reason = result.batteryTrigger && result.inverterTrigger ? "both" : result.batteryTrigger ? "battery" : result.inverterTrigger ? "inverter" : "small";
    setText("[data-voltage-reason]", comparison.dataset[reason]);
    setText("[data-voltage-reserve]", `${result.assumptions.usableDepthPercent} % / +${result.assumptions.batteryMarginPercent} %`);
    for (const v of result.comparison) {
      const card = comparison.querySelector(`[data-voltage-option="${v.voltage}"]`);
      if (!card) continue;
      card.classList.toggle("is-recommended", v.voltage === result.systemVoltage);
      card.querySelector("[data-voltage-recommended]").hidden = v.voltage !== result.systemVoltage;
      card.querySelector("[data-voltage-ah]").textContent = n(v.batteryAh) + " Ah";
      card.querySelector("[data-voltage-current]").textContent = v.currentA == null ? "—" : n(v.currentA) + " A";
      const link = card.querySelector("[data-voltage-battery]");
      const href = buildCalculatorHandoffUrl({intent,locale,result:{...result,systemVoltage:v.voltage},inputs:{batteryType:result.batteryType}});
      if (href) { link.href=href; link.hidden=false; } else { link.removeAttribute("href"); link.hidden=true; }
    }
    comparison.hidden=false;
  }

  function renderCable(result) {
    const cable = result.recommendedMm2 == null ? copy.cableTooLarge : `${n(result.recommendedMm2)} mm²`;
    setText("[data-result-cable-mm2]", cable);
    setText("[data-result-current-amps]", `${n(result.currentAmps)} A`);
    setText("[data-result-drop-percent]", result.actualDropPercent == null ? "—" : `${n(result.actualDropPercent)} %`);
    setText("[data-result-drop-volts]", result.actualDropVolts == null ? "—" : `${n(result.actualDropVolts)} V`);
    setText("[data-result-summary]", copy.cableSummary({ n, result }));
    setText("[data-result-reserve]", copy.cableReserve({ n, result }));
  }

  const renderers = {
    "battery-capacity": renderBattery,
    "battery-autonomy": renderBatteryAutonomy,
    "solar-sizing": renderSolar,
    "mppt-sizing": renderMppt,
    "inverter-sizing": renderInverter,
    "voltage-system": renderVoltageSystem,
    "cable-voltage-drop": renderCable,
  };

  function render({ userInitiated = false } = {}) {
    errorPanel.hidden = true;
    staleNotice.hidden = true;

    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const calculation = calculateLanding(intent, data, locale);
      const { result } = calculation;
      const renderer = renderers[intent];
      if (!renderer) throw new Error(`Unsupported calculator renderer: ${intent}`);

      renderer(result);
      renderWarnings(result.warnings);
      updateHandoffLink(result, data);
      resultPanel.hidden = false;
      // The initial SEO preview is not a user action: keep keyboard/screen-reader
      // focus on the form until a visitor explicitly requests a calculation.
      if (userInitiated) {
        resultPanel.focus({ preventScroll: true });
        if (runtimeGoal) { runtimeSnapshot = {result,inputs:data}; updateRuntimeGoal(); }
        if((intent==="voltage-system" && result.comparison)||batteryBuyers||inverterBuyers||solarBuyers||mpptBuyers) resultPanel.scrollIntoView({block:"start",behavior:"auto"});
        track("calculation_completed", { source: "seo_landing" });
        // Only a real, submitted calculation can unlock fresh merchant offers.
        // The initial static/SEO preview never creates a purchase link.
        if (mpptBuyers) void mpptBuyers.update(result);
        if (batteryBuyers) void batteryBuyers.update(result);
        if (inverterBuyers) void inverterBuyers.update(result);
        if (solarBuyers) void solarBuyers.update(result);
        root.dispatchEvent(new CustomEvent("mypowersetup:calculator-result", {
          bubbles: true,
          detail: { intent, locale, userInitiated: true },
        }));
      }
    } catch (error) {
      runtimeSnapshot = null;
      if (runtimeGoal) runtimeGoal.hidden = true;
      mpptBuyers?.invalidate();
      batteryBuyers?.invalidate();
      inverterBuyers?.invalidate();
      solarBuyers?.invalidate();
      resultPanel.hidden = true;
      errorPanel.textContent = intent==="voltage-system" ? copy.failed : error instanceof Error ? error.message : copy.failed;
      errorPanel.hidden = false;
      if (userInitiated) track("calculation_failed", { source: "seo_landing" });
    }
  }

  // The initial SEO preview is valid only for the initial input values.
  // After a change, never leave a previous electrical recommendation clickable.
  const invalidateResult = () => {
    runtimeSnapshot = null;
    if (runtimeGoal) runtimeGoal.hidden = true;
    invalidateCalculatedResult({ resultPanel, errorPanel, staleNotice });
    mpptBuyers?.invalidate();
    batteryBuyers?.invalidate();
    inverterBuyers?.invalidate();
    solarBuyers?.invalidate();
  };
  form.addEventListener("input", invalidateResult);
  form.addEventListener("change", invalidateResult);

  // Presets only fill the form; the visitor explicitly submits the calculation.
  root.querySelectorAll("[data-voltage-preset]").forEach(button => button.addEventListener("click", () => {
    const values=button.dataset.voltagePreset.split(",");
    ["dailyWh","autonomyDays","batteryType","maxAcLoadWatts","dcPeakWatts","surgeMultiplier"].forEach((key,i)=>{form.elements.namedItem(key).value=values[i];});
    invalidateResult();
    form.elements.namedItem("dailyWh").focus();
  }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    track("calculator_started", { source: "seo_landing_submit" });
    render({ userInitiated: true });
  });
  root.addEventListener("click", trackContinuation);
  // Opt-in tracking for helpful reference links outside the interactive form.
  // All events still use the existing consent-gated track() contract.
  document.querySelectorAll("[data-calculator-continuation-section]").forEach(section => {
    if (!root.contains(section)) section.addEventListener("click", trackContinuation);
  });
  document.addEventListener("mypowersetup:analytics-granted", trackLandingView);

  trackLandingView();
  render();
}
