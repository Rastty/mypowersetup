import { calculateSetup } from "./engine.js?v=20261119-voltage-dc-load1";
import { renderDcLoadVoltageNotice } from "./dc-voltage-help.js";
import { buildPlainLanguageVerdict } from "./verdict.js";
import { buildExpansionSetupUrl, decodeExpansionSetupQuery } from "./expansion-setup-url.js";
import { buildResultShareText, copyText } from "./share.js";
import { expansionResultGuides } from "./expansion-result-guides.js?v=20270101-dcdc-result1";
import { expansionComponentPlan } from "./expansion-component-plan.js";
import { expansionInverterGapAction } from "./expansion-inverter-gap.js";
import { expansionPvPairingNotice } from "./expansion-pv-pairing.js?v=20261117-pv-check1";
import { expansionBatteryDischargeNotice } from "./battery-discharge-safety.js?v=20261117-bms-load1";
import { expansionPowerStationSpecs } from "./expansion-product-specs.js?v=20261117-pv-check1";
import { mountUsageProfiles } from "./usage-profiles.js";
import { expansionPurchaseRoutePriority } from "./expansion-purchase-route-priority.js";
import { selectExpansionFeaturedOffers, selectExpansionPartialOffers } from "./expansion-featured-offers.js?v=20261120-oxe-ron1";
import { classifyExpansionSupplyOutcome, expansionSupplyEventName, isDeliberateExpansionCalculation } from "./expansion-supply-evidence.js?v=20261113-explicit-intent1";
import { bindAffiliateImpressionTracking, trackAffiliateClick } from "./affiliate-analytics.js?v=20261108-viewport1";
import { decorateExpansionRecommendations } from "./expansion-recommendation-roles.js?v=20261113-complete-price1";
import { expansionLinePrice } from "./expansion-line-price.js?v=20261111-solar-subtotal1";
import { groupExpansionProductsForDisclosure } from "./expansion-product-disclosure.js";
import { renderExpansionProductMedia, safeExpansionProductImageUrl } from "./expansion-product-media.js?v=20261117-product-media1";
import { decorateAwinAffiliateUrl } from "./awin-attribution.js?v=20261120-oxe-ron1";

const root = document.querySelector("[data-expansion-calculator]");
if (!root) throw new Error("EXPANSION_CALCULATOR_ROOT_MISSING");

const locale = root.dataset.market;
const form = root.querySelector("form");
const steps = [...root.querySelectorAll("[data-form-step]")];
const stepButtons = [...root.querySelectorAll("[data-step-target]")];
const error = root.querySelector("[data-calculator-error]");
const result = root.querySelector("[data-result]");
const scanVisibleProductChoices = bindAffiliateImpressionTracking(root, track);

