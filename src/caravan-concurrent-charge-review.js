import { verifiedBatteryContinuousDischargeAmps } from "./caravan-bms-manufacturer-proof.js?v=20261122-pq200a1-24vhigh1-pq100a1-pqdual1";
// Manufacturer charge and discharge ratings are DIFFERENT. The exact
// SuperPack NG 100Ah models have a recommended charging current of 30A and
// max continuous charging current 100A, not the 50A recommended discharge.
// https://www.victronenergy.com/media/pg/Lithium_SuperPack_NG/en/technical-data.html
const EVIDENCE="https://www.victronenergy.com/media/pg/Lithium_SuperPack_NG/en/technical-data.html";
const CHARGING=Object.freeze({
 // Separate manufacturer charge figures for the exact Group 24 Dual Purpose SKU.
 "Power Queen 12V 100Ah Dual Purpose Group 24":{recommendedA:20,maxA:100,voltageV:12,capacityAh:100,dischargeA:100,evidenceUrl:"https://www.ipowerqueen.de/products/power-queen-12v-100ah-dual-purpose-group-24-lifepo4-aussenbordmotor-batterie"},
 BAT512110740:{recommendedA:30,maxA:100,voltageV:12},
 BAT524110740:{recommendedA:30,maxA:100,voltageV:24},
 // Exact reviewed EU Power Queen product records; independently specified
 // charge values, not inferred from discharge current or capacity.
 "Power Queen 12V 200Ah Plus":{recommendedA:40,maxA:200,voltageV:12,capacityAh:200,dischargeA:200,evidenceUrl:"https://www.ipowerqueen.de/en/products/power-queen-12v-200ah-plus-lifepo4-solar-battery"},
 "Power Queen 24V 200Ah":{recommendedA:40,maxA:200,voltageV:24,capacityAh:200,dischargeA:200,evidenceUrl:"https://www.ipowerqueen.de/en/products/power-queen-24v-200ah-lifepo4-solar-battery-with-200a-bms"},
 "Power Queen 24V 100Ah Deep Cycle":{recommendedA:20,maxA:100,voltageV:24,capacityAh:100,dischargeA:100,evidenceUrl:"https://www.ipowerqueen.de/products/power-queen-lifepo4-24v-100ah-deep-cycle-solarbatterie"},
});
const CATEGORIES=["controller","dc_charger","shore_charger"];
export function reviewedBatteryChargingLimit(battery){
 if(!battery||battery.staleSource===true||battery.marketEligible===false
   ||(battery.recommendedQuantity??1)!==1)return null;
 const discharge=verifiedBatteryContinuousDischargeAmps(battery);
 const s=battery.specs;
 if(discharge===null||!s||!Object.hasOwn(CHARGING,s.bmsManufacturerModel))return null;
 const m=CHARGING[s.bmsManufacturerModel],evidenceUrl=m.evidenceUrl??EVIDENCE;
 if(discharge!==(m.dischargeA??50)||s.bmsManufacturerEvidenceUrl!==evidenceUrl
   ||s.capacityAh!==(m.capacityAh??100)||s.voltageV!==m.voltageV)return null;
 return {recommendedA:m.recommendedA,maxA:m.maxA,voltageV:m.voltageV,model:s.bmsManufacturerModel,evidenceUrl};
}
// This is a conservative SUM OF NAMEPLATE output-current ratings, not a
// prediction of simultaneous delivered current or configured charge settings.
// Do not use panel watts, inverter discharge current or minimum calculated Ah
// to infer charge limits. Unavailable/missing rows and non-single quantities
// are explicitly unknown, never treated as zero.
export function reviewConcurrentCharging(items){
 if(!Array.isArray(items))return null;
 const sources=items.filter(x=>CATEGORIES.includes(x.category));
 if(!sources.length)return null;
 const battery=items.find(x=>x.category==="battery"&&x.ready!==false)?.product;
 const limit=reviewedBatteryChargingLimit(battery);
 const components=sources.map(({category,product,ready,quantity})=>{
  const a=product?.specs?.currentA;
  return {category,amps:ready!==false&&product&&(quantity??product.recommendedQuantity??1)===1
    &&Number.isFinite(a)&&a>0?a:null};
 });
 const known=components.filter(c=>c.amps!==null);
 const sumA=Number(known.reduce((n,c)=>n+c.amps,0).toFixed(2));
 const allKnown=known.length===components.length;
 let status="unknown";
 if(limit&&sumA>limit.maxA)status="over_max";
 else if(limit&&sumA>limit.recommendedA)status="over_recommended";
 else if(limit&&allKnown)status="within_nameplate_limit";
 return {status,components,sumA,allKnown,limit};
}
const COPY={
 cs:{labels:{controller:"MPPT",dc_charger:"DC–DC",shore_charger:"síť"},title:"Kontrola souběžného nabíjení",known:"Součet jmenovitých výstupních proudů",partial:"Známá část součtu",unknown:"Nedoložený proud",limit:"Výrobce baterie: doporučeno",max:"max. trvale",over:"Součet překračuje maximální trvalý nabíjecí proud. Kompletní balíček není potvrzen, dokud odborník nenavrhne koordinované omezení zdrojů.",advice:"Součet překračuje doporučený nabíjecí proud. Ověřte nastavení všech zdrojů, aby souběžný proud odpovídal baterii.",ok:"Součet nepřekračuje doložený limit; nejde o ověření skutečného nastavení ani montáže.",missing:"Pro tuto baterii nemáme doložený nabíjecí limit nebo některý proud zdroje. Ověřte souběh u výrobce a odborníka.",proof:"Specifikace baterie"},
 sk:{labels:{controller:"MPPT",dc_charger:"DC–DC",shore_charger:"sieť"},title:"Kontrola súbežného nabíjania",known:"Súčet menovitých výstupných prúdov",partial:"Známa časť súčtu",unknown:"Nedoložený prúd",limit:"Výrobca batérie: odporúčané",max:"max. trvalo",over:"Súčet prekračuje maximálny trvalý nabíjací prúd. Kompletný balík nie je potvrdený, kým odborník nenavrhne koordinované obmedzenie zdrojov.",advice:"Súčet prekračuje odporúčaný nabíjací prúd. Overte nastavenie všetkých zdrojov.",ok:"Súčet neprekračuje doložený limit; nejde o overenie nastavenia ani montáže.",missing:"Pre túto batériu nemáme doložený nabíjací limit alebo niektorý prúd zdroja. Overte súbeh u výrobcu a odborníka.",proof:"Špecifikácia batérie"},
 pl:{labels:{controller:"MPPT",dc_charger:"DC–DC",shore_charger:"sieć"},title:"Kontrola jednoczesnego ładowania",known:"Suma znamionowych prądów wyjściowych",partial:"Znana część sumy",unknown:"Niepotwierdzony prąd",limit:"Producent akumulatora: zalecane",max:"maks. ciągły",over:"Suma przekracza maksymalny ciągły prąd ładowania. Kompletny zestaw nie jest potwierdzony, dopóki specjalista nie zaprojektuje skoordynowanego ograniczenia źródeł.",advice:"Suma przekracza zalecany prąd ładowania. Sprawdź ustawienia wszystkich źródeł.",ok:"Suma nie przekracza udokumentowanego limitu; nie jest to potwierdzenie ustawień ani montażu.",missing:"Brak udokumentowanego limitu ładowania akumulatora lub prądu źródła. Sprawdź jednoczesne ładowanie u producenta i specjalisty.",proof:"Specyfikacja akumulatora"}
};
const REPLACEMENT_COPY={
 cs:(from,to,max)=>`Původní baterie (${from}) měla limit ${max} A. Nákupní plán používá jiný doložený model (${to}); zkontrolujte jeho kapacitu, rozměry a cenu. Nastavení souběžného nabíjení ověřte s odborníkem.`,
 sk:(from,to,max)=>`Pôvodná batéria (${from}) mala limit ${max} A. Nákupný plán používa iný doložený model (${to}); skontrolujte jeho kapacitu, rozmery a cenu. Nastavenie súbežného nabíjania overte s odborníkom.`,
 pl:(from,to,max)=>`Pierwotny akumulator (${from}) miał limit ${max} A. Lista zakupów używa innego udokumentowanego modelu (${to}); sprawdź jego pojemność, wymiary i cenę. Ustawienia jednoczesnego ładowania skonsultuj ze specjalistą.`
};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function concurrentChargeReviewMarkup(review,locale){
 const t=COPY[locale];if(!review||!t)return "";
 const f=n=>new Intl.NumberFormat(locale==="cs"?"cs-CZ":locale==="sk"?"sk-SK":"pl-PL",{maximumFractionDigits:2}).format(n);
 const parts=review.components.map(c=>t.labels[c.category]+": "+(c.amps===null?t.unknown:f(c.amps)+" A")).join(" · ");
 const summary=(review.allKnown?t.known:t.partial)+": "+f(review.sumA)+" A";
 const message=review.status==="over_max"?t.over:review.status==="over_recommended"?t.advice:review.status==="within_nameplate_limit"?t.ok:t.missing;
 const limit=review.limit;
 const substitution=review.replacement;
 const replacementMarkup=substitution?`<p data-charge-compatible-replacement="true">${esc(REPLACEMENT_COPY[locale](substitution.from,substitution.to,f(substitution.previousMaxA)))}</p>`:"";
 return `<div class="caravan-buying-plan-note" data-concurrent-charge-review="${esc(review.status)}"><strong>${esc(t.title)}</strong>${replacementMarkup}<p>${esc(summary)} · ${esc(parts)}</p>${limit?`<p>${esc(t.limit)} ${f(limit.recommendedA)} A; ${esc(t.max)} ${f(limit.maxA)} A. <a href="${esc(limit.evidenceUrl)}" target="_blank" rel="noopener noreferrer">${esc(t.proof)}</a></p>`:""}<p>${esc(message)}${!review.allKnown&&review.status!=="unknown"?" "+esc(t.missing):""}</p></div>`;
}
