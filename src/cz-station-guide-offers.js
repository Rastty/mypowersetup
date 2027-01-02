import { selectCzStationOffers,CZ_STATION_MAX_AGE } from "./cz-station-offers.js";
import { createVerifiedGuideImpressionTracker } from "./guide-offer-impressions.js";
import { trackAffiliateClick } from "./affiliate-analytics.js";
import { decorateAwinAffiliateUrl } from "./awin-attribution.js";
// EcoFlow uses the existing verified Czech projection. P300 is independently
// selected from the exact already-approved local catalog, never from another market.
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
const P300_EU=Object.freeze({merchant:"allpowers_eu",id:"allpowers_eu:9935348629811",variantId:52607632703795,merchantId:"38934",url:"https://iallpowers.eu/products/volix-p300?variant=52607632703795"});
const P300_PL=Object.freeze({merchant:"allpowers_pl",id:"allpowers_pl:8736605241499",variantId:47425585348763,merchantId:"121776",url:"https://allpowers.com.pl/products/allpowers-solax-p300?variant=47425585348763"});
const P300_PT=Object.freeze({merchant:"allpowers_pt",id:"allpowers_pt-10195313164605",variantId:51209363489085,merchantId:"125820",url:"https://allpowers-pt.com/products/allpowers-volix-p300-estacao-de-energia-portatil-300w-256wh?variant=51209363489085"});
export const P300_GUIDE_CATALOGS=Object.freeze({"sk-SK":"sk","pl-PL":"pl","hu-HU":"hu","ro-RO":"ro","sl-SI":"si","pt-PT":"pt"});
const P300_SPECS=Object.freeze({name:"ALLPOWERS VOLIX P300",capacityWh:256,powerW:300,solarInputW:110,dcOutputA:10});
export function selectP300GuideOffer(snapshot,market,now=Date.now()){
 if(!Object.hasOwn(P300_GUIDE_CATALOGS,market)||snapshot?.market!==market||!Array.isArray(snapshot.products))return [];
 const when=Date.parse(snapshot.generatedAt);
 if(!Number.isFinite(when)||new Date(when).toISOString()!==snapshot.generatedAt||when>now||now-when>CZ_STATION_MAX_AGE)return [];
 const expected=market==="pl-PL"?P300_PL:market==="pt-PT"?P300_PT:P300_EU;
 if(snapshot.sources?.[expected.merchant]?.status!=="ok")return [];
 const matches=snapshot.products.filter(p=>p?.id===expected.id);
 if(matches.length!==1)return [];
 const p=matches[0];
 const u=new URL("https://www.awin1.com/cread.php");
 u.searchParams.set("awinmid",expected.merchantId);u.searchParams.set("awinaffid","3044971");u.searchParams.set("ued",expected.url);
 if(p.merchant!==expected.merchant||p.sku!=="VOLIX-P300-EU"||p.variantId!==expected.variantId||p.category!=="power_station"||p.productUrl!==expected.url||p.affiliateUrl!==u.href||p.available!==true||p.staleSource===true||p.marketEligible===false||p.priceCurrency!==(market==="pl-PL"?"PLN":"EUR")||!Number.isFinite(p.priceCzk)||p.priceCzk<=0||p.priceCzk>=10000||p.specs?.capacityWh!==256||p.specs?.powerW!==300||p.specs?.pureSine!==true||p.specs?.batteryType!=="lifepo4"||p.specs?.solarInputW!==110||p.specs?.dcOutputA!==10)return [];
 if((market==="ro-RO"||market==="sl-SI")&&p.marketEligible!==true)return [];
 return [{product:p,specs:P300_SPECS,expiresAt:when+CZ_STATION_MAX_AGE}];
}
export function selectCombinedStationGuideOffers(snapshot,local,market,now=Date.now()){
 return [...selectStationGuideOffers(snapshot,market,now).map(o=>({...o,expiresAt:Date.parse(snapshot.generatedAt)+CZ_STATION_MAX_AGE})),...selectP300GuideOffer(local,market,now)];
}
const STATION_GUIDE_MARKET_REFS=Object.freeze({"cs-CZ":"cz","sk-SK":"sk","pl-PL":"pl","hu-HU":"hu","pt-PT":"pt","ro-RO":"ro","sl-SI":"si"});
export function stationGuideOfferLink(product,market){
 const marketRef=Object.hasOwn(STATION_GUIDE_MARKET_REFS,market)?STATION_GUIDE_MARKET_REFS[market]:null;
 const p300=market==="pl-PL"?P300_PL:market==="pt-PT"?P300_PT:P300_EU;
 // Only the already-verified station offers, never a new destination or merchant.
 // The selectors above verify the exact offer and its freshness before rendering.
 const approved=product.merchant==="ecoflow_eu"||(market!=="cs-CZ"&&product.merchant===p300.merchant&&product.id===p300.id&&product.productUrl===p300.url);
 if(!marketRef||!approved)return product.affiliateUrl;
 return decorateAwinAffiliateUrl(product.affiliateUrl,{market:marketRef,category:"power_station",source:"product-card",placement:"power_station_guide",scenarioCampaign:""});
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
 const tracker=createVerifiedGuideImpressionTracker({documentRoot:document,sections:[root],getAnalytics:()=>window.MyPowerSetupAnalytics,allowedMerchants:market==="cs-CZ"?["svetkaravanu","ecoflow_eu"]:["ecoflow_eu",...(Object.hasOwn(P300_GUIDE_CATALOGS,market)?[market==="pl-PL"?"allpowers_pl":market==="pt-PT"?"allpowers_pt":"allpowers_eu"]:[])]});
 let snapshot=null,local=null,pending=null,timer;
 const clear=()=>{clearTimeout(timer);root.querySelector("[data-station-list]")?.remove();root.dataset.liveOffers="0";fallback.hidden=false;tracker?.scan();};
 const render=()=>{
  clear();
  const offers=selectCombinedStationGuideOffers(snapshot,local,market);
  if(!offers.length)return;
  const list=document.createElement("ul");list.dataset.stationList="";
  const nextExpiry=Math.min(...offers.map(o=>o.expiresAt));
  for(const {product,specs,expiresAt} of offers){
   const item=document.createElement("li");add(item,"strong",specs.name+" · ");
   add(item,"span",price(product,market)+locale.price);
   const link=add(item,"a",locale.cta);
   if(market!=="cs-CZ")link.className="button button-primary";
   link.href=stationGuideOfferLink(product,market);link.rel="sponsored noopener noreferrer";link.target="_blank";
   Object.assign(link.dataset,{affiliateClick:"",merchant:product.merchant,category:"power_station",source:"editorial-comparison",productId:product.id,offerExpiresAt:String(expiresAt)});
   const guard=event=>{
    if(!selectCombinedStationGuideOffers(snapshot,local,market).some(o=>o.product.id===product.id&&o.product.affiliateUrl===product.affiliateUrl)){event.preventDefault();event.stopPropagation();clear();return;}
    if(event.type==="auxclick"?event.button===1:event.button===0||event.button===undefined)trackAffiliateClick(link,(name,params)=>window.MyPowerSetupAnalytics?.track?.(name,params));
   };
   link.addEventListener("click",guard);link.addEventListener("auxclick",guard);list.append(item);
  }
  root.append(list);fallback.hidden=true;root.dataset.liveOffers=String(offers.length);tracker?.scan();
  timer=setTimeout(render,Math.max(1,nextExpiry-Date.now()+1));
 };
 const refresh=()=>{
  if(pending)return pending;
  pending=(async()=>{
   const read=async url=>{try{const response=await fetch(url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
    return response.ok && /^application\/json\b/i.test(response.headers.get("content-type")||"")?await response.json():null;
   }catch{return null}};
   [snapshot,local]=await Promise.all([read("/data/cz-station-offers.json"),Object.hasOwn(P300_GUIDE_CATALOGS,market)?read(`/data/products-${P300_GUIDE_CATALOGS[market]}.json`):null]);
   render();
  })().finally(()=>{pending=null});
  return pending;
 };
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){render();void refresh();}});
 window.addEventListener("focus",()=>{render();void refresh();});
 await refresh();
}
if(typeof document!=="undefined"&&typeof window!=="undefined")void init();
