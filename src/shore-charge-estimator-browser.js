import {estimateShoreCharge,compareShoreCurrents} from "./shore-charge-estimator.js?v=20261130-current1";
import {mountShoreBuyers} from "./shore-calculator-offers-browser.js?v=20261128-photo1";
const root=document.querySelector("[data-shore-charge-estimator]");
if(root){
 const form=root.querySelector("form"),result=root.querySelector("[data-shore-result]"),error=root.querySelector("[data-shore-error]"),status=root.querySelector("[data-shore-status]");
 const buyers=mountShoreBuyers(root);
 const f=new Intl.NumberFormat(root.dataset.locale,{maximumFractionDigits:2});
 const fmt=(n,u)=>f.format(n)+" "+u;
 const up=(n)=>Math.ceil(n*100-1e-8)/100;
 const down=(n)=>Math.floor(n*100+1e-8)/100;
 const write=(key,value)=>root.querySelector('[data-shore-value="'+key+'"]').textContent=value;
 function clear(){buyers?.clear();result.hidden=true;error.hidden=true;}
 const compare=root.querySelector("[data-shore-current-compare]");
 const labels={
  cs:{selected:"Zadaná nabíječka",hours:"Min. čas",input:"Odhad proudu AC",battery:"Rezerva baterie/BMS",ac:"Rezerva přípojky",met:"Splňuje čas v modelu",slow:"Delší nabíjení",blocked:"Mimo zadané limity",none:"Bez čistého dobíjení",use:"Použít tento proud"},
  sk:{selected:"Zadaná nabíjačka",hours:"Min. čas",input:"Odhad prúdu AC",battery:"Rezerva batérie/BMS",ac:"Rezerva prípojky",met:"Spĺňa čas v modeli",slow:"Dlhšie nabíjanie",blocked:"Mimo zadaných limitov",none:"Bez čistého dobíjania",use:"Použiť tento prúd"},
  pl:{selected:"Wybrana ładowarka",hours:"Min. czas",input:"Szacowany prąd AC",battery:"Zapas akumulatora/BMS",ac:"Zapas przyłącza",met:"Spełnia czas w modelu",slow:"Dłuższe ładowanie",blocked:"Poza podanymi limitami",none:"Brak ładowania netto",use:"Użyj tego prądu"}
 }[root.dataset.locale];
 function renderCompare(input){
  if(!compare||!labels)return;
  const rows=compareShoreCurrents(input);if(!rows)return;
  const grid=compare.querySelector("[data-shore-current-grid]");grid.replaceChildren();
  const add=(parent,tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;parent.append(el);return el;};
  for(const row of rows){
   const card=document.createElement("div");card.className="shore-current-card"+(row.selected?" is-current":"");grid.append(card);
   add(card,"strong",fmt(row.amps,"A"),"shore-current-amps");
   if(row.selected)add(card,"small",labels.selected);
   add(card,"span",!row.within?labels.blocked:row.netA<=0?labels.none:row.targetMet?labels.met:labels.slow,"shore-current-state"+(row.targetMet?" is-met":""));
   const dl=document.createElement("dl");card.append(dl);
   for(const [label,value] of [[labels.hours,row.minimumHours===null?"—":fmt(up(row.minimumHours),"h")],[labels.input,fmt(up(row.inputA),"A")],[labels.ac,fmt(down(row.acRemainingA),"A")],[labels.battery,fmt(down(row.batteryRemainingA),"A")]]){add(dl,"dt",label);add(dl,"dd",value);}
   if(!row.selected&&row.within){const button=add(card,"button",labels.use);button.type="button";button.addEventListener("click",()=>{const field=form.elements.namedItem("chargerA");field.value=String(row.amps);field.dispatchEvent(new Event("input",{bubbles:true}));field.focus();});}
  }
 }

 const advanced=root.querySelector("[data-shore-advanced]"),assumptions=root.querySelector("[data-shore-assumptions]");
 function refreshAssumptions(){if(assumptions){const v=name=>form.elements.namedItem(name).value;const show=(name,unit)=>v(name)===""?"—":fmt(Number(v(name)),unit);assumptions.textContent=show("chargeVoltage","V")+" · "+show("efficiency","%")+" · PF "+(v("pf")===""?"—":f.format(Number(v("pf"))));}}
 form.addEventListener("input",refreshAssumptions);
 form.addEventListener("change",refreshAssumptions);
 form.addEventListener("invalid",event=>{if(advanced?.contains(event.target))advanced.open=true;},true);
 form.addEventListener("input",clear);
 form.addEventListener("change",clear);
 form.elements.namedItem("systemVoltage").addEventListener("change",()=>{const v=form.elements.namedItem("systemVoltage").value;form.elements.namedItem("chargeVoltage").value=v==="24"?"28.8":"14.4";refreshAssumptions();});
 form.addEventListener("submit",event=>{
  event.preventDefault();clear();
  const input=Object.fromEntries(new FormData(form));
  const e=estimateShoreCharge(input);
  if(!e){if(advanced)advanced.open=true;error.hidden=false;return;}
  write("hours",e.minimumHours===null?"—":fmt(up(e.minimumHours),"h"));
  write("missing",fmt(e.missingAh,"Ah"));
  write("required",fmt(up(e.requiredA),"A"));
  write("ceiling",fmt(down(e.outputCeiling),"A"));
  write("candidate",e.candidateA===null?root.dataset.noCandidate:fmt(e.candidateA,"A"));
  write("input",fmt(up(e.inputW),"W")+" / "+fmt(up(e.inputA),"A"));
  write("reserve",fmt(down(e.acRemainingA),"A"));
  write("battery",fmt(down(e.batteryRemainingA),"A"));
  status.textContent=!e.within?root.dataset.over:e.netA<=0?root.dataset.noCharge:e.targetMet?root.dataset.met:root.dataset.slow;
  status.classList.toggle("note",!e.targetMet);
  renderCompare(input);
  result.hidden=false;
  const heading=root.querySelector("[data-shore-result-heading]");
  if(heading){heading.focus({preventScroll:true});heading.scrollIntoView({block:"start",behavior:"auto"});}
  void buyers?.update(input);
 });
 refreshAssumptions();
 form.hidden=false;
}
