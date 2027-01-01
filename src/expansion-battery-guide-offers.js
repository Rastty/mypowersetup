import { validateButlerExpansionProduct, BUTLER_VICTRON_ORION_XS_12_12_50 } from "./affiliate-butler.js";
import { reviewedMarketBatteryOffers, marketBatteryOfferExpiresAt } from "./market-battery-calculator-offers.js?v=20261230-eu-guide";
import { decorateAwinAffiliateUrl } from "./awin-attribution.js";
import { createVerifiedGuideImpressionTracker } from "./guide-offer-impressions.js";
import { trackAffiliateClick } from "./affiliate-analytics.js";

// Shares the exact manufacturer/SKU and affiliate destination checks with
// the existing battery calculator. No new feed, scheduler, or publisher.
const COPY = Object.freeze({
  ro:{market:"ro-RO",lang:"ro",price:" · preț din ultima actualizare",cta:"Verifică prețul și disponibilitatea →",continuous:" A, descărcare continuă conform producătorului"},
  si:{market:"sl-SI",lang:"sl",price:" · cena zadnje posodobitve",cta:"Preveri ceno in zalogo →",continuous:" A, stalni tok praznjenja po podatkih proizvajalca"},
  pt:{market:"pt-PT",lang:"pt",price:" · preço da última atualização",cta:"Verificar preço e disponibilidade →",continuous:" A, descarga contínua segundo o fabricante"}
});
// Established exact Butler offer is also verified in the three mature markets.
const DCDC_COPY=Object.freeze({
  ...COPY,
  pl:{market:"pl-PL",lang:"pl",cta:"Sprawdź cenę i dostępność →"},
  sk:{market:"sk-SK",lang:"sk",cta:"Overiť cenu a dostupnosť →"},
  hu:{market:"hu-HU",lang:"hu",cta:"Ár és készlet ellenőrzése →"}
});
export function selectExpansionBatteryGuideOffers(locale, payload, now=Date.now()) {
  if (!Object.hasOwn(COPY, locale)) return [];
  return reviewedMarketBatteryOffers(locale,payload,now)
    .filter(p=>p.merchant==="powerqueen_eu" && p.marketEligible===true)
    .sort((a,b)=>a.specs.voltageV-b.specs.voltageV || a.specs.capacityAh-b.specs.capacityAh);
}
export function expansionBatteryGuideLink(locale, offer) {
  return decorateAwinAffiliateUrl(offer.affiliateUrl,{
    market:locale,category:"battery",source:"product-card",placement:"battery_guide",scenarioCampaign:""
  });
}
// Editorial examples only. Keep the existing source catalog, exact Awin
// destination, and guarded display; no inferred electrical compatibility.
const EXACT_COMPONENTS=Object.freeze({
  dc_charger:Object.freeze({placement:"dcdc_guide",label:"12 → 12 V · 1–50 A · ORI121217040"}),
  controller:Object.freeze({id:"powerqueen_eu:7926322168028",name:"Power Queen MPPT 12/24V 30A solar charge controller with Bluetooth module",path:"power-queen-12-24v-30amp-mppt-solar-charge-controller-and-bluetooth-adapter",category:"controller",placement:"mppt_guide",label:"12/24 V · 30 A · 450/900 Wp · 100 V PV max.",specs:s=>s?.mppt===true&&s.currentA===30&&s.systemVoltagesV?.length===2&&s.systemVoltagesV.includes(12)&&s.systemVoltagesV.includes(24)&&s.maxPvWattsBySystemVoltage?.[12]===450&&s.maxPvWattsBySystemVoltage?.[24]===900}),
  shore_charger:Object.freeze({id:"powerqueen_eu:7752850145500",name:"Power Queen 29.2V 20A LiFePO4 battery charger for 24V LiFePO4 battery",path:"power-queen-29-2v-20-amp-lithium-lifepo4-battery-charger",category:"shore_charger",placement:"shore_guide",label:"24 V LiFePO₄ · 29,2 V / 20 A · 100–240 V AC / 50–60 Hz",specs:s=>s?.voltageV===24&&s.currentA===20&&s.batteryType==="lifepo4"&&s.chargingVoltagesV?.length===1&&s.chargingVoltagesV[0]===24&&s.chargingBatteryTypes?.length===1&&s.chargingBatteryTypes[0]==="lifepo4"})
});
export function selectExpansionComponentGuideOffers(locale,kind,payload,now=Date.now()){
  if(kind==="dc_charger")return selectButlerDcdcGuideOffers(locale,payload,now);
  const c=COPY[locale],exact=EXACT_COMPONENTS[kind],expires=marketBatteryOfferExpiresAt(payload),source=payload?.sources?.powerqueen_eu;
  if(!Object.hasOwn(COPY,locale)||!Object.hasOwn(EXACT_COMPONENTS,kind)||payload?.market!==c.market||payload.currency!=="EUR"||!Array.isArray(payload.products)||source?.status!=="ok"||source.awinMerchantId!==97025||source.affiliateId!==3044971||source.shippingEligible!==true||!Number.isFinite(expires)||expires<=now||expires-now>72*3600000)return [];
  const dest="https://www.ipowerqueen.de/en/products/"+exact.path;
  const matches=payload.products.filter(p=>p?.id===exact.id||p?.productUrl===dest);
  if(matches.length!==1)return [];
  const p=matches[0];
  if(p.id!==exact.id||p.productUrl!==dest||p.name!==exact.name||p.merchant!=="powerqueen_eu"||p.category!==kind||(p.network!=null&&p.network!=="awin")||p.marketEligible!==true||p.available!==true||p.staleSource===true||p.priceCurrency!=="EUR"||!Number.isFinite(p.priceCzk)||p.priceCzk<=0||!exact.specs(p.specs))return [];
  try{const a=new URL(p.affiliateUrl);
    if(a.origin!=="https://www.awin1.com"||a.pathname!=="/cread.php"||a.username||a.password||a.hash||a.searchParams.size!==3||["awinmid","awinaffid","ued"].some(k=>a.searchParams.getAll(k).length!==1)||a.searchParams.get("awinmid")!=="97025"||a.searchParams.get("awinaffid")!=="3044971"||a.searchParams.get("ued")!==dest)return [];
  }catch{return [];}
  return [p];
}
// Reuse the already activated exact Butler product and source validation.
function butlerStockExpiresAt(offer){
  const stamp=offer?.evidence?.stockVerifiedAt;
  if(typeof stamp!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(stamp))return NaN;
  const t=Date.parse(stamp+"T00:00:00Z");
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===stamp?t+15*86400000:NaN;
}
function selectButlerDcdcGuideOffers(locale,payload,now){
  if(!Object.hasOwn(DCDC_COPY,locale)||payload?.market!==DCDC_COPY[locale].market||!(locale==="pl"?["EUR","mixed"].includes(payload.currency):payload.currency==="EUR")||!Array.isArray(payload.products))return [];
  const expires=marketBatteryOfferExpiresAt(payload),def=BUTLER_VICTRON_ORION_XS_12_12_50,dest="https://www.butlertechnik.com"+def.exactPath;
  if(!Number.isFinite(expires)||expires<=now||expires-now>72*3600000)return [];
  const matches=payload.products.filter(p=>p?.id===def.id||p?.productUrl===dest);
  if(matches.length!==1)return [];
  const p=matches[0],stockExpiry=butlerStockExpiresAt(p);
  if(p.name!==def.name||p.id!==def.id||p.productUrl!==dest||p.category!=="dc_charger"||p.network!=="awin"||p.staleSource===true||!Number.isFinite(p.priceCzk)||!Number.isFinite(stockExpiry)||stockExpiry<=now||stockExpiry-now>15*86400000)return [];
  if(JSON.stringify(p.specs?.inputVoltagesV)!=="[12]"||JSON.stringify(p.specs?.chargingVoltagesV)!=="[12]")return [];
  const stamp=p.evidence?.trackingVerifiedAt;
  if(!Number.isFinite(Date.parse(stamp))||Date.parse(stamp)>now)return [];
  try {validateButlerExpansionProduct(p,{market:locale,source:payload.sources?.butler_technik});
    const u=new URL(p.affiliateUrl);if(u.searchParams.size!==3)return [];
  }catch{return [];}
  return [p];
}
export function expansionComponentGuideLink(locale,kind,offer){
  return decorateAwinAffiliateUrl(offer.affiliateUrl,{market:locale,category:kind,source:"product-card",placement:EXACT_COMPONENTS[kind].placement,scenarioCampaign:""});
}
// Winter guides: exact single-product Power Queen catalogue identities,
// not a general winter-compatibility certification. Same existing Awin feed,
// rendering, expiry and measurement, with no new network adapter or scheduler.
const WINTER_COPY=Object.freeze({
  cz:{market:"cs-CZ",lang:"cs",price:" · cena z poslední aktualizace; konečnou cenu a dopravu ověřte v košíku",cta:"Ověřit cenu a dostupnost →",labels:["Základní 100 Ah / 12,8 V · nabíjení od 0 °C podle výrobce; nepočítejte s vyhříváním ani automatickou blokací chladu.","Samovyhřívaná 100 Ah / 12,8 V · výrobce uvádí minimálně 15 A pro ohřev a jeho ukončení při +5 °C; ověřte revizi a všechny zdroje."]},
  sk:{market:"sk-SK",lang:"sk",price:" · cena z poslednej aktualizácie; konečnú cenu a dopravu overte v košíku",cta:"Overiť cenu a dostupnosť →",labels:["Základná 100 Ah / 12,8 V · nabíjanie od 0 °C podľa výrobcu; nepredpokladajte vyhrievanie ani automatickú ochranu proti nabíjaniu v mraze.","Samovyhrievaná 100 Ah / 12,8 V · výrobca uvádza aspoň 15 A na ohrev a ukončenie pri +5 °C; overte revíziu a všetky zdroje."]},
  pl:{market:"pl-PL",lang:"pl",price:" · cena z ostatniej aktualizacji w EUR; cenę końcową i dostawę sprawdź w koszyku",cta:"Sprawdź cenę i dostępność →",labels:["Standardowy 100 Ah / 12,8 V · ładowanie od 0 °C według producenta; nie zakładaj podgrzewania ani automatycznej blokady ładowania na mrozie.","Samopodgrzewający 100 Ah / 12,8 V · producent podaje co najmniej 15 A do uruchomienia podgrzewania i zakończenie przy +5 °C; sprawdź wersję i wszystkie źródła ładowania."]},
  hu:{"market":"hu-HU","lang":"hu","price":" · ár az utolsó frissítéskor, euróban; a végleges árat és szállítást a kosárban ellenőrizd","cta":"Ár és készlet ellenőrzése →","labels":["Normál 100 Ah / 12,8 V · a gyártó szerint töltés 0 °C-tól; ne feltételezz fűtést vagy automatikus hidegvédelmet.","Önfűtő 100 Ah / 12,8 V · a gyártó szerint legalább 15 A szükséges a fűtéshez, amely +5 °C-nál leáll; ellenőrizd a verziót és minden töltőforrást."]},
  ro:{"market":"ro-RO","lang":"ro","price":" · preț din ultima actualizare; verifică prețul final și transportul în coș","cta":"Verifică prețul și disponibilitatea →","labels":["Standard 100 Ah / 12,8 V · încărcare de la 0 °C conform producătorului; nu presupune încălzire sau blocare automată la frig.","Autoîncălzire 100 Ah / 12,8 V · producătorul indică minimum 15 A pentru încălzire și oprire la +5 °C; verifică versiunea și toate sursele."]},
  si:{"market":"sl-SI","lang":"sl","price":" · cena zadnje posodobitve; končno ceno in dostavo preveri v košarici","cta":"Preveri ceno in zalogo →","labels":["Običajna 100 Ah / 12,8 V · polnjenje od 0 °C po podatkih proizvajalca; ne predpostavljaj gretja ali samodejne zaščite pred polnjenjem v mrazu.","Samogrelna 100 Ah / 12,8 V · proizvajalec navaja vsaj 15 A za gretje in zaključek pri +5 °C; preveri različico in vse polnilne vire."]},
  pt:{"market":"pt-PT","lang":"pt","price":" · preço da última atualização; confirma preço final e portes no carrinho","cta":"Verificar preço e disponibilidade →","labels":["Normal 100 Ah / 12,8 V · carregamento a partir de 0 °C segundo o fabricante; não pressuponhas aquecimento ou bloqueio automático a frio.","Autoaquecimento 100 Ah / 12,8 V · o fabricante indica pelo menos 15 A para aquecer e fim a +5 °C; verifica a versão e todas as fontes."]}
});
const WINTER_PRODUCTS=Object.freeze([
  Object.freeze({id:"powerqueen_eu:7752821768412",name:"Power Queen 12V 100Ah LiFePO4 Battery, Built-in 100A BMS",path:"power-queen-12v-100ah-lifepo4-deep-cycle-battery"}),
  Object.freeze({id:"powerqueen_eu:7896665686236",name:"Power Queen 12V 100Ah Self-Heating LiFePO4 Battery, Built-in 100A BMS",path:"power-queen-12v-100ah-self-heating-lifepo4-battery"})
]);
export function selectWinterBatteryGuideOffers(locale,payload,now=Date.now()){
  const copy=WINTER_COPY[locale],expires=marketBatteryOfferExpiresAt(payload);
  // Core Czech payload lacks market/currency; localized catalogs must match.
  // PL is a mixed-currency catalog, but these exact two records must be EUR.
  if(!Object.hasOwn(WINTER_COPY,locale)||!Array.isArray(payload?.products)||payload.sources?.powerqueen_eu?.status!=="ok"||!Number.isFinite(expires)||expires<=now||expires-now>72*3600000)return [];
  if(locale==="cz"?(payload.market!=null||payload.currency!=null):(payload.market!==copy.market||!(locale==="pl"?["EUR","mixed"].includes(payload.currency):payload.currency==="EUR")))return [];
  if(["ro","si","pt"].includes(locale)){
    const source=payload.sources.powerqueen_eu;
    if(source.awinMerchantId!==97025||source.affiliateId!==3044971||source.shippingEligible!==true)return [];
  }
  const result=[];
  for(const exact of WINTER_PRODUCTS){
    const dest="https://www.ipowerqueen.de/en/products/"+exact.path;
    const matches=payload.products.filter(p=>p?.id===exact.id||p?.productUrl===dest);
    if(matches.length!==1)continue;
    const p=matches[0],spec=p.specs;
    if(p.id!==exact.id||p.name!==exact.name||p.productUrl!==dest||p.merchant!=="powerqueen_eu"||p.category!=="battery"||(p.network!=null&&p.network!=="awin")||(["ro","si","pt"].includes(locale)?p.marketEligible!==true:p.marketEligible===false)||p.available!==true||p.staleSource===true||p.priceCurrency!=="EUR"||!Number.isFinite(p.priceCzk)||p.priceCzk<=0||p.priceCzk>=10000||spec?.voltageV!==12||spec.capacityAh!==100||spec.batteryType!=="lifepo4"||spec.currentA!==100)continue;
    const expected=new URL("https://www.awin1.com/cread.php");
    expected.searchParams.set("awinmid","97025");expected.searchParams.set("awinaffid","3044971");expected.searchParams.set("ued",dest);
    if(p.affiliateUrl!==expected.href)continue;
    result.push(p);
  }
  return result;
}
export function selectCzWinterBatteryGuideOffers(payload,now=Date.now()) { return selectWinterBatteryGuideOffers("cz",payload,now); }
export function winterBatteryGuideLink(locale,offer){
  return decorateAwinAffiliateUrl(offer.affiliateUrl,{market:locale,category:"battery",source:"product-card",placement:"winter_battery_guide",scenarioCampaign:""});
}
export function czWinterBatteryGuideLink(offer){ return winterBatteryGuideLink("cz",offer); }
function append(parent,tag,value,cls) {
  const node=parent.ownerDocument.createElement(tag);node.textContent=value;
  if(cls)node.className=cls;parent.append(node);return node;
}
export function mountExpansionBatteryGuide(root,options){
  return mountGuide(root,root?.dataset?.expansionBatteryGuide,"battery",options);
}
export function mountExpansionComponentGuide(root,options){
  const kind=root?.dataset?.componentKind;
  if(!Object.hasOwn(EXACT_COMPONENTS,kind)&&kind!=="winter_battery")return null;
  return mountGuide(root,root?.dataset?.expansionComponentGuide,kind,options);
}
async function mountGuide(root,locale,kind,{fetchImpl=globalThis.fetch,now=Date.now,windowRoot=globalThis.window}={}) {
  const winter=kind==="winter_battery",copies=winter?WINTER_COPY:kind==="dc_charger"?DCDC_COPY:COPY;
  if(!Object.hasOwn(copies,locale)||typeof fetchImpl!=="function")return null;
  const copy=copies[locale],doc=root.ownerDocument,battery=kind==="battery";
  const key=battery?"battery":"component",listKey=key+"GuideList",stateKey=key+"GuideState";
  const select=(payload,time)=>winter?selectWinterBatteryGuideOffers(locale,payload,time):battery?selectExpansionBatteryGuideOffers(locale,payload,time):selectExpansionComponentGuideOffers(locale,kind,payload,time);
  if(doc.documentElement.lang.split("-")[0]!==copy.lang)return null;
  const fallback=root.querySelector("[data-"+key+"-guide-fallback]");
  if(!fallback)return null;
  const tracker=createVerifiedGuideImpressionTracker({documentRoot:doc,sections:[root],getAnalytics:()=>windowRoot?.MyPowerSetupAnalytics,Observer:windowRoot?.IntersectionObserver,allowedMerchants:kind==="dc_charger"?["butler_technik"]:["powerqueen_eu"],now});
  let timer,payload=null,pending,version=0;
  const clear=()=>{
    if(timer!==undefined)windowRoot?.clearTimeout?.(timer);
    timer=undefined;root.querySelector("[data-"+key+"-guide-list]")?.remove();
    root.dataset.liveOffers="0";root.dataset[stateKey]="empty";fallback.hidden=false;tracker?.scan();
  };
  const render=()=>{
    clear();
    const current=now();
    const offers=select(payload,current);
    const expires=kind==="dc_charger"?Math.min(marketBatteryOfferExpiresAt(payload),butlerStockExpiresAt(offers[0])):marketBatteryOfferExpiresAt(payload);
    if(!offers.length||!Number.isFinite(expires)||expires<=current)return;
    const token=version,list=doc.createElement("ul");list.dataset[listKey]="";list.className="guide-offer-list";
    const currency=new Intl.NumberFormat(copy.market,{style:"currency",currency:kind==="dc_charger"?"GBP":"EUR"});
    const priceNote=kind==="dc_charger"?({pl:" · bez VAT, dostawy i ewentualnych opłat importowych",sk:" · bez DPH, dopravy a prípadných dovozných poplatkov",hu:" · áfa, szállítás és az esetleges importköltségek nélkül",ro:" · fără TVA, fără transport și eventuale taxe de import",si:" · brez DDV, dostave in morebitnih uvoznih dajatev",pt:" · sem IVA, portes e eventuais encargos de importação"})[locale]:copy.price;
    for(const offer of offers){
      const item=doc.createElement("li");const {voltageV,capacityAh,bmsContinuousCurrentA}=offer.specs;
      append(item,"strong",offer.name);
      append(item,"p",winter?copy.labels[WINTER_PRODUCTS.findIndex(p=>p.id===offer.id)]:battery?voltageV+" V · "+capacityAh+" Ah · "+bmsContinuousCurrentA+copy.continuous:EXACT_COMPONENTS[kind].label);
      append(item,"p",currency.format(offer.priceCzk)+priceNote,"guide-offer-price");
      const link=append(item,"a",copy.cta,"button button-primary");
      link.href=winter?winterBatteryGuideLink(locale,offer):battery?expansionBatteryGuideLink(locale,offer):expansionComponentGuideLink(locale,kind,offer);link.target="_blank";link.rel="sponsored noopener noreferrer";
      Object.assign(link.dataset,{affiliateClick:"",merchant:offer.merchant,category:winter?"battery":kind,source:"editorial-comparison",productId:offer.id,offerExpiresAt:String(expires)});
      const guard=event=>{
        if(token!==version || !select(payload,now()).some(p=>p.id===offer.id&&p.priceCzk===offer.priceCzk&&p.affiliateUrl===offer.affiliateUrl)){
          event.preventDefault();event.stopPropagation();clear();return;
        }
        if(event.type==="auxclick"?event.button===1:event.button===0||event.button===undefined)
          trackAffiliateClick(link,(name,params)=>windowRoot?.MyPowerSetupAnalytics?.track?.(name,params));
      };
      link.addEventListener("click",guard);link.addEventListener("auxclick",guard);list.append(item);
    }
    root.append(list);fallback.hidden=true;root.dataset.liveOffers=String(offers.length);root.dataset[stateKey]="shown";tracker?.scan();
    timer=windowRoot?.setTimeout?.(render,Math.max(1,expires-now()+1));
  };
  const refresh=()=>{
    if(pending)return pending;
    version++;payload=null;clear();root.dataset[stateKey]="loading";
    pending=(async()=>{
      try{
        const r=await fetchImpl(winter&&locale==="cz"?"/data/products.json":`/data/products-${locale}.json`,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
        if(r.ok&&/^application\/json\b/i.test(r.headers.get("content-type")||"")) payload=await r.json();
      }catch{payload=null;}
      render();
    })().finally(()=>{pending=null;});
    return pending;
  };
  doc.addEventListener?.("visibilitychange",()=>{if(!doc.hidden)void refresh();});
  windowRoot?.addEventListener?.("focus",()=>{void refresh();});
  await refresh();
  return {refresh};
}
if(typeof document!=="undefined"&&typeof window!=="undefined"){
  const root=document.querySelector("[data-expansion-battery-guide]");
  if(root)void mountExpansionBatteryGuide(root);
  const component=document.querySelector("[data-expansion-component-guide]");
  if(component)void mountExpansionComponentGuide(component);
}
