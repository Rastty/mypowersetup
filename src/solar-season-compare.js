import { calculateLanding } from "./calculator-landing.js?v=20261128-voltage1";

// Reuse the canonical solar calculation, not a second formula or offer engine.
const root = document.querySelector('[data-calculator-intent="solar-sizing"]');
const comparison = root?.querySelector('[data-solar-season-compare]');
const form = root?.querySelector('[data-calculator-form]');
const locale = root?.dataset.calculatorLocale;
if (comparison && form && ["cs","sk","pl"].includes(locale)) {
  const format = new Intl.NumberFormat(locale === "cs" ? "cs-CZ" : locale === "sk" ? "sk-SK" : "pl-PL",{maximumFractionDigits:1});
  const rows = [...comparison.querySelectorAll("[data-solar-season]")];
  const hide = () => { comparison.hidden = true; };
  form.addEventListener("input", hide);
  form.addEventListener("change", hide);
  root.addEventListener("mypowersetup:calculator-result", event => {
    if (event.detail?.intent !== "solar-sizing" || !event.detail.userInitiated) return;
    hide();
    try {
      const inputs = Object.fromEntries(new FormData(form).entries());
      for (const row of rows) {
        const season = row.dataset.solarSeason;
        const result = calculateLanding("solar-sizing",{...inputs,season},locale).result;
        row.querySelector("[data-season-hours]").textContent = format.format(result.calculation.peakSunHours) + " h";
        row.querySelector("[data-season-wp]").textContent = format.format(result.solarWatts) + " Wp";
        row.querySelector("[data-season-amps]").textContent = format.format(result.controllerAmps) + " A";
        const selected = inputs.season === season;
        row.querySelector("[data-season-current]").hidden = !selected;
        row.querySelector("[data-season-select]").hidden = selected;
      }
      comparison.hidden = false;
    } catch { hide(); }
  });
  for (const row of rows) {
    row.querySelector("[data-season-select]").addEventListener("click", () => {
      const season = row.dataset.solarSeason;
      if (!["summer","shoulder","winter"].includes(season)) return;
      const field = form.elements.namedItem("season");
      field.value = season;
      // Existing input handler invalidates the primary result and merchant offers.
      field.dispatchEvent(new Event("input",{bubbles:true}));
      form.querySelector('button[type="submit"]').focus();
    });
  }
}
