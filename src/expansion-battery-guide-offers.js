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
function append(parent,tag,value,cls) {
  const node=parent.ownerDocument.createElement(tag);node.textContent=value;
  if(cls)node.className=cls;parent.append(node);return node;
}
export async function mountExpansionBatteryGuide(root,{fetchImpl=globalThis.fetch,now=Date.now,windowRoot=globalThis.window}={}) {
  const locale=root?.dataset?.expansionBatteryGuide;
  if(!Object.hasOwn(COPY,locale)||typeof fetchImpl!=="function")return null;
  const copy=COPY[locale],doc=root.ownerDocument;
  if(doc.documentElement.lang.split("-")[0]!==copy.lang)return null;
  const fallback=root.querySelector("[data-battery-guide-fallback]");
  if(!fallback)return null;
  const tracker=createVerifiedGuideImpressionTracker({documentRoot:doc,sections:[root],getAnalytics:()=>windowRoot?.MyPowerSetupAnalytics,Observer:windowRoot?.IntersectionObserver,allowedMerchants:["powerqueen_eu"],now});
  let timer,payload=null,pending,version=0;
  const clear=()=>{
    if(timer!==undefined)windowRoot?.clearTimeout?.(timer);
    timer=undefined;root.querySelector("[data-battery-guide-list]")?.remove();
    root.dataset.liveOffers="0";root.dataset.batteryGuideState="empty";fallback.hidden=false;tracker?.scan();
  };
  const render=()=>{
    clear();
    const current=now(),expires=marketBatteryOfferExpiresAt(payload);
    const offers=selectExpansionBatteryGuideOffers(locale,payload,current);
    if(!offers.length||!Number.isFinite(expires)||expires<=current)return;
    const token=version,list=doc.createElement("ul");list.dataset.batteryGuideList="";list.className="guide-offer-list";
    const currency=new Intl.NumberFormat(copy.market,{style:"currency",currency:"EUR"});
    for(const offer of offers){
      const item=doc.createElement("li");const {voltageV,capacityAh,bmsContinuousCurrentA}=offer.specs;
      append(item,"strong",offer.name);
      append(item,"p",voltageV+" V · "+capacityAh+" Ah · "+bmsContinuousCurrentA+copy.continuous);
      append(item,"p",currency.format(offer.priceCzk)+copy.price,"guide-offer-price");
      const link=append(item,"a",copy.cta,"button button-primary");
      link.href=expansionBatteryGuideLink(locale,offer);link.target="_blank";link.rel="sponsored noopener noreferrer";
      Object.assign(link.dataset,{affiliateClick:"",merchant:offer.merchant,category:"battery",source:"editorial-comparison",productId:offer.id,offerExpiresAt:String(expires)});
      const guard=event=>{
        if(token!==version || !selectExpansionBatteryGuideOffers(locale,payload,now()).some(p=>p.id===offer.id&&p.priceCzk===offer.priceCzk&&p.affiliateUrl===offer.affiliateUrl)){
          event.preventDefault();event.stopPropagation();clear();return;
        }
        if(event.type==="auxclick"?event.button===1:event.button===0||event.button===undefined)
          trackAffiliateClick(link,(name,params)=>windowRoot?.MyPowerSetupAnalytics?.track?.(name,params));
      };
      link.addEventListener("click",guard);link.addEventListener("auxclick",guard);list.append(item);
    }
    root.append(list);fallback.hidden=true;root.dataset.liveOffers=String(offers.length);root.dataset.batteryGuideState="shown";tracker?.scan();
    timer=windowRoot?.setTimeout?.(render,Math.max(1,expires-now()+1));
  };
  const refresh=()=>{
    if(pending)return pending;
    version++;payload=null;clear();root.dataset.batteryGuideState="loading";
    pending=(async()=>{
      try{
        const r=await fetchImpl(`/data/products-${locale}.json`,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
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
}
