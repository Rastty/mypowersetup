import { calculateLanding } from "./calculator-landing.js?v=20261128-voltage1";

// An explicit submit in the canonical calculator is the only trigger.
// Alternatives are energy comparisons, never merchant or wiring recommendations.
const root = document.querySelector('[data-calculator-intent="battery-capacity"]');
const comparison = root?.querySelector('[data-capacity-compare]');
const form = root?.querySelector('[data-calculator-form]');
const locale = root?.dataset.calculatorLocale;
if (comparison && form && ["cs","sk","pl"].includes(locale)) {
  const format = new Intl.NumberFormat(locale === "cs" ? "cs-CZ" : locale === "sk" ? "sk-SK" : "pl-PL");
  const rows = [...comparison.querySelectorAll('[data-capacity-choice]')];
  const hide = () => { comparison.hidden = true; };
  form.addEventListener("input", hide);
  form.addEventListener("change", hide);
  root.addEventListener("mypowersetup:calculator-result", event => {
    if (event.detail?.intent !== "battery-capacity" || !event.detail.userInitiated) return;
    hide();
    try {
      const inputs = Object.fromEntries(new FormData(form).entries());
      const primary = calculateLanding("battery-capacity", inputs, locale).result;
      for (const row of rows) {
        const [batteryType, systemVoltage] = row.dataset.capacityChoice.split(":");
        const result = calculateLanding("battery-capacity", {...inputs,batteryType,systemVoltage}, locale).result;
        row.querySelector("[data-capacity-wh]").textContent = format.format(result.batteryWh) + " Wh";
        row.querySelector("[data-capacity-ah]").textContent = format.format(result.batteryAh) + " Ah";
        const selected = primary.batteryType === batteryType && String(primary.systemVoltage) === systemVoltage;
        row.querySelector("[data-capacity-current]").hidden = !selected;
        row.querySelector("[data-capacity-select]").hidden = selected;
      }
      comparison.hidden = false;
    } catch { hide(); }
  });
  for (const row of rows) {
    row.querySelector("[data-capacity-select]").addEventListener("click", () => {
      const [batteryType, systemVoltage] = row.dataset.capacityChoice.split(":");
      form.elements.namedItem("batteryType").value = batteryType;
      form.elements.namedItem("systemVoltage").value = systemVoltage;
      // Preserve daily Wh and autonomy; invalidate all previous results and offers.
      form.elements.namedItem("systemVoltage").dispatchEvent(new Event("input",{bubbles:true}));
      form.querySelector('button[type="submit"]').focus();
    });
  }
}