const labels = {
  ro: {
    required: "Selectează cel puțin un consumator.", invalid: "Verifică numele, puterea, orele pe zi și cantitatea consumatorilor selectați.",
    daily: "Consum zilnic", battery: "Baterie", solar: "Panouri solare", inverter: "Invertor", mppt: "Controler MPPT", dcCharger: "Încărcător DC–DC", shoreCharger: "Încărcător de la 230 V", voltage: "Sistem", again: "Modifică datele", share: "Copiază rezultatul", copied: "Rezultat copiat", copyFailed: "Nu s-a putut copia", products: "Produse compatibile verificate", productsIntro: "Afișăm doar produse cu destinația exactă, limitele electrice critice și livrarea în România verificate.", solarFit: (quantity, powerW) => `${quantity} × ${powerW} W acoperă puterea solară calculată`, componentFit: "Parametrii verificați acoperă minimul calculat", powerStationFit: "Limitele electrice verificate acoperă profilul calculat", powerStation: "Stație portabilă de energie", pureSine: "sinus pur", viewProduct: "Vezi produsul", affiliate: "Link afiliat; recomandarea tehnică nu depinde de comision.",
    recommendationBadges: { recommended: "Recomandarea noastră", budget: "Cel mai mic preț", reserve: "Rezervă mai mare", alternative: "Alternativă compatibilă" }, purchaseChecks: ["Potrivire tehnică", "Link exact", "Livrare verificată"], viewAt: (merchant) => `Vezi prețul la ${merchant}`, portableViewAt: (merchant) => `Vezi soluția completă la ${merchant}`, compareAlternatives: (count) => `Compară alternativele (${count})`,
    componentRoute: "Instalație din componente", componentRouteIntro: "Combină numai componentele necesare din categoriile de mai jos; acestea nu trebuie cumpărate împreună cu stația portabilă.", portableRoute: "Alternativă portabilă completă", portableRouteIntro: "O singură stație portabilă poate înlocui această cale din componente doar dacă limitele ei acoperă întregul profil.", portablePriority: (missing) => `Pentru acest calcul, calea din componente nu are încă o potrivire verificată completă pentru: ${missing}. Stația portabilă de mai jos acoperă profilul complet verificat și este afișată prima.`, loadingProducts: "Verificăm produsele compatibile pentru rezultatul tău…", noProducts: "Niciun produs verificat nu acoperă încă toate limitele calculate. Folosește ghidurile de mai jos pentru o instalație pe componente; nu micșora cerințele doar pentru a forța o recomandare.", noPortableFit: "Produsele de mai jos acoperă părți din instalația pe componente, dar nicio stație portabilă verificată nu acoperă întregul profil.", componentGap: (missing) => `Instalația din componente nu este încă completă: lipsesc produse verificate pentru ${missing}. Produsele afișate acoperă doar părți din sistem. Verifică cerințele calculate în ghiduri înainte de achiziție.`, catalogUnavailable: "Nu putem încărca momentan ofertele verificate. Rezultatul tehnic rămâne valabil; încearcă mai târziu. Aceasta nu înseamnă că produsele compatibile lipsesc de pe piață.", partialSourceUnavailable: "Unele surse de produse nu sunt disponibile momentan. Sunt afișate numai ofertele din surse funcționale; lipsa altor produse nu dovedește indisponibilitatea lor pe piață.",
    solarSubtotal: (quantity, total, unit) => `Estimare pentru ${quantity} panouri: ${total} (${unit}/panou; livrarea nu este inclusă).`,
    hours: "h/zi", quantity: "buc.", custom: "Alt consumator", customHint: "Adaugă un consumator care nu este în listă.", customName: "Nume", watts: "W", dc: "12/24 V DC", ac: "230 V AC", noSurge: "Fără vârf cunoscut", motorSurge: "Motor / compresor · 2×", selected: "Selectate", estimated: "Consum estimat",
  },
  pt: {
    required: "Seleciona pelo menos um equipamento.", invalid: "Confirma o nome, a potência, as horas por dia e a quantidade dos equipamentos selecionados.",
    daily: "Consumo diário", battery: "Bateria", solar: "Painéis solares", inverter: "Inversor", mppt: "Controlador MPPT", dcCharger: "Carregador DC–DC", shoreCharger: "Carregador de 230 V", voltage: "Sistema", again: "Alterar dados", share: "Copiar resultado", copied: "Resultado copiado", copyFailed: "Não foi possível copiar", products: "Produtos compatíveis verificados", productsIntro: "Mostramos apenas produtos cujo destino exato e requisitos técnicos conseguimos validar.", solarFit: (quantity, powerW) => `${quantity} × ${powerW} W cobre a potência solar calculada`, componentFit: "Os parâmetros verificados cobrem o mínimo calculado", powerStationFit: "Os limites elétricos verificados cobrem o perfil calculado", powerStation: "Estação de energia portátil", pureSine: "onda sinusoidal pura", viewProduct: "Ver produto", affiliate: "Ligação de afiliado; a recomendação técnica não depende da comissão.",
    recommendationBadges: { recommended: "A nossa recomendação", budget: "Preço mais baixo", reserve: "Maior margem", alternative: "Alternativa compatível" }, purchaseChecks: ["Compatibilidade técnica", "Ligação exata", "Entrega verificada"], viewAt: (merchant) => `Ver preço na ${merchant}`, portableViewAt: (merchant) => `Ver solução completa na ${merchant}`, compareAlternatives: (count) => `Comparar alternativas (${count})`,
    componentRoute: "Instalação por componentes", componentRouteIntro: "Combina apenas os componentes necessários das categorias abaixo; não tens de os comprar juntamente com a estação portátil.", portableRoute: "Alternativa portátil completa", portableRouteIntro: "Uma única estação portátil só substitui a instalação por componentes quando os seus limites cobrem todo o perfil.", portablePriority: (missing) => `Para este cálculo, a instalação por componentes ainda não tem correspondência verificada completa para: ${missing}. A estação portátil abaixo cobre o perfil completo verificado e aparece primeiro.`, loadingProducts: "Estamos a verificar produtos compatíveis para o teu resultado…", noProducts: "Nenhum produto verificado cobre ainda todos os limites calculados. Usa os guias abaixo para uma instalação por componentes; não reduzas os requisitos apenas para forçar uma recomendação.", noPortableFit: "Os produtos abaixo cobrem partes da instalação por componentes, mas nenhuma estação de energia portátil verificada cobre todo o perfil.", componentGap: (missing) => `A instalação por componentes ainda não está completa: faltam produtos verificados para ${missing}. Os itens apresentados são apenas correspondências parciais. Confirma os requisitos calculados nos guias antes de comprar.`, catalogUnavailable: "Não conseguimos carregar agora as ofertas verificadas. O cálculo técnico mantém-se válido; tenta novamente mais tarde. Isto não significa que não existam produtos compatíveis.", partialSourceUnavailable: "Algumas fontes de produtos estão temporariamente indisponíveis. Só mostramos ofertas de fontes operacionais; a falta de outras opções não prova indisponibilidade no mercado.",
    solarSubtotal: (quantity, total, unit) => `Estimativa para ${quantity} painéis: ${total} (${unit}/painel; portes não incluídos).`,
    hours: "h/dia", quantity: "unid.", custom: "Outro equipamento", customHint: "Adiciona um equipamento que não esteja na lista.", customName: "Nome", watts: "W", dc: "12/24 V DC", ac: "230 V AC", noSurge: "Sem pico conhecido", motorSurge: "Motor / compressor · 2×", selected: "Selecionados", estimated: "Consumo estimado",
  },
  si: {
    required: "Izberi vsaj en porabnik.", invalid: "Preveri ime, moč, ure na dan in količino izbranih porabnikov.",
    daily: "Dnevna poraba", battery: "Baterija", solar: "Solarni paneli", inverter: "Inverter", mppt: "Regulator MPPT", dcCharger: "DC–DC polnilnik", shoreCharger: "230 V polnilnik", voltage: "Sistem", again: "Spremeni podatke", share: "Kopiraj rezultat", copied: "Rezultat kopiran", copyFailed: "Kopiranje ni uspelo", products: "Preverjeni združljivi izdelki", productsIntro: "Prikažemo samo izdelke, pri katerih smo preverili točen cilj povezave, ključne električne omejitve in dostavo v Slovenijo.", solarFit: (quantity, powerW) => `${quantity} × ${powerW} W pokrije izračunano solarno moč`, componentFit: "Preverjeni parametri pokrivajo izračunani minimum", powerStationFit: "Preverjene električne omejitve pokrivajo izračunani profil", powerStation: "Prenosna elektrarna", pureSine: "čisti sinus", viewProduct: "Poglej izdelek", affiliate: "Partnerska povezava; tehnično priporočilo ni odvisno od provizije.",
    recommendationBadges: { recommended: "Naše priporočilo", budget: "Najnižja cena", reserve: "Več rezerve", alternative: "Združljiva alternativa" }, purchaseChecks: ["Tehnična ustreznost", "Točna povezava", "Preverjena dostava"], viewAt: (merchant) => `Preveri ceno pri ${merchant}`, portableViewAt: (merchant) => `Poglej celovito rešitev pri ${merchant}`, compareAlternatives: (count) => `Primerjaj alternative (${count})`,
    componentRoute: "Sistem iz posameznih komponent", componentRouteIntro: "Združi samo potrebne komponente iz spodnjih kategorij; ni jih treba kupiti skupaj s prenosno elektrarno.", portableRoute: "Celovita prenosna alternativa", portableRouteIntro: "Ena prenosna elektrarna nadomesti sistem iz komponent le, če njene omejitve pokrijejo celoten profil.", portablePriority: (missing) => `Pri tem izračunu pot iz posameznih komponent še nima popolnoma preverjenega ujemanja za: ${missing}. Spodnja prenosna elektrarna pokriva celoten preverjeni profil, zato je prikazana prva.`, loadingProducts: "Preverjamo združljive izdelke za tvoj rezultat…", noProducts: "Noben preverjen izdelek še ne pokriva vseh izračunanih omejitev. Uporabi spodnje vodnike za sistem iz posameznih komponent; zahtev ne zmanjšuj samo zato, da bi dobil priporočilo.", noPortableFit: "Spodnji izdelki pokrijejo dele sistema iz posameznih komponent, vendar nobena preverjena prenosna elektrarna ne pokrije celotnega profila.", componentGap: (missing) => `Sistem iz komponent še ni popoln: ni preverjenih izdelkov za ${missing}. Prikazani izdelki pokrivajo le del sistema. Pred nakupom preveri izračunane zahteve v vodnikih.`, catalogUnavailable: "Trenutno ni mogoče naložiti preverjenih ponudb. Tehnični izračun ostaja veljaven; poskusi pozneje. To ne pomeni, da ni združljivih izdelkov.", partialSourceUnavailable: "Nekateri viri izdelkov trenutno niso na voljo. Prikazane so samo ponudbe iz delujočih virov; odsotnost drugih ponudb ni dokaz, da jih na trgu ni.",
    solarSubtotal: (quantity, total, unit) => `Okvirna cena za ${quantity} panelov: ${total} (${unit}/panel; brez dostave).`,
    hours: "h/dan", quantity: "kos", custom: "Drug porabnik", customHint: "Dodaj porabnik, ki ga ni na seznamu.", customName: "Ime", watts: "W", dc: "12/24 V DC", ac: "230 V AC", noSurge: "Brez znane konice", motorSurge: "Motor / kompresor · 2×", selected: "Izbrano", estimated: "Ocenjena poraba",
  },
}[locale];

if (!labels) throw new Error(`EXPANSION_CALCULATOR_LOCALE_UNSUPPORTED:${locale || "missing"}`);

