import { calculateDcDcCharger } from "./dc-dc-charger.js";

// Educational comparison only; never authorizes or filters merchant links.
const root = document.querySelector('[data-calculator-intent="dcdc-sizing"]');
const comparison = root?.querySelector('[data-dcdc-current-compare]');
const form = root?.querySelector('[data-calculator-form]');
const locale = root?.dataset.calculatorLocale || "cs";
const copy = {"cs":{"blocked":"Mimo zadané limity","slow":"V limitech modelu, delší jízda","met":"V limitech modelu, čas stačí"},"sk":{"blocked":"Mimo zadaných limitov","slow":"V limitoch modelu, dlhšia jazda","met":"V limitoch modelu, čas stačí"},"pl":{"blocked":"Poza podanymi limitami","slow":"W granicach modelu, dłuższa jazda","met":"W granicach modelu, czas wystarczy"}};
if (comparison && form && Object.hasOwn(copy,locale)) {
  const format = new Intl.NumberFormat(locale === "cs" ? "cs-CZ" : locale === "sk" ? "sk-SK" : "pl-PL",{maximumFractionDigits:1});
  const rows = [...comparison.querySelectorAll("[data-dcdc-compare-current]")];
  const hide = () => { comparison.hidden = true; };
  const ceilTenth = number => Math.ceil(number * 10 - 1e-10) / 10;
  form.addEventListener("input", hide);
  form.addEventListener("change", hide);
  root.addEventListener("mypowersetup:calculator-result", event => {
    if (event.detail?.intent !== "dcdc-sizing" || !event.detail.userInitiated) return;
    hide();
    try {
      const result = calculateDcDcCharger(Object.fromEntries(new FormData(form).entries()));
      const neededAh = result.batteryCapacityAh * result.replenishPercent / 100;
      const chargeVoltage = result.batteryVoltage === 24 ? 29.2 : 14.6;
      for (const row of rows) {
        const amps = Number(row.dataset.dcdcCompareCurrent);
        const hours = neededAh / amps;
        const input = amps * chargeVoltage / (result.sourceVoltage * result.efficiencyPercent / 100);
        const within = amps <= result.batteryMaxChargeCurrentA && input <= result.spareAlternatorCurrentA;
        row.querySelector("[data-dcdc-compare-hours]").textContent = format.format(ceilTenth(hours)) + " h";
        row.querySelector("[data-dcdc-compare-input]").textContent = format.format(ceilTenth(input)) + " A";
        const status = row.querySelector("[data-dcdc-compare-state]");
        status.textContent = within ? hours <= result.targetDriveHours ? copy[locale].met : copy[locale].slow : copy[locale].blocked;
        status.style.fontWeight = "600";
      }
      comparison.hidden = false;
    } catch { hide(); }
  });
}
