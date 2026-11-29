import { calculateLanding } from "./calculator-landing.js?v=20261128-voltage1";
import { minimumBatteryDischargeAmps } from "./battery-discharge-safety.js?v=20261117-bms-load1";

// Educational comparison only. Existing merchant selection is independent.
const root = document.querySelector('[data-calculator-intent="inverter-sizing"]');
const comparison = root?.querySelector('[data-inverter-current-compare]');
const form = root?.querySelector('[data-calculator-form]');
const locale = root?.dataset.calculatorLocale;
const copy = {"cs":{"unknown":"Ověřte v datasheetu","exceed":"Překračuje zadaný limit","within":"V modelovém limitu; dále ověřte"},"sk":{"unknown":"Overte v dokumentácii","exceed":"Prekračuje zadaný limit","within":"V modelovom limite; ďalej overte"},"pl":{"unknown":"Sprawdź w dokumentacji","exceed":"Przekracza podany limit","within":"W granicach modelu; sprawdź dalej"}};
if (comparison && form && Object.hasOwn(copy,locale)) {
  const format = new Intl.NumberFormat(locale === "cs" ? "cs-CZ" : locale === "sk" ? "sk-SK" : "pl-PL");
  const rows = [...comparison.querySelectorAll("[data-inverter-current-voltage]")];
  const hide = () => { comparison.hidden = true; };
  const limitField = form.elements.namedItem("batteryDischargeLimitA");
  // A rating for one battery voltage must not be silently carried to another.
  form.elements.namedItem("systemVoltage").addEventListener("change",()=>{limitField.value="";});
  form.addEventListener("input", hide);
  form.addEventListener("change", hide);
  root.addEventListener("mypowersetup:calculator-result", event => {
    if (event.detail?.intent !== "inverter-sizing" || !event.detail.userInitiated) return;
    hide();
    try {
      const inputs = Object.fromEntries(new FormData(form).entries());
      const result = calculateLanding("inverter-sizing",inputs,locale).result;
      const fullLoad = Number(inputs.largestLoadWatts) + Number(inputs.otherLoadWatts);
      const limit = Number(limitField.value);
      for (const row of rows) {
        const voltage = Number(row.dataset.inverterCurrentVoltage);
        const loadA = minimumBatteryDischargeAmps({inverterWatts:fullLoad,systemVoltage:voltage});
        const ratedA = minimumBatteryDischargeAmps({inverterWatts:result.inverterWatts,systemVoltage:voltage});
        row.querySelector("[data-inverter-load-current]").textContent = format.format(loadA) + " A";
        row.querySelector("[data-inverter-rated-current]").textContent = format.format(ratedA) + " A";
        const status = row.querySelector("[data-inverter-current-state]");
        // Do not infer the voltage of a user-supplied BMS rating in auto mode.
        const known = Number(inputs.systemVoltage) === voltage && limitField.value !== "" && limitField.checkValidity() && limit > 0;
        status.textContent = !known ? copy[locale].unknown : Math.max(loadA,ratedA)>limit ? copy[locale].exceed : copy[locale].within;
        status.style.fontWeight = "600";
      }
      comparison.hidden = false;
    } catch { hide(); }
  });
}