const featuredCopy = {
  pt: {
    title: "Opções de compra verificadas para o teu cálculo",
    components: "Cada categoria necessária tem uma opção com parâmetros verificados; confirma a compatibilidade elétrica entre produtos antes de os combinar.",
    portable: "Alternativa portátil — os limites verificados cobrem o perfil calculado.",
    comparePortable: (count) => `Comparar mais ${count} ${count === 1 ? "estação verificada" : "estações verificadas"} para o mesmo perfil`,
    more: (count) => count === 1 ? "Mais 1 componente necessário e alternativas na lista completa abaixo." : `Mais ${count} componentes necessários e alternativas na lista completa abaixo.`,
    all: "Ver todos os produtos e verificações ↓",
    note: "Algumas ligações são de afiliado. Confirma preço, stock e entrega no vendedor; estes produtos não são um projeto de instalação.",
    partialTitle: "Componentes verificados disponíveis separadamente",
    partialWarning: (missing) => `Ainda não é um sistema completo: faltam opções verificadas para ${missing}. Os produtos abaixo correspondem apenas às categorias indicadas; não os compres como um conjunto sem validar o projeto completo.`,
  },
  ro: {
    title: "Oferte verificate pentru calculul tău",
    components: "Fiecare categorie necesară are o ofertă cu parametri verificați; confirmă separat compatibilitatea electrică între produse.",
    portable: "Alternativă portabilă — limitele verificate acoperă profilul calculat.",
    comparePortable: (count) => `Compară încă ${count} ${count === 1 ? "stație verificată" : "stații verificate"} pentru același profil`,
    more: (count) => count === 1 ? "Încă o componentă necesară și alternative în lista completă de mai jos." : `Încă ${count} componente necesare și alternative în lista completă de mai jos.`,
    all: "Vezi toate produsele și verificările ↓",
    note: "Unele linkuri sunt afiliate. Verifică prețul, stocul și livrarea la vânzător; produsele nu reprezintă un proiect de instalație.",
    partialTitle: "Componente verificate disponibile separat",
    partialWarning: (missing) => `Acesta nu este un sistem complet: lipsesc opțiuni verificate pentru ${missing}. Produsele de mai jos corespund doar categoriilor afișate; nu le cumpăra ca set fără verificarea întregului proiect.`,
  },
  si: {
    title: "Preverjene ponudbe za tvoj izračun",
    components: "Za vsako potrebno kategorijo je preverjen ustrezen izdelek; pred povezovanjem preveri električno združljivost med izdelki.",
    portable: "Prenosna alternativa — preverjene omejitve pokrivajo izračunani profil.",
    comparePortable: (count) => `Primerjaj še ${count} ${count === 1 ? "preverjeno postajo" : "preverjeni postaji"} za isti profil`,
    more: (count) => count === 1 ? "Še ena potrebna komponenta in alternative v celotnem seznamu spodaj." : `Še ${count} potrebnih komponent in alternative v celotnem seznamu spodaj.`,
    all: "Poglej vse izdelke in preverjanja ↓",
    note: "Nekatere povezave so partnerske. Pri prodajalcu preveri ceno, zalogo in dostavo; izdelki ne pomenijo načrta montaže.",
    partialTitle: "Posamezne preverjene komponente",
    partialWarning: (missing) => `To ni celoten sistem: manjkajo preverjene možnosti za ${missing}. Spodnji izdelki ustrezajo samo navedenim kategorijam; ne kupuj jih kot kompleta brez preverjanja celotne zasnove.`,
  },
}[locale];

enhanceApplianceUi();
const applianceGrid = form.querySelector(".appliance-grid");
const profileAppliances = [...form.querySelectorAll("[data-appliance]")].map((input) => ({
  id: input.dataset.applianceId,
  hours: Number(input.dataset.hours),
  quantity: 1,
}));
mountUsageProfiles({
  locale,
  form,
  applianceGrid,
  appliances: profileAppliances,
  onChange: updateApplianceUi,
  onSelect: (profile) => track("usage_profile_selected", { market: locale, profile }),
});

let currentStep = 1;
let latestResult = null;
let latestShareUrl = "";
let resultRevision = 0;
showStep(1);
updateApplianceUi();

root.addEventListener("click", async (event) => {
  const next = event.target.closest("[data-next]");
  const back = event.target.closest("[data-back]");
  const edit = event.target.closest("[data-edit]");
  const share = event.target.closest("[data-share-result]");
  const affiliate = event.target.closest("[data-affiliate-product]");
  const stepTarget = event.target.closest("[data-step-target]");
  const applianceCard = event.target.closest("[data-appliance-card]");

  if (applianceCard && !event.target.closest("input, select, button, a, label")) {
    const checkbox = applianceCard.querySelector("[data-appliance]");
    if (checkbox) {
      checkbox.checked = !checkbox.checked;
      checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
  if (stepTarget && !stepTarget.disabled) showStep(Number(stepTarget.dataset.stepTarget));
  if (next) { track("calculator_started", { source: "next_button" }); showStep(Math.min(3, currentStep + 1)); }
  if (back) showStep(Math.max(1, currentStep - 1));
  if (edit) showStep(2);
  if (share && latestResult && latestShareUrl) {
    const original = share.textContent;
    const copied = await copyText(buildResultShareText(latestResult, locale, latestShareUrl));
    share.textContent = copied ? labels.copied : labels.copyFailed;
    if (copied) track("calculator_result_shared", { market: locale, method: "copy", source: "result" });
    setTimeout(() => { if (share.isConnected) share.textContent = original; }, 1800);
  }
  if (affiliate) {
    trackAffiliateClick(affiliate, track);
  }
});

root.addEventListener("toggle", (event) => {
  const details = event.target?.closest?.("[data-product-alternatives]");
  if (!details?.open) return;
  track("product_alternatives_opened", {
    market: locale,
    category: details.dataset.category || "unknown",
  });
}, true);

form.addEventListener("change", () => {
  invalidateResult();
  updateApplianceUi();
});
form.addEventListener("input", () => {
  invalidateResult();
  track("calculator_started", { source: "form_input" });
  updateApplianceUi();
});
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await calculateAndRender({ source: "form_submit" });
});

const initialSetup = decodeExpansionSetupQuery(
  window.location.search,
  [...form.querySelectorAll("[data-appliance]")].map((input) => input.dataset.applianceId),
);
if (initialSetup) {
  applyInitialSetup(initialSetup);
  track("calculator_prefilled", { market: locale, source: "shared_url", applianceCount: initialSetup.applianceIds.length });
  void calculateAndRender({ source: "shared_url" });
}

function showStep(step) {
  currentStep = step;
  for (const section of steps) {
    const active = Number(section.dataset.formStep) === step;
    section.hidden = !active;
    section.classList.toggle("is-visible", active);
  }
  for (const button of stepButtons) {
    const target = Number(button.dataset.stepTarget);
    button.classList.toggle("is-active", target === step);
    button.classList.toggle("is-complete", target < step);
    button.disabled = target > step;
  }
}

