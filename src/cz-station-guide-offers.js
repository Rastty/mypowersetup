import { selectCzStationOffers,CZ_STATION_MAX_AGE } from "./cz-station-offers.js";
import { createVerifiedGuideImpressionTracker } from "./guide-offer-impressions.js";
import { trackAffiliateClick } from "./affiliate-analytics.js";
const price=(product)=>new Intl.NumberFormat("cs-CZ",{style:"currency",currency:product.priceCurrency,maximumFractionDigits:2}).format(product.priceCzk);
function add(parent,tag,value){
 const node=document.createElement(tag);node.textContent=value;parent.append(node);return node;
}
async function init(){
 const root=document.querySelector("[data-cz-station-offers]");
 if(!root)return;
 const fallback=root.querySelector("[data-station-fallback]");
 const tracker=createVerifiedGuideImpressionTracker({documentRoot:document,sections:[root],getAnalytics:()=>window.MyPowerSetupAnalytics,allowedMerchants:["svetkaravanu","ecoflow_eu"]});
 let snapshot=null,pending=null,timer;
 const clear=()=>{clearTimeout(timer);root.querySelector("[data-station-list]")?.remove();root.dataset.liveOffers="0";fallback.hidden=false;tracker?.scan();};
 const render=()=>{
  clear();
  const offers=selectCzStationOffers(snapshot);
  if(!offers.length)return;
  const list=document.createElement("ul");list.dataset.stationList="";
  const expires=Date.parse(snapshot.generatedAt)+CZ_STATION_MAX_AGE;
  for(const {product,specs} of offers){
   const item=document.createElement("li");add(item,"strong",specs.name+" · ");
   add(item,"span",price(product)+" podle obchodu; konečnou cenu a doručení ověřte. ");
   const link=add(item,"a","Ověřit cenu a dostupnost u prodejce →");
   link.href=product.affiliateUrl;link.rel="sponsored noopener noreferrer";link.target="_blank";
   Object.assign(link.dataset,{affiliateClick:"",merchant:product.merchant,category:"power_station",source:"editorial-comparison",productId:product.id,offerExpiresAt:String(expires)});
   const guard=event=>{
    if(!selectCzStationOffers(snapshot).some(o=>o.product.id===product.id)){event.preventDefault();event.stopPropagation();clear();return;}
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
