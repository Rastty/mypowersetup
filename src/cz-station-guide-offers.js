import { selectCzStationOffers,CZ_STATION_MAX_AGE } from "./cz-station-offers.js";
import { createVerifiedGuideImpressionTracker } from "./guide-offer-impressions.js";
import { trackAffiliateClick } from "./affiliate-analytics.js";
// Shared EU offer comes from the existing verified Czech projection; other
// locales can display ONLY the owner-approved EcoFlow EU SKU (never CZ merchants).
export const STATION_GUIDE_LOCALES=Object.freeze({
 "cs-CZ": {lang:"cs",cta:"Ověřit cenu a dostupnost u prodejce →",price:" podle obchodu; konečnou cenu a doručení ověřte. "},
 "sk-SK": {lang:"sk",cta:"Overiť cenu a dostupnosť →",price:" podľa obchodu; konečnú cenu a dopravu overte v košíku. "},
 "pl-PL": {lang:"pl",cta:"Sprawdź cenę i dostępność →",price:" według sklepu; końcową cenę i dostawę sprawdź w koszyku. "},
 "hu-HU": {lang:"hu",cta:"Ár és készlet ellenőrzése →",price:" a webshop szerint; a végleges árat és szállítást ellenőrizd a kosárban. "},
 "pt-PT": {lang:"pt",cta:"Ver preço e disponibilidade →",price:" na loja; confirma o preço final e o envio no carrinho. "},
 "ro-RO": {lang:"ro",cta:"Verifică prețul și disponibilitatea →",price:" în magazin; verifică prețul final și livrarea în coș. "},
 "sl-SI": {lang:"sl",cta:"Preveri ceno in zalogo →",price:" po podatkih trgovine; končno ceno in dostavo preveri v košarici. "},
});
export function selectStationGuideOffers(snapshot,market,now=Date.now()){
 if(!Object.hasOwn(STATION_GUIDE_LOCALES,market))return [];
 const offers=selectCzStationOffers(snapshot,now);
 return market==="cs-CZ"?offers:offers.filter(o=>o.product.merchant==="ecoflow_eu");
}
const price=(product,market)=>new Intl.NumberFormat(market,{style:"currency",currency:product.priceCurrency,maximumFractionDigits:2}).format(product.priceCzk);
function add(parent,tag,value){
 const node=document.createElement(tag);node.textContent=value;parent.append(node);return node;
}
async function init(){
 const root=document.querySelector("[data-cz-station-offers], [data-eu-station-offers]");
 if(!root)return;
 const market=root.hasAttribute("data-cz-station-offers")?"cs-CZ":root.dataset.stationMarket;
 const locale=Object.hasOwn(STATION_GUIDE_LOCALES,market)?STATION_GUIDE_LOCALES[market]:null;
 if(!locale||document.documentElement.lang.split("-")[0]!==locale.lang)return;
 const fallback=root.querySelector("[data-station-fallback]");
 const tracker=createVerifiedGuideImpressionTracker({documentRoot:document,sections:[root],getAnalytics:()=>window.MyPowerSetupAnalytics,allowedMerchants:market==="cs-CZ"?["svetkaravanu","ecoflow_eu"]:["ecoflow_eu"]});
 let snapshot=null,pending=null,timer;
 const clear=()=>{clearTimeout(timer);root.querySelector("[data-station-list]")?.remove();root.dataset.liveOffers="0";fallback.hidden=false;tracker?.scan();};
 const render=()=>{
  clear();
  const offers=selectStationGuideOffers(snapshot,market);
  if(!offers.length)return;
  const list=document.createElement("ul");list.dataset.stationList="";
  const expires=Date.parse(snapshot.generatedAt)+CZ_STATION_MAX_AGE;
  for(const {product,specs} of offers){
   const item=document.createElement("li");add(item,"strong",specs.name+" · ");
   add(item,"span",price(product,market)+locale.price);
   const link=add(item,"a",locale.cta);
   if(market!=="cs-CZ")link.className="button button-primary";
   link.href=product.affiliateUrl;link.rel="sponsored noopener noreferrer";link.target="_blank";
   Object.assign(link.dataset,{affiliateClick:"",merchant:product.merchant,category:"power_station",source:"editorial-comparison",productId:product.id,offerExpiresAt:String(expires)});
   const guard=event=>{
    if(!selectStationGuideOffers(snapshot,market).some(o=>o.product.id===product.id)){event.preventDefault();event.stopPropagation();clear();return;}
    if(event.type==="auxclick"?event.button===1:event.button===0||event.button===undefined)trackAffiliateClick(link,(name,params)=>window.MyPowerSetupAnalytics?.track?.(name,params));
   };
   link.addEventListener("click",guard);link.addEventListener("auxclick",guard);list.append(item);
  }
  root.append(list);fallback.hidden=true;root.dataset.liveOffers=String(offers.length);tracker?.scan();
  timer=setTimeout(clear,Math.max(1,expires-Date.now()+1));
 };
 const refresh=()=>{
  if(pending)return pending;
  pending=(async()=>{
   try{const response=await fetch("/data/cz-station-offers.json",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
    snapshot=response.ok && /^application\/json\b/i.test(response.headers.get("content-type")||"")?await response.json():null;
   }catch{snapshot=null}
   render();
  })().finally(()=>{pending=null});
  return pending;
 };
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){render();void refresh();}});
 window.addEventListener("focus",()=>{render();void refresh();});
 await refresh();
}
if(typeof document!=="undefined"&&typeof window!=="undefined")void init();