function invalidateResult() {
  // A changed sizing input invalidates the old electrical recommendation AND its
  // merchant links immediately, even if an earlier catalog request is in flight.
  resultRevision += 1;
  latestResult = null;
  latestShareUrl = "";
  result.replaceChildren();
  if (currentStep === 3) showStep(2);
}

async function calculateAndRender({ source }) {
  invalidateResult();
  const revision = resultRevision;
  const recordIntent = isDeliberateExpansionCalculation(source);
  const selected = [...form.querySelectorAll("[data-appliance]:checked")];
  if (!selected.length) {
    error.textContent = labels.required;
    error.hidden = false;
    return false;
  }

  const appliances = selected.map(readAppliance);
  if (appliances.some((item) => !validAppliance(item))) {
    error.textContent = labels.invalid;
    error.hidden = false;
    return false;
  }

  error.hidden = true;
  const data = new FormData(form);
  const calculation = calculateSetup({
    locale,
    appliances,
    autonomyDays: Number(data.get("autonomyDays")),
    season: data.get("season"),
    batteryType: data.get("batteryType"),
    systemVoltage: data.get("systemVoltage"),
  });
  const shareConfig = {
    appliances: [...form.querySelectorAll("[data-appliance]")].map(readAppliance),
    autonomyDays: data.get("autonomyDays"),
    season: data.get("season"),
    batteryType: data.get("batteryType"),
    systemVoltage: data.get("systemVoltage"),
  };
  latestResult = calculation;
  latestShareUrl = buildExpansionSetupUrl(shareConfig, locale, window.location.origin);
  renderResult(calculation);
  if (recordIntent) track("calculation_completed", {
    dailyWh: calculation.dailyWh,
    batteryAh: calculation.batteryAh,
    solarWatts: calculation.solarWatts,
    systemVoltage: calculation.systemVoltage,
    applianceCount: selected.length,
    hasCustomAppliance: appliances.some((item) => item.id === "custom"),
    batteryType: calculation.batteryType,
    season: data.get("season"),
    source,
  });
  showStep(3);

  // Recommendations are deliberately loaded only after the core calculation is
  // complete. A broken catalog, affiliate parser or recommendation module must
  // never prevent the calculator itself from starting or showing a result.
  if (locale === "pt") await renderPortugalProducts(calculation, revision, recordIntent);
  if (locale === "si") await renderSloveniaProducts(calculation, revision, recordIntent);
  if (locale === "ro") await renderRomaniaProducts(calculation, revision, recordIntent);
  return true;
}

function enhanceApplianceUi() {
  const grid = form.querySelector(".appliance-grid");
  if (!grid || grid.dataset.enhanced === "true") return;
  grid.dataset.enhanced = "true";

  for (const choice of [...grid.querySelectorAll(".choice-card")]) {
    const input = choice.querySelector("[data-appliance]");
    if (!input) continue;
    const id = input.dataset.applianceId;
    const article = document.createElement("article");
    article.className = `appliance-card${input.checked ? " is-selected" : ""}`;
    article.dataset.applianceCard = id;
    input.id = `expansion-${locale}-${id}`;

    const copy = document.createElement("label");
    copy.className = "appliance-copy";
    copy.htmlFor = input.id;
    copy.innerHTML = `<strong>${escapeHtml(input.dataset.name)}</strong><small>${escapeHtml(input.dataset.watts)} W</small>`;

    const controls = document.createElement("span");
    controls.className = "appliance-controls";
    controls.innerHTML = `<label class="mini-field"><input type="number" min="0.01" max="24" step="0.05" inputmode="decimal" value="${escapeHtml(input.dataset.hours)}" data-hours aria-label="${escapeHtml(`${input.dataset.name} · ${labels.hours}`)}"> ${escapeHtml(labels.hours)}</label><label class="mini-field"><input type="number" min="1" max="20" step="1" inputmode="numeric" value="1" data-quantity aria-label="${escapeHtml(`${input.dataset.name} · ${labels.quantity}`)}"> ${escapeHtml(labels.quantity)}</label>`;

    input.remove();
    article.append(input, copy, controls);
    choice.replaceWith(article);
  }

  grid.insertAdjacentHTML("beforeend", `<article class="appliance-card is-custom" data-appliance-card="custom"><input id="expansion-${locale}-custom" type="checkbox" name="appliance" value="custom" data-appliance data-appliance-id="custom" data-name="${escapeHtml(labels.custom)}" data-watts="50" data-hours="1" data-ac="false" data-surge="1"><label class="appliance-copy" for="expansion-${locale}-custom"><strong>${escapeHtml(labels.custom)}</strong><small>${escapeHtml(labels.customHint)}</small></label><span class="appliance-controls custom-appliance-controls"><label class="mini-field custom-name-field"><input type="text" maxlength="60" value="${escapeHtml(labels.custom)}" data-custom-name aria-label="${escapeHtml(labels.customName)}"></label><label class="mini-field"><input type="number" min="1" max="10000" step="1" inputmode="numeric" value="50" data-watts aria-label="${escapeHtml(labels.watts)}"> ${escapeHtml(labels.watts)}</label><label class="mini-field"><input type="number" min="0.01" max="24" step="0.05" inputmode="decimal" value="1" data-hours aria-label="${escapeHtml(labels.hours)}"> ${escapeHtml(labels.hours)}</label><label class="mini-field"><input type="number" min="1" max="20" step="1" inputmode="numeric" value="1" data-quantity aria-label="${escapeHtml(labels.quantity)}"> ${escapeHtml(labels.quantity)}</label><label class="mini-field custom-select-field"><select data-ac aria-label="AC/DC"><option value="false">${escapeHtml(labels.dc)}</option><option value="true">${escapeHtml(labels.ac)}</option></select></label><label class="mini-field custom-select-field"><select data-surge aria-label="Surge"><option value="1">${escapeHtml(labels.noSurge)}</option><option value="2">${escapeHtml(labels.motorSurge)}</option></select></label></span></article>`);

  const advanced = form.querySelector(".advanced-grid");
  if (advanced && !form.querySelector("[data-appliance-summary]")) {
    advanced.insertAdjacentHTML("beforebegin", `<div class="appliance-summary" data-appliance-summary><span>${escapeHtml(labels.selected)}: <strong data-selected-count>0</strong></span><span>${escapeHtml(labels.estimated)}: <strong data-live-consumption>0 Wh</strong></span></div>`);
  }
}

function readAppliance(input) {
  const card = input.closest("[data-appliance-card]") || input.closest(".choice-card");
  const id = input.dataset.applianceId;
  const custom = id === "custom";
  return {
    id,
    selected: input.checked,
    name: custom ? card?.querySelector("[data-custom-name]")?.value.trim() : input.dataset.name,
    watts: Number(custom ? card?.querySelector("[data-watts]:not([data-appliance])")?.value : input.dataset.watts),
    hours: Number(card?.querySelector("[data-hours]:not([data-appliance])")?.value ?? input.dataset.hours),
    quantity: Number(card?.querySelector("[data-quantity]:not([data-appliance])")?.value ?? 1),
    ac: custom ? card?.querySelector("[data-ac]:not([data-appliance])")?.value === "true" : input.dataset.ac === "true",
    surge: Number(custom ? card?.querySelector("[data-surge]:not([data-appliance])")?.value : (input.dataset.surge || 1)),
  };
}

