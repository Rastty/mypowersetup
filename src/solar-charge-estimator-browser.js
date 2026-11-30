import { estimateSolarCharge, compareSolarUpgrades } from "./solar-charge-estimator.js?v=20261130-upgrade1";
import { buildCalculatorHandoffUrl } from "./calculator-handoff.js?v=20261127-fridge-estimate1";
import { mountSolarCalculatorBuyers } from "./solar-calculator-offers-browser.js?v=20261129-solar-card1";
const root=document.querySelector("[data-solar-charge-estimator]");
if(root){
  const form=root.querySelector("form"),result=root.querySelector("[data-charge-result]"),error=root.querySelector("[data-charge-error]");
  const current=root.querySelector("[data-charge-current]"),upgrade=root.querySelector("[data-charge-upgrade]"),limit=root.querySelector("[data-charge-limit]");
  const buyerRoot=root.querySelector("[data-charge-buyers-root]");
  const buyers=mountSolarCalculatorBuyers(buyerRoot);
  const buyerTarget=root.querySelector("[data-charge-buyer-target]");
  const enough=root.querySelector("[data-charge-enough]"),unsupported=root.querySelector("[data-charge-unsupported]");
  const format=new Intl.NumberFormat(root.dataset.locale,{maximumFractionDigits:2});
  const fmt=(n,unit)=>format.format(n)+" "+unit;
  function clear(){
    result.hidden=true;error.hidden=true;limit.hidden=true;
    buyers?.invalidate();
    if(enough)enough.hidden=true;
    if(unsupported)unsupported.hidden=true;
    for(const a of [current,upgrade]){a.hidden=true;a.removeAttribute("href");}
  }
  function showLink(link,watts,estimate){
    // Use the existing solar sizing -> MPPT validated handoff, not a new
    // receiving route. Only Wp, nominal system voltage and chemistry transfer.
    const href=buildCalculatorHandoffUrl({intent:"solar-sizing",locale:root.dataset.locale,result:{solarWatts:watts,systemVoltage:estimate.systemVoltage},inputs:{batteryType:estimate.batteryType}});
    if(href){link.href=href;link.querySelector("span").textContent=fmt(watts,"Wp");link.hidden=false;}
    return Boolean(href);
  }
  const weather=root.querySelector("[data-charge-weather]");
  const labels={
    cs:{sun:"Ekv. slunce/den",net:"Přebytek / deficit",days:"Doba dobití",wp:"Minimum pro cíl",current:"Zadaný scénář",choose:"Použít tento scénář"},
    sk:{sun:"Ekv. slnko/deň",net:"Prebytok / deficit",days:"Čas dobitia",wp:"Minimum pre cieľ",current:"Zadaný scenár",choose:"Použiť tento scenár"},
    pl:{sun:"Ekw. słońce/dobę",net:"Nadwyżka / deficyt",days:"Czas ładowania",wp:"Minimum do celu",current:"Wybrany scenariusz",choose:"Użyj tego scenariusza"}
  }[root.dataset.locale];
  function renderWeather(input){
    if(!weather||!labels)return;
    const selected=Number(input.sunHours),hours=[...new Set([1,2,4,6,selected])].sort((a,b)=>a-b);
    weather.replaceChildren();
    const add=(parent,tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;parent.append(el);return el;};
    for(const h of hours){
      const e=estimateSolarCharge({...input,sunHours:h});if(!e)continue;
      const card=document.createElement("div");card.className="solar-weather-card";weather.append(card);
      if(h===selected)card.classList.add("is-current");
      add(card,"small",labels.sun);
      add(card,"strong",fmt(h,"h"),"solar-weather-hours");
      if(h===selected)add(card,"span",labels.current,"solar-weather-current");
      const dl=document.createElement("dl");card.append(dl);
      for(const [label,value] of [[labels.net,(e.surplusWh>0?"+":"")+fmt(e.surplusWh,"Wh")],[labels.days,e.days===null?root.dataset.noCharge:e.days<.01?"< 0,01 "+root.dataset.dayUnit:fmt(Math.ceil(e.days*100-1e-8)/100,root.dataset.dayUnit)],[labels.wp,fmt(e.minimumWp,"Wp")]]){
        add(dl,"dt",label);add(dl,"dd",value);
      }
      if(h!==selected){
        const button=add(card,"button",labels.choose);button.type="button";
        button.addEventListener("click",()=>{const field=form.elements.namedItem("sunHours");field.value=String(h);clear();field.focus();});
      }
    }
  }
  const upgradeCompare=root.querySelector("[data-solar-upgrade-compare]");
  const upgradeLabels={
    cs:{current:"Stávající sestava",add:"Navíc",total:"Celkem",net:"Přebytek / deficit",days:"Doba dobití",yes:"Splňuje cíl v modelu",no:"Nesplňuje cíl",select:"Použít celkový výkon",reduce:"Snižte spotřebu alespoň o",max:"Nejvýše",impossible:"Ani nulová spotřeba v modelu nestačí na požadovaný čas. Potřebujete více výroby, delší čas nebo jiný zdroj.",enough:"Stávající panely v tomto modelu stačí; spotřebu nemusíte snižovat."},
    sk:{current:"Existujúca zostava",add:"Navyše",total:"Spolu",net:"Prebytok / deficit",days:"Čas dobitia",yes:"Spĺňa cieľ v modeli",no:"Nespĺňa cieľ",select:"Použiť celkový výkon",reduce:"Znížte spotrebu aspoň o",max:"Najviac",impossible:"Ani nulová spotreba v modeli nestačí na požadovaný čas. Potrebujete viac výroby, dlhší čas alebo iný zdroj.",enough:"Existujúce panely v tomto modeli stačia; spotrebu nemusíte znižovať."},
    pl:{current:"Obecny zestaw",add:"Dodatkowo",total:"Łącznie",net:"Nadwyżka / deficyt",days:"Czas ładowania",yes:"Spełnia cel w modelu",no:"Nie spełnia celu",select:"Użyj łącznej mocy",reduce:"Zmniejsz zużycie co najmniej o",max:"Maksymalnie",impossible:"Nawet zerowe zużycie w modelu nie pozwala osiągnąć celu. Potrzebujesz większej produkcji, dłuższego czasu lub innego źródła.",enough:"Obecne panele wystarczają w tym modelu; nie musisz zmniejszać zużycia."}
  }[root.dataset.locale];
  function renderUpgrades(input){
    if(!upgradeCompare||!upgradeLabels)return;
    const comparison=compareSolarUpgrades(input);if(!comparison)return;
    const summary=upgradeCompare.querySelector("[data-upgrade-saving]");
    summary.textContent=comparison.reductionWh===null?upgradeLabels.impossible:comparison.reductionWh===0?upgradeLabels.enough:upgradeLabels.reduce+" "+fmt(comparison.reductionWh,"Wh")+" / "+root.dataset.dayUnit+". "+upgradeLabels.max+" "+fmt(comparison.maxDailyWh,"Wh")+" / "+root.dataset.dayUnit+".";
    const grid=upgradeCompare.querySelector("[data-upgrade-options]");grid.replaceChildren();
    function add(parent,tag,value,cls){const node=document.createElement(tag);node.textContent=value;if(cls)node.className=cls;parent.append(node);return node;}
    for(const option of comparison.options){
      const card=document.createElement("div");card.className="solar-upgrade-card";grid.append(card);
      add(card,"small",option.additionalWp?upgradeLabels.add+" +"+fmt(option.additionalWp,"Wp"):upgradeLabels.current);
      add(card,"strong",fmt(option.totalWp,"Wp"),"solar-upgrade-total");
      add(card,"span",option.meetsTarget?upgradeLabels.yes:upgradeLabels.no,"solar-upgrade-status "+(option.meetsTarget?"is-met":"is-missed"));
      const details=document.createElement("dl");card.append(details);
      add(details,"dt",upgradeLabels.net);add(details,"dd",(option.surplusWh>0?"+":"")+fmt(option.surplusWh,"Wh"));
      add(details,"dt",upgradeLabels.days);add(details,"dd",option.days===null?root.dataset.noCharge:fmt(Math.ceil(option.days*100-1e-8)/100,root.dataset.dayUnit));
      if(option.additionalWp){
        const button=add(card,"button",upgradeLabels.select);button.type="button";
        button.addEventListener("click",()=>{const field=form.elements.namedItem("panelWp");field.value=String(option.totalWp);field.dispatchEvent(new Event("input",{bubbles:true}));field.focus();});
      }
    }
  }
  function write(key,value){root.querySelector('[data-charge-value="'+key+'"]').textContent=value;}
  form.addEventListener("input",clear);form.addEventListener("change",clear);
  form.addEventListener("submit",event=>{
    event.preventDefault();clear();
    const input=Object.fromEntries(new FormData(form));
    const e=estimateSolarCharge(input);
    if(!e){error.hidden=false;return;}
    write("missing",fmt(e.missingWh,"Wh"));write("production",fmt(e.productionWh,"Wh"));
    write("surplus",(e.surplusWh>0?"+":"")+fmt(e.surplusWh,"Wh"));
    write("days",e.days===null?root.dataset.noCharge:e.days<.01?"< 0,01 "+root.dataset.dayUnit:fmt(e.days,root.dataset.dayUnit));
    write("minimum",fmt(e.minimumWp,"Wp"));write("additional",fmt(e.additionalWp,"Wp"));
    showLink(current,e.panelWp,e);
    if(e.additionalWp>0&&!showLink(upgrade,e.minimumWp,e))limit.hidden=false;
    renderUpgrades(input);
    renderWeather(input);
    result.hidden=false;
    const heading=root.querySelector("[data-charge-result-heading]");
    if(heading){heading.focus({preventScroll:true});heading.scrollIntoView({block:"start",behavior:"auto"});}
    // The target is the total new array, never the number of panels to add.
    // Reuse existing reviewed SKU, price, freshness and click eligibility guards.
    if(e.additionalWp===0){
      if(enough)enough.hidden=false;
    }else if(e.systemVoltage===12&&e.minimumWp>=100&&e.minimumWp<=760&&buyers&&buyerTarget){
      buyerTarget.textContent=fmt(e.minimumWp,"Wp");
      void buyers.update({solarWatts:e.minimumWp,systemVoltage:e.systemVoltage});
    }else if(unsupported){
      unsupported.hidden=false;
    }
  });
  form.hidden=false;
}
