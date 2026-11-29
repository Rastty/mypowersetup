import { estimateFridgeConsumption } from "./fridge-estimator.js?v=20261129-measured1";
import { buildFridgeEstimateAutonomyUrl, buildFridgeEstimateCapacityUrl, buildFridgeEstimateSolarUrl } from "./calculator-handoff.js?v=20261129-fridge-solar1";
const root = document.querySelector("[data-fridge-estimator]");
if (root) {
  const form = root.querySelector("[data-fridge-form]");
  const panel = root.querySelector("[data-fridge-result]");
  const link = root.querySelector("[data-fridge-handoff]");
  const capacityLink = root.querySelector("[data-fridge-capacity-handoff]");
  const solarLink = root.querySelector("[data-fridge-solar-handoff]");
  const error = root.querySelector("[data-fridge-error]");
  const limit = root.querySelector("[data-fridge-limit]");
  const locale = root.dataset.fridgeLocale;
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const mode=form.elements.namedItem("mode"), estimateFields=root.querySelector("[data-fridge-estimate-fields]"), measuredFields=root.querySelector("[data-fridge-measured-fields]");
  const modeResult=root.querySelector("[data-fridge-mode-result]"),transfer=root.querySelector("[data-fridge-transfer]");
  function syncMode(){
    if(!mode||!estimateFields||!measuredFields)return;
    const measured=mode.value==="measured";
    for(const [group,active] of [[estimateFields,!measured],[measuredFields,measured]]){
      group.hidden=!active;group.querySelectorAll("input,select").forEach(field=>{field.disabled=!active;});
    }
    const unit=form.elements.namedItem("energyUnit"),energy=form.elements.namedItem("measuredEnergy");
    energy.max=unit.value==="kwh"?"140":"140000";
    energy.placeholder=unit.value==="kwh"?"0.85":"850";
  }
  function clear() {
    panel.hidden = true;
    if(transfer)transfer.hidden=true;
    link.hidden = true;
    link.removeAttribute("href");
    if (capacityLink) { capacityLink.hidden = true; capacityLink.removeAttribute("href"); }
    if(solarLink){solarLink.hidden=true;solarLink.removeAttribute("href");}
    error.hidden = true;
    limit.hidden = true;
  }
  form.addEventListener("input", clear);
  form.addEventListener("change", event => {if(event.target.name==="energyUnit")form.elements.namedItem("measuredEnergy").value="";syncMode();clear();});
  syncMode();
  form.addEventListener("submit", event => {
    event.preventDefault();
    clear();
    const result = estimateFridgeConsumption(Object.fromEntries(new FormData(form)));
    if (!result) { error.hidden = false; return; }
    root.querySelector("[data-fridge-wh]").textContent = format.format(result.fridgeWh) + " Wh";
    root.querySelector("[data-total-wh]").textContent = format.format(result.totalWh) + " Wh";
    const href = result.handoffWh === null ? null : buildFridgeEstimateAutonomyUrl(result.handoffWh, locale);
    if (href) { link.href = href; link.hidden = false; }
    else limit.hidden = false;
    if (capacityLink && result.handoffWh !== null) {
      const capacityHref = buildFridgeEstimateCapacityUrl(result.handoffWh, locale);
      if (capacityHref) { capacityLink.href = capacityHref; capacityLink.hidden = false; }
    }
    if(solarLink&&result.handoffWh!==null){const href=buildFridgeEstimateSolarUrl(result.handoffWh,locale);if(href){solarLink.href=href;solarLink.hidden=false;}}
    if(modeResult)modeResult.textContent=mode?.value==="measured"?modeResult.dataset.measured:modeResult.dataset.estimate;
    if(transfer&&result.handoffWh!==null){transfer.querySelector("[data-fridge-transfer-wh]").textContent=format.format(result.handoffWh)+" Wh";transfer.hidden=false;}
    panel.hidden = false;
    const heading=root.querySelector("[data-fridge-result-heading]");
    if(heading){heading.focus({preventScroll:true});heading.scrollIntoView({block:"start",behavior:"auto"});}
  });
  form.hidden = false;
}