function validAppliance(item) {
  return Boolean(item.name) && item.name.length <= 60
    && Number.isFinite(item.watts) && item.watts >= 1 && item.watts <= 10000
    && Number.isFinite(item.hours) && item.hours >= 0.01 && item.hours <= 24
    && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 20
    && Number.isFinite(item.surge) && item.surge >= 1 && item.surge <= 5;
}

function updateApplianceUi() {
  const appliances = [...form.querySelectorAll("[data-appliance]")].map(readAppliance);
  for (const item of appliances) {
    form.querySelector(`[data-appliance-card="${cssEscape(item.id)}"]`)?.classList.toggle("is-selected", item.selected);
  }
  const selected = appliances.filter((item) => item.selected);
  const consumption = selected.reduce((sum, item) => {
    if (!validAppliance(item)) return sum;
    return sum + item.watts * item.hours * item.quantity;
  }, 0);
  const count = form.querySelector("[data-selected-count]");
  const total = form.querySelector("[data-live-consumption]");
  if (count) count.textContent = String(selected.length);
  if (total) total.textContent = `${Math.round(consumption)} Wh`;
}

function applyInitialSetup(setup) {
  const selectedIds = new Set(setup.applianceIds);
  for (const input of form.querySelectorAll("[data-appliance]")) {
    input.checked = selectedIds.has(input.dataset.applianceId);
    const state = setup.applianceState?.[input.dataset.applianceId];
    if (!state) continue;
    const card = input.closest("[data-appliance-card]");
    if (card?.querySelector("[data-hours]:not([data-appliance])")) card.querySelector("[data-hours]:not([data-appliance])").value = state.hours;
    if (card?.querySelector("[data-quantity]:not([data-appliance])")) card.querySelector("[data-quantity]:not([data-appliance])").value = state.quantity;
    if (input.dataset.applianceId === "custom") {
      card.querySelector("[data-custom-name]").value = state.name;
      card.querySelector("[data-watts]:not([data-appliance])").value = state.watts;
      card.querySelector("[data-ac]:not([data-appliance])").value = String(state.ac);
      card.querySelector("[data-surge]:not([data-appliance])").value = state.surge;
    }
  }
  setChecked("autonomyDays", setup.autonomyDays);
  setChecked("season", setup.season);
  form.elements.batteryType.value = setup.batteryType;
  form.elements.systemVoltage.value = setup.systemVoltage;
  updateApplianceUi();
}

function setChecked(name, value) {
  const input = form.querySelector(`[name="${name}"][value="${value}"]`);
  if (input) input.checked = true;
}

