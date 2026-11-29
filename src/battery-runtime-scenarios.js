// Local caravan runtime presets. Only daily consumption changes; battery settings stay editable.
const root = document.querySelector('[data-calculator-intent="battery-autonomy"]');
const form = root?.querySelector('[data-calculator-form]');
const preset = form?.querySelector('[data-runtime-scenario]');
const daily = form?.elements.namedItem('dailyWh');
const allowed = new Set(['550', '880', '1050', '1400']);
if (preset && daily) {
  preset.closest('[data-runtime-scenario-field]').hidden = false;
  preset.addEventListener('change', () => {
    if (!allowed.has(preset.value)) return;
    daily.value = preset.value;
    daily.dispatchEvent(new Event('input', { bubbles: true }));
  });
  daily.addEventListener('input', () => {
    if (daily.value !== preset.value) preset.value = '';
  });
}

// Convert battery-side power and daily operating time to the existing Wh/day input.
// This helper never calculates or opens offers on the user's behalf.
const powerDetails = root?.querySelector('[data-runtime-power]');
const powerForm = powerDetails?.querySelector('[data-runtime-power-form]');
const powerStatus = powerForm?.querySelector('[data-runtime-power-status]');
const powerCopy = {"cs":{"ok":"Přeneseno: {wh} Wh/den (zaokrouhleno nahoru na 10 Wh).","error":"Zadejte platný příkon a dobu provozu tak, aby denní spotřeba byla 50–20 000 Wh."},"sk":{"ok":"Prenesené: {wh} Wh/deň (zaokrúhlené nahor na 10 Wh).","error":"Zadajte platný príkon a čas prevádzky tak, aby denná spotreba bola 50–20 000 Wh."},"pl":{"ok":"Przeniesiono: {wh} Wh/dzień (zaokrąglenie w górę do 10 Wh).","error":"Podaj poprawną moc i czas pracy, tak aby dobowe zużycie wynosiło 50–20 000 Wh."}};
if (powerForm && powerStatus && daily) {
  const message = powerCopy[root.dataset.calculatorLocale] || powerCopy.cs;
  const watts = powerForm.querySelector('#runtimePowerWatts');
  const hours = powerForm.querySelector('#runtimePowerHours');
  powerDetails.hidden = false;
  powerForm.addEventListener('input', () => { powerStatus.textContent = ''; });
  daily.addEventListener('input', () => { powerStatus.textContent = ''; });
  powerForm.addEventListener('submit', event => {
    event.preventDefault();
    const w = Number(watts.value), h = Number(hours.value);
    const raw = w * h;
    if (!watts.checkValidity() || !hours.checkValidity() || !Number.isFinite(raw) || raw < 50 || raw > 20000) {
      powerStatus.textContent = message.error;
      return;
    }
    const wh = Math.ceil(raw / 10 - 1e-9) * 10;
    daily.value = String(wh);
    daily.dispatchEvent(new Event('input', { bubbles: true }));
    powerStatus.textContent = message.ok.replace('{wh}', String(wh));
    daily.focus();
  });
}
