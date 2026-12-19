// Explicit transfer only. Existing MPPT form owns sizing, offers and invalidation.
const root = document.querySelector('[data-calculator-intent="mppt-sizing"]');
const helper = root?.querySelector('[data-mppt-array-helper]');
const form = root?.querySelector('[data-calculator-form]');
const source = helper?.querySelector('[data-mppt-array-form]');
const target = form?.elements.namedItem("panelWatts");
const status = helper?.querySelector('[data-mppt-array-status]');
const copy = {"cs":{"ok":"Celkem {raw} Wp; přeneseno {rounded} Wp (nahoru na 10 Wp). Zkontrolujte napětí a chemii a spusťte výpočet.","error":"Zadejte platné hodnoty tak, aby celkový výkon byl 50–5000 Wp."},"sk":{"ok":"Spolu {raw} Wp; prenesených {rounded} Wp (nahor na 10 Wp). Skontrolujte napätie a typ batérie a spustite výpočet.","error":"Zadajte platné hodnoty tak, aby celkový výkon bol 50–5000 Wp."},"pl":{"ok":"Razem {raw} Wp; przeniesiono {rounded} Wp (w górę do 10 Wp). Sprawdź napięcie i typ akumulatora, a następnie oblicz.","error":"Podaj poprawne wartości, dla których łączna moc wynosi 50–5000 Wp."}};
const local = copy[root?.dataset.calculatorLocale];
if (source && target && status && local) {
  helper.hidden = false;
  source.addEventListener("input", () => { status.textContent = ""; });
  target.addEventListener("input", () => { status.textContent = ""; });
  source.addEventListener("submit", event => {
    event.preventDefault();
    const values = ["existing","count","watts"].map(key=>source.elements.namedItem(key));
    if (values.some(field=>!field.checkValidity() || field.value.trim()==="")) {
      status.textContent = local.error;
      return;
    }
    const [existing,count,watts] = values.map(field=>Number(field.value));
    const total = existing + count * watts;
    if (![existing,count,watts,total].every(Number.isSafeInteger) || existing<0 || count<1 || watts<1 || total<50 || total>5000) {
      status.textContent = local.error;
      return;
    }
    const exactCzechEntry = root.dataset.calculatorLocale === "cs" && target.step === "1";
    const transferred = exactCzechEntry ? total : Math.ceil(total/10)*10;
    target.value = String(transferred);
    target.dispatchEvent(new Event("input",{bubbles:true}));
    status.textContent = exactCzechEntry
      ? `Přeneseno přesně ${total} Wp. Zkontrolujte napětí a chemii a spusťte výpočet.`
      : local.ok.replace("{raw}",String(total)).replace("{rounded}",String(transferred));
    target.focus();
  });
}