function renderResult(value) {
  const remainingWarnings = value.warnings.filter((item) => item !== value.dcLoadVoltageWarning);
  const warnings = remainingWarnings.length ? `<ul>${remainingWarnings.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "";
  const voltageNotice = renderDcLoadVoltageNotice(value.dcLoadVoltageWarning, locale);
  const verdict = buildPlainLanguageVerdict(value, locale);
  // The electrical verdict and warnings always precede any purchase route;
  // incomplete routes must disclose their missing categories before offers.
  result.innerHTML = `<p class="result-summary">${escapeHtml(verdict)}</p>${voltageNotice}${warnings}<div data-featured-products hidden></div><div class="result-grid"><article class="result-card"><span>${labels.daily}</span><strong>${value.dailyWh} Wh</strong></article><article class="result-card"><span>${labels.battery}</span><strong>${value.batteryAh} Ah / ${value.batteryWh} Wh</strong><small>${escapeHtml(value.batteryLabel)}</small></article><article class="result-card"><span>${labels.solar}</span><strong>${value.solarWatts} Wp</strong></article><article class="result-card"><span>${labels.inverter}</span><strong>${value.inverterWatts} W</strong></article><article class="result-card"><span>${labels.mppt}</span><strong>${value.controllerAmps} A</strong></article><article class="result-card"><span>${labels.voltage}</span><strong>${value.systemVoltage} V</strong></article></div><div data-product-recommendations aria-live="polite" id="expansion-product-recommendations">${renderProductLoading()}</div>${renderResultGuides()}${renderComponentPlan(value)}<div class="step-actions"><button class="button button-primary" type="button" data-share-result>${labels.share}</button><button class="button button-secondary" type="button" data-edit>${labels.again}</button></div>`;
}

async function renderPortugalProducts(calculation, revision, recordIntent) {
  const target = result.querySelector("[data-product-recommendations]"); if (!target) return;
  try {
    const { buildPortugalRecommendations, loadPortugalProductCatalog, portugalRecommendationCoverage , hasExpansionSourceGaps } = await import("./pt-recommendations.js?v=20261117-pq-region1");
    const catalog = await loadPortugalProductCatalog();
    if (revision !== resultRevision || !target.isConnected) return;
    const recommendations = buildPortugalRecommendations(catalog, calculation, 3);
    const sourceGap = hasExpansionSourceGaps(catalog);
    const coverage = portugalRecommendationCoverage(recommendations);
    const products = orderedExpansionProducts(recommendations);
    const routePriority = trackProductCoverage(recommendations, calculation, sourceGap, recordIntent);
    if (recordIntent) track("product_recommendations_rendered", { market: "pt", solar_panel_covered: coverage.solarPanel, power_station_covered: coverage.powerStation, product_count: products.length });
    if (!products.length) { target.innerHTML = sourceGap ? renderPartialSourceNotice() : `${renderNoVerifiedProducts()}${renderInverterGapGuide(routePriority, calculation, sourceGap)}`; trackRenderedProductChoices(target); return; }
    const portableGap = coverage.powerStation ? "" : `<p class="result-products-empty">${escapeHtml(labels.noPortableFit)}</p>`;
    target.innerHTML = renderProductSection("pt-products-title", products, portableGap, routePriority, sourceGap, calculation);
    renderFeaturedProducts(products, routePriority, sourceGap);
    trackRenderedProductChoices(target);
  } catch {
    if (revision !== resultRevision || !target.isConnected) return;
    if (recordIntent) trackCatalogUnavailable();
    target.innerHTML = renderCatalogUnavailable();
    trackRenderedProductChoices(target);
  }
}

async function renderSloveniaProducts(calculation, revision, recordIntent) {
  const target = result.querySelector("[data-product-recommendations]"); if (!target) return;
  try {
    const { buildSloveniaRecommendations, loadSloveniaProductCatalog , hasExpansionSourceGaps } = await import("./si-recommendations.js?v=20261117-pq-region1");
    const catalog = await loadSloveniaProductCatalog();
    if (revision !== resultRevision || !target.isConnected) return;
    const recommendations = buildSloveniaRecommendations(catalog, calculation, 3);
    const sourceGap = hasExpansionSourceGaps(catalog);
    const products = orderedExpansionProducts(recommendations);
    const routePriority = trackProductCoverage(recommendations, calculation, sourceGap, recordIntent);
    if (recordIntent) track("product_recommendations_rendered", { market: "si", solar_panel_covered: recommendations.solar_panel.length > 0, power_station_covered: recommendations.power_station.length > 0, product_count: products.length });
    if (!products.length) { target.innerHTML = sourceGap ? renderPartialSourceNotice() : `${renderNoVerifiedProducts()}${renderInverterGapGuide(routePriority, calculation, sourceGap)}`; trackRenderedProductChoices(target); return; }
    const portableGap = recommendations.power_station.length ? "" : `<p class="result-products-empty">${escapeHtml(labels.noPortableFit)}</p>`;
    target.innerHTML = renderProductSection("si-products-title", products, portableGap, routePriority, sourceGap, calculation);
    renderFeaturedProducts(products, routePriority, sourceGap);
    trackRenderedProductChoices(target);
  } catch {
    if (revision !== resultRevision || !target.isConnected) return;
    if (recordIntent) trackCatalogUnavailable();
    target.innerHTML = renderCatalogUnavailable();
    trackRenderedProductChoices(target);
  }
}

async function renderRomaniaProducts(calculation, revision, recordIntent) {
  const target = result.querySelector("[data-product-recommendations]"); if (!target) return;
  try {
    const { buildRomaniaRecommendations, loadRomaniaProductCatalog , hasExpansionSourceGaps } = await import("./ro-recommendations.js?v=20261120-oxe-ron1");
    const catalog = await loadRomaniaProductCatalog();
    if (revision !== resultRevision || !target.isConnected) return;
    const recommendations = buildRomaniaRecommendations(catalog, calculation, 3);
    const sourceGap = hasExpansionSourceGaps(catalog);
    const products = orderedExpansionProducts(recommendations);
    const routePriority = trackProductCoverage(recommendations, calculation, sourceGap, recordIntent);
    if (recordIntent) track("product_recommendations_rendered", { market: "ro", solar_panel_covered: recommendations.solar_panel.length > 0, power_station_covered: recommendations.power_station.length > 0, product_count: products.length });
    if (!products.length) { target.innerHTML = sourceGap ? renderPartialSourceNotice() : `${renderNoVerifiedProducts()}${renderInverterGapGuide(routePriority, calculation, sourceGap)}`; trackRenderedProductChoices(target); return; }
    const portableGap = recommendations.power_station.length ? "" : `<p class="result-products-empty">${escapeHtml(labels.noPortableFit)}</p>`;
    target.innerHTML = renderProductSection("ro-products-title", products, portableGap, routePriority, sourceGap, calculation);
    renderFeaturedProducts(products, routePriority, sourceGap);
    trackRenderedProductChoices(target);
  } catch {
    if (revision !== resultRevision || !target.isConnected) return;
    if (recordIntent) trackCatalogUnavailable();
    target.innerHTML = renderCatalogUnavailable();
    trackRenderedProductChoices(target);
  }
}

function trackProductCoverage(recommendations, calculation, sourceGap, recordIntent) {
  const priority = expansionPurchaseRoutePriority(recommendations, calculation, locale);
  const { coverage } = priority;
  // A shared-link preview has no deliberate user action behind it. Keep the
  // recommendation route, including partial-source messaging, but do not
  // manufacture GA4 purchase intent or supply-gap evidence from page loads.
  if (!recordIntent) return priority;
  // A mixed catalog with a failed merchant source is NOT evidence that an
  // inverter is truly missing from the market. Keep healthy offers visible,
  // but exclude the partial result from verified supply-gap measurements.
  if (sourceGap) { trackCatalogUnavailable(); return priority; }
  // GA4 can count verified inverter gaps by eventName without requiring an
  // event-scoped missing_categories dimension. Do not send electrical inputs.
  track(expansionSupplyEventName(classifyExpansionSupplyOutcome(priority)), { market: locale });
  track("product_coverage_calculated", {
    market: locale,
    required_categories: coverage.required.length,
    covered_categories: coverage.covered.length,
    missing_categories: coverage.missing.join(","),
  });
  if (priority.preferPortable) {
    track("purchase_route_prioritized", {
      market: locale,
      purchase_route: "portable",
      missing_categories: coverage.missing.join(","),
      component_product_count: priority.componentProductCount,
    });
  }
  return priority;
}

function trackCatalogUnavailable() { track(expansionSupplyEventName("unavailable"), { market: locale }); }
function renderCatalogUnavailable() { return `<p class="result-products-empty" data-recommendation-unavailable>${escapeHtml(labels.catalogUnavailable)}</p>`; }
function renderNoVerifiedProducts() { return `<p class="result-products-empty" data-recommendation-empty>${escapeHtml(labels.noProducts)}</p>`; }
function renderPartialSourceNotice() { return `<p class="result-products-empty" data-recommendation-partial-source>${escapeHtml(labels.partialSourceUnavailable)}</p>`; }
function renderProductLoading() { return `<p class="result-products-loading" data-recommendation-loading>${escapeHtml(labels.loadingProducts)}</p>`; }
// Register freshly rendered offers with the viewport observer. A product choice
// is not an impression until at least half of its link is actually visible;
// recording every inserted card would inflate the conversion denominator.
function trackRenderedProductChoices(target) {
  if (!target?.isConnected) return false;
  return scanVisibleProductChoices();
}
function renderResultGuides() { const config = expansionResultGuides(locale); return `<aside class="related result-guides" data-result-guides><h4>${escapeHtml(config.title)}</h4><p>${escapeHtml(config.intro)}</p><ul>${config.links.map((item) => `<li><a data-result-guide data-topic="${escapeHtml(item.topic)}" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`).join("")}</ul></aside>`; }
function renderComponentPlan(value) { const plan = expansionComponentPlan(locale, value); return `<section class="result-products component-plan" data-component-plan><h4>${escapeHtml(plan.title)}</h4><p>${escapeHtml(plan.intro)}</p><div class="result-grid">${plan.items.map((item) => `<article class="result-card" data-component-item="${escapeHtml(item.topic)}" data-required="${item.required}"><span>${escapeHtml(item.label)}</span><strong>${escapeHtml(item.spec)}</strong><a data-component-guide data-topic="${escapeHtml(item.topic)}" href="${escapeHtml(item.href)}">${escapeHtml(item.guideLabel)}</a></article>`).join("")}</div><p><small>${escapeHtml(plan.notice)}</small></p></section>`; }
function renderFeaturedProducts(products, routePriority, sourceGap) {
  const target = result.querySelector("[data-featured-products]");
  if (!target) return;
  const complete = selectExpansionFeaturedOffers(products, routePriority, { sourceGap });
  const featured = complete.kind === "none"
    ? selectExpansionPartialOffers(products, routePriority, { sourceGap })
    : complete;
  if (!featured.items.length) return;
  const portable = featured.kind === "portable";
  const partial = featured.kind === "partial";
  const sourceType = partial ? "result-partial" : "result-featured";
  const renderCard = (item, recommendationRole = "recommended") => {
    const merchant = expansionMerchantLabel(item.merchant);
    const solar = item.category === "solar_panel";
    const imageUrl = safeExpansionProductImageUrl(item.imageUrl);
    const image = imageUrl
      ? `<img src="${escapeHtml(imageUrl)}" width="112" height="112" loading="lazy" decoding="async" alt="" referrerpolicy="no-referrer">`
      : `<span class="featured-pick-placeholder" aria-hidden="true">✓</span>`;
    const line = expansionLinePrice(item);
    const localeTag = { pt: "pt-PT", ro: "ro-RO", si: "sl-SI" }[locale];
    const price = line?.currency ? expansionDisplayPrice(item, new Intl.NumberFormat(localeTag, { style: "currency", currency: line.currency }).format(line.totalPrice)) : "";
    const fit = solar ? labels.solarFit(item.quantity, item.powerW) : portable ? labels.powerStationFit : labels.componentFit;
    const category = portable ? labels.powerStation : expansionCategoryLabel(item.category);
    const affiliateUrl = decorateAwinAffiliateUrl(item.affiliateUrl, {
      market: locale, category: item.category, recommendationRole, source: sourceType,
    });
    const variant = portable ? (recommendationRole === "recommended" ? "portable-primary" : "portable-alternative") : "standard";
    return `<article class="featured-pick-card" data-featured-category="${escapeHtml(item.category)}">${image}<div class="featured-pick-copy"><span class="featured-pick-category">${escapeHtml(category)}${recommendationRole === "alternative" ? ` · ${escapeHtml(labels.recommendationBadges.alternative)}` : ""}</span><h6>${escapeHtml(item.name)}</h6><p>${escapeHtml(fit)}</p><small>${escapeHtml(merchant)}${solar && item.quantity > 1 ? ` · ${item.quantity} ×` : ""}</small></div><div class="featured-pick-action">${price ? `<strong data-price-basis="${solar ? "solar-subtotal" : "single-unit"}">${escapeHtml(price)}</strong>` : ""}<a href="${escapeHtml(affiliateUrl)}" target="_blank" rel="sponsored nofollow noopener" data-affiliate-product data-source="${sourceType}" data-route-priority="${partial ? "secondary" : "primary"}" data-recommendation-role="${recommendationRole}" data-cta-variant="${variant}" data-product-id="${escapeHtml(item.id)}" data-category="${escapeHtml(item.category)}" data-merchant="${escapeHtml(item.merchant)}">${escapeHtml(portable ? labels.portableViewAt(merchant) : labels.viewAt(merchant))}</a></div></article>`;
  };
  const cards = featured.items.map((item) => renderCard(item)).join("");
  const portableAlternatives = portable && featured.alternatives.length
    ? `<details class="expansion-product-alternatives" data-featured-portable-alternatives><summary><span>${escapeHtml(labels.powerStation)}</span><strong>${escapeHtml(featuredCopy.comparePortable(featured.alternatives.length))}</strong></summary><div class="result-grid featured-picks-grid">${featured.alternatives.map((item) => renderCard(item, "alternative")).join("")}</div></details>`
    : "";
  const additional = featured.remainingCount ? `<p class="expansion-featured-more">${escapeHtml(featuredCopy.more(featured.remainingCount))}</p>` : "";
  const partialWarning = partial
    ? `<p class="purchase-route-priority-note" data-partial-featured-warning>${escapeHtml(featuredCopy.partialWarning(featured.missing.map(expansionCategoryLabel).join(", ")))}</p>`
    : "";
  target.innerHTML = `<section class="featured-picks expansion-featured-picks" aria-labelledby="expansion-featured-heading" data-offer-scope="${partial ? "partial" : "complete"}"><div class="featured-picks-heading"><div><h4 id="expansion-featured-heading">${escapeHtml(partial ? featuredCopy.partialTitle : featuredCopy.title)}</h4><p>${escapeHtml(portable ? featuredCopy.portable : partial ? labels.componentRouteIntro : featuredCopy.components)}</p></div><span class="featured-picks-count">${featured.items.length}</span></div>${partialWarning}<div class="featured-picks-grid">${cards}</div>${portableAlternatives}${additional}<a class="expansion-featured-all" href="#expansion-product-recommendations">${escapeHtml(featuredCopy.all)}</a><p class="featured-picks-note">${escapeHtml(featuredCopy.note)}</p></section>`;
  target.hidden = false;
  trackRenderedProductChoices(target);
}
function renderInverterGapGuide(routePriority, calculation, sourceGap) {
  const action = expansionInverterGapAction(locale, routePriority.coverage?.missing, calculation, sourceGap);
  if (!action) return "";
  return `<aside class="inverter-gap-guide" data-inverter-gap-guide><p>${escapeHtml(action.text)}</p><a data-gap-inverter-guide href="${escapeHtml(action.href)}">${escapeHtml(action.label)}</a></aside>`;
}
function renderProductSection(id, products, gap = "", routePriority = {}, sourceGap = false, calculation = null) {
  const components = products.filter((item) => item.category !== "power_station");
  const portable = products.filter((item) => item.category === "power_station");
  const preferPortable = routePriority.preferPortable === true && portable.length > 0;
  const componentPriority = preferPortable ? "secondary" : "primary";
  const portablePriority = preferPortable ? "primary" : "secondary";

  const componentRoute = components.length
    ? `<section class="expansion-purchase-route${preferPortable ? " is-secondary" : ""}" data-purchase-route="components" data-purchase-route-priority="${componentPriority}"><h5>${escapeHtml(labels.componentRoute)}</h5><p>${escapeHtml(labels.componentRouteIntro)}</p>${renderExpansionProductCollection(components, componentPriority)}${renderPvPairingNotice(components)}${renderBatteryDischargeNotice(components, calculation)}</section>`
    : "";
  const portableRoute = portable.length
    ? `<section class="expansion-purchase-route is-portable${preferPortable ? " is-priority" : ""}" data-purchase-route="portable" data-purchase-route-priority="${portablePriority}"><h5>${escapeHtml(labels.portableRoute)}</h5><p>${escapeHtml(labels.portableRouteIntro)}</p>${renderExpansionProductCollection(portable, portablePriority)}</section>`
    : gap;
  const priorityNote = preferPortable
    ? `<p class="purchase-route-priority-note" data-purchase-route-priority-note>${escapeHtml(labels.portablePriority(routePriority.coverage.missing.map(expansionCategoryLabel).join(", ")))}</p>`
    : "";
  // When only some verified components are available and no complete portable
  // alternative exists, do not let a few buy buttons look like a full system.
  // A primary portable route already states the missing component categories.
  const missing = routePriority.coverage?.missing || [];
  const componentGapNote = !sourceGap && !preferPortable && missing.length
    ? `<p class="purchase-route-priority-note" data-component-gap-note>${escapeHtml(labels.componentGap(missing.map(expansionCategoryLabel).join(", ")))}</p>`
    : "";
  const routes = preferPortable ? `${portableRoute}${componentRoute}` : `${componentRoute}${portableRoute}`;
  const sourceNote = sourceGap ? renderPartialSourceNotice() : "";
  return `<section class="result-products" aria-labelledby="${id}"><h4 id="${id}">${labels.products}</h4><p>${labels.productsIntro}</p>${priorityNote}${sourceNote}${componentGapNote}${renderInverterGapGuide(routePriority, calculation, sourceGap)}${routes}<p><small>${labels.affiliate}</small></p></section>`;
}

function renderPvPairingNotice(components) {
  const notice = expansionPvPairingNotice(locale, components);
  if (!notice) return "";
  return `<aside class="pv-pairing-notice" data-pv-pairing-notice><p>${escapeHtml(notice.message)}</p><a data-pv-pairing-guide href="${escapeHtml(notice.href)}">${escapeHtml(notice.label)}</a></aside>`;
}

function renderBatteryDischargeNotice(components, calculation) {
  const notice = expansionBatteryDischargeNotice(locale, components, calculation);
  if (!notice) return "";
  return `<aside class="battery-discharge-notice" data-battery-discharge-notice data-required-discharge-amps="${notice.requiredAmps}"><strong>${escapeHtml(notice.title)}</strong><p>${escapeHtml(notice.message)}</p><a data-battery-discharge-guide href="${escapeHtml(notice.href)}">${escapeHtml(notice.label)}</a></aside>`;
}

function renderExpansionProductCollection(products, routePriority) {
  const groups = groupExpansionProductsForDisclosure(products);
  const primaryCards = groups
    .filter((group) => group.primary)
    .map((group) => renderExpansionProduct(group.primary, routePriority))
    .join("");
  const alternatives = groups
    .filter((group) => group.alternatives.length)
    .map((group) => renderExpansionAlternatives(group, routePriority))
    .join("");

  return `<div class="result-grid expansion-primary-products" data-primary-product-grid>${primaryCards}</div>${alternatives}`;
}

function renderExpansionAlternatives(group, routePriority) {
  const category = expansionCategoryLabel(group.category);
  return `<details class="expansion-product-alternatives" data-product-alternatives data-category="${escapeHtml(group.category)}"><summary><span>${escapeHtml(category)}</span><strong>${escapeHtml(labels.compareAlternatives(group.alternatives.length))}</strong></summary><div class="result-grid">${group.alternatives.map((item) => renderExpansionProduct(item, routePriority)).join("")}</div></details>`;
}

function orderedExpansionProducts(recommendations) { const ordered = Object.fromEntries(["battery", "solar_panel", "controller", "inverter", "dc_charger", "shore_charger", "power_station"].map((category) => [category, recommendations?.[category] || []])); return decorateExpansionRecommendations(ordered); }
function renderExpansionProduct(item, routePriority = "secondary") { const solar = item.category === "solar_panel"; const portable = item.category === "power_station"; const fit = solar ? labels.solarFit(item.quantity, item.powerW) : portable ? labels.powerStationFit : labels.componentFit; const localeTag = { pt: "pt-PT", ro: "ro-RO", si: "sl-SI" }[locale]; const linePrice = expansionLinePrice(item); const money = (amount) => new Intl.NumberFormat(localeTag, { style: "currency", currency: linePrice.currency || "EUR" }).format(amount); const price = linePrice ? `<small class="expansion-product-price" data-price-basis="${solar ? "solar-subtotal" : "single-unit"}">${escapeHtml(solar ? labels.solarSubtotal(linePrice.quantity, money(linePrice.totalPrice), money(linePrice.unitPrice)) : expansionDisplayPrice(item, money(linePrice.totalPrice)))}</small>` : ""; const category = ({ battery: labels.battery, solar_panel: labels.solar, controller: labels.mppt, inverter: labels.inverter, dc_charger: labels.dcCharger, shore_charger: labels.shoreCharger, power_station: labels.powerStation })[item.category] || item.category; const specs = expansionProductSpecs(item); const roles = item.recommendationBadges || ["alternative"]; const badges = roles.map((role) => `<span class="recommendation-role recommendation-role-${escapeHtml(role)}">${escapeHtml(labels.recommendationBadges[role])}</span>`).join(""); const merchant = expansionMerchantLabel(item.merchant); const pairing = solar ? expansionPvPairingNotice(locale, [item]) : null; const checks = labels.purchaseChecks.map((check, index) => `<span>${escapeHtml(solar && index === 0 ? pairing.powerCheck : check)}</span>`).join(""); const attributedAffiliateUrl = decorateAwinAffiliateUrl(item.affiliateUrl, { market: locale, category: item.category, recommendationRole: roles[0], routePriority }); const primaryPortable = portable && routePriority === "primary"; const ctaLabel = primaryPortable ? labels.portableViewAt(merchant) : labels.viewAt(merchant); return `<article class="result-card expansion-product-card"><div class="recommendation-roles">${badges}</div>${renderExpansionProductMedia(item)}<span>${escapeHtml(category)}</span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(fit)}</small>${specs ? `<small>${escapeHtml(specs)}</small>` : ""}${price}<div class="expansion-purchase-checks" aria-label="${escapeHtml(labels.productsIntro)}">${checks}</div><a class="button button-primary" data-affiliate-product data-source="product-card" data-recommendation-role="${escapeHtml(roles[0])}" data-route-priority="${escapeHtml(routePriority)}" data-cta-variant="${primaryPortable ? "portable-primary" : "standard"}" data-product-id="${escapeHtml(item.id)}" data-category="${escapeHtml(item.category)}" data-merchant="${escapeHtml(item.merchant || (locale === "pt" ? "allpowers_pt" : "allpowers_eu"))}" href="${escapeHtml(attributedAffiliateUrl)}" rel="sponsored nofollow noopener" target="_blank">${escapeHtml(ctaLabel)}</a></article>`; }
function expansionCategoryLabel(category) { return ({ battery: labels.battery, solar_panel: labels.solar, controller: labels.mppt, inverter: labels.inverter, dc_charger: labels.dcCharger, shore_charger: labels.shoreCharger, power_station: labels.powerStation })[category] || category; }
// Butler's verified catalogue records the UK ex-VAT merchandise price, not
// an EU delivered total. Never display it as a VAT-inclusive retail price.
function expansionDisplayPrice(item, formatted) {
  if (item.merchant !== "butler_technik") return formatted;
  const notice = {
    pt: " sem IVA; portes e custos de importação a confirmar",
    ro: " fără TVA; costurile de livrare și import se verifică la comerciant",
    si: " brez DDV; dostavo in uvozne stroške preverite pri trgovcu",
  }[locale];
  return formatted + (notice || "");
}
function expansionMerchantLabel(merchant) { return ({ allpowers_pt: "ALLPOWERS", allpowers_eu: "ALLPOWERS", powerqueen_eu: "Power Queen", oxe_ro: "OXE", oxe_si: "OXE", ampul_eu: "AMPUL", butler_technik: "Butler Technik", xdatou: "Xdatou", bluetti_eu: "BLUETTI" })[merchant] || labels.viewProduct; }
function expansionProductSpecs(item) { const specs = item.specs || {}; if (item.category === "power_station") return expansionPowerStationSpecs(item); if (item.category === "battery") return `${specs.voltageV} V · ${specs.capacityAh} Ah${specs.batteryType ? ` · ${specs.batteryType.toUpperCase()}` : ""}`; if (item.category === "controller") return `MPPT · ${specs.currentA} A`; if (item.category === "inverter") return `${specs.voltageV} V · ${specs.powerW} W · ${labels.pureSine}`; if (item.category === "dc_charger" || item.category === "shore_charger") return `${specs.currentA} A · ${(specs.chargingVoltagesV || []).join("/")} V`; return ""; }
function track(event, parameters) { return window.MyPowerSetupAnalytics?.track?.(event, parameters) ?? false; }
function cssEscape(value) { return globalThis.CSS?.escape ? CSS.escape(String(value)) : String(value).replace(/[^a-zA-Z0-9_-]/g, "\\$&"); }
function escapeHtml(value) { return String(value).replace(/[&<>\"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]); }
