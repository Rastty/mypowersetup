import { decorateAwinAffiliateUrl } from "./awin-attribution.js";
import { createVerifiedGuideImpressionTracker } from "./guide-offer-impressions.js";
import { trackAffiliateClick } from "./affiliate-analytics.js";

// Exact current-market examples for the editorial comparison only. Never
// pass flexible/portable panels into the fixed-roof 12 V calculator selector.
const REVIEWED = Object.freeze([
  {id:"allpowers_eu:8431037645107",name:"ALLPOWERS SF100 Flexible Solar Panel 100W",path:"allpowers-sf100-flexible-solar-panel-100w",label:"SF100 · flexibilný panel · 100 Wp"},
  {id:"allpowers_eu:9875554074931",name:"ALLPOWERS SE100 Solar Panel 100W",path:"solax-se100",label:"SE100 · skladací panel · 100 Wp"},
  {id:"allpowers_eu:10143263129907",name:"ALLPOWERS 4PCS SF100 Flexible Solar Panel 100W",path:"allpowers-4pcs-sf100-flexible-solar-panel-100w",label:"SF100 · sada 4 kusov · 400 Wp celkom"}
]);
const LOCAL_REVIEWED=Object.freeze({
  pl:Object.freeze([
    {id:"allpowers_pl:8428255510683",name:"ALLPOWERS SF100 Elastyczny Panel Fotowoltaiczny 100W",path:"allpowers-sf100-flexible-solar-panel-100w",watts:100},
    {id:"allpowers_pl:8719681585307",name:"ALLPOWERS SOLAX SE100 Monokrystaliczny Panel Słoneczny 100W",path:"solax-se100",watts:100}
  ]),
  pt:Object.freeze([
    {id:"allpowers_pt-10037469675837",name:"ALLPOWERS SF100 Painel Solar Flexível 100W",path:"painel-solar-flexivel-allpowers-sf100-de-100w",watts:100},
    {id:"allpowers_pt-10037469806909",name:"ALLPOWERS SF200 Painel Solar Flexível 200W",path:"painel-solar-flexivel-allpowers-sf200-de-200w",watts:200}
  ])
});
const LOCAL_ROUTE=Object.freeze({
  pl:{merchant:"allpowers_pl",origin:"https://allpowers.com.pl",awinmid:"121776",catalogCurrency:"mixed",currency:"PLN"},
  pt:{merchant:"allpowers_pt",origin:"https://allpowers-pt.com",awinmid:"125820",catalogCurrency:"EUR",currency:"EUR"}
});
const EU_ROUTE=Object.freeze({merchant:"allpowers_eu",origin:"https://iallpowers.eu",awinmid:"38934",catalogCurrency:"EUR",currency:"EUR"});
const routeFor=locale=>LOCAL_ROUTE[locale]||EU_ROUTE;
// Legacy SK filename is retained for existing published URLs; the same
// selector and renderer now support only the reviewed additional EU markets.
const COPY=Object.freeze({
  sk:{market:"sk-SK",lang:"sk",labels:["SF100 · flexibilný panel · 100 Wp","SE100 · skladací panel · 100 Wp","SF100 · sada 4 kusov · 400 Wp celkom"],price:" · cena z poslednej aktualizácie",cta:"Overiť aktuálnu cenu a dostupnosť →",saving:v=>"Podľa poslednej aktualizácie je sada lacnejšia než štyri samostatné SF100 o "+v+". Nejde o porovnanie s historickou cenou."},
  hu:{market:"hu-HU",lang:"hu",labels:["SF100 · rugalmas napelem · 100 Wp","SE100 · összecsukható napelem · 100 Wp","SF100 · 4 darabos csomag · összesen 400 Wp"],price:" · ár a legutóbbi frissítésből",cta:"Aktuális ár és készlet ellenőrzése →",saving:v=>"A legutóbbi frissítés alapján a csomag "+v+" összeggel olcsóbb négy külön SF100 panelnél. Ez nem korábbi árhoz viszonyított kedvezmény."},
  ro:{market:"ro-RO",lang:"ro",labels:["SF100 · panou flexibil · 100 Wp","SE100 · panou pliabil · 100 Wp","SF100 · set de 4 bucăți · 400 Wp în total"],price:" · preț din ultima actualizare",cta:"Verifică prețul actual și stocul →",saving:v=>"Conform ultimei actualizări, setul costă cu "+v+" mai puțin decât patru panouri SF100 separate. Nu este o comparație cu un preț istoric."},
  pl:{market:"pl-PL",lang:"pl",labels:["SF100 · panel elastyczny · 100 Wp","SE100 · panel składany · 100 Wp"],price:" · cena z ostatniej aktualizacji",cta:"Sprawdź aktualną cenę i dostępność →"},
  pt:{market:"pt-PT",lang:"pt",labels:["SF100 · painel flexível · 100 Wp","SF200 · painel flexível · 200 Wp"],price:" · preço da última atualização",cta:"Verificar preço e disponibilidade →",saving:v=>"Pela última atualização, dois SF100 custam menos "+v+" do que um SF200. A mesma potência nominal não implica o mesmo espaço ou instalação."},
  si:{market:"sl-SI",lang:"sl",labels:["SF100 · prilagodljivi panel · 100 Wp","SE100 · zložljivi panel · 100 Wp","SF100 · komplet 4 panelov · skupaj 400 Wp"],price:" · cena ob zadnji posodobitvi",cta:"Preveri trenutno ceno in zalogo →",saving:v=>"Po zadnji posodobitvi je komplet za "+v+" cenejši od štirih posameznih panelov SF100. To ni primerjava s preteklo ceno."}
});
const MAX_AGE=72*3600*1000;
export function marketSolarGuideExpiresAt(locale,payload,now=Date.now()){
  if(!Object.hasOwn(COPY,locale))return null;
  const stamp=payload?.generatedAt,route=routeFor(locale);
  if(payload?.market!==COPY[locale].market||payload?.currency!==route.catalogCurrency||payload?.sources?.[route.merchant]?.status!=="ok"||
     !Array.isArray(payload.products)||typeof stamp!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(stamp))return null;
  if(["ro","si"].includes(locale)&&(payload.sources.allpowers_eu.awinMerchantId!==38934||payload.sources.allpowers_eu.affiliateId!==3044971))return null;
  const time=Date.parse(stamp);
  if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,19)!==stamp.slice(0,19)||time>now||now-time>=MAX_AGE)return null;
  return time+MAX_AGE;
}
export function selectMarketSolarGuideOffers(locale,payload,now=Date.now()){
  if(marketSolarGuideExpiresAt(locale,payload,now)===null)return [];
  const route=routeFor(locale);
  return (LOCAL_REVIEWED[locale]||REVIEWED).flatMap((spec,index)=>{
    const rows=payload.products.filter(p=>p?.id===spec.id);
    if(rows.length!==1)return [];
    const p=rows[0];if(p.marketEligible===false||(["ro","si"].includes(locale)&&p.marketEligible!==true))return [];
    const dest=route.origin+"/products/"+spec.path;
    if(p.name!==spec.name||p.merchant!==route.merchant||(p.network!=null&&p.network!=="awin")||p.category!=="solar_panel"||
       p.available!==true||p.staleSource===true||p.priceCurrency!==route.currency||!Number.isFinite(p.priceCzk)||p.priceCzk<=0||
       p.specs?.powerW!==(spec.watts||100)||p.productUrl!==dest)return [];
    try{
      const a=new URL(p.affiliateUrl);
      if(a.origin!=="https://www.awin1.com"||a.pathname!=="/cread.php"||a.username||a.password||a.hash||
         [...a.searchParams.keys()].some(k=>!["awinmid","awinaffid","ued"].includes(k))||
         ["awinmid","awinaffid","ued"].some(k=>a.searchParams.getAll(k).length!==1)||
         a.searchParams.get("awinmid")!==route.awinmid||a.searchParams.get("awinaffid")!=="3044971"||a.searchParams.get("ued")!==dest)return [];
      return [{...spec,label:COPY[locale].labels[index],product:p}];
    }catch{return [];}
  });
}
export function marketSolarGuideLink(locale,offer){
  return decorateAwinAffiliateUrl(offer.product.affiliateUrl,{market:locale,category:"solar_panel",source:"product-card",placement:"solar_guide",scenarioCampaign:""});
}
export function skSolarGuideExpiresAt(payload,now=Date.now()){return marketSolarGuideExpiresAt("sk",payload,now);}
export function selectSkSolarGuideOffers(payload,now=Date.now()){return selectMarketSolarGuideOffers("sk",payload,now);}
export function skSolarGuideLink(offer){return marketSolarGuideLink("sk",offer);}
export async function mountMarketSolarGuide(locale,root,{fetchImpl=globalThis.fetch,now=Date.now,windowRoot=globalThis.window}={}){
  const copy=COPY[locale],doc=root?.ownerDocument;
  if(!Object.hasOwn(COPY,locale)||doc?.documentElement?.lang!==copy.lang||typeof fetchImpl!=="function")return null;
  const fallback=root.querySelector("[data-sk-solar-fallback]");
  if(!fallback)return null;
  const tracker=createVerifiedGuideImpressionTracker({documentRoot:doc,sections:[root],getAnalytics:()=>windowRoot?.MyPowerSetupAnalytics,Observer:windowRoot?.IntersectionObserver,allowedMerchants:[routeFor(locale).merchant],now});
  let timer,payload=null,pending,version=0;
  const append=(parent,tag,value,cls)=>{const el=doc.createElement(tag);el.textContent=value;if(cls)el.className=cls;parent.append(el);return el;};
  const clear=()=>{if(timer!==undefined)windowRoot?.clearTimeout?.(timer);timer=undefined;root.querySelector("[data-sk-solar-list]")?.remove();root.dataset.liveOffers="0";fallback.hidden=false;tracker?.scan();};
  const render=()=>{
    clear();const current=now(),expiry=marketSolarGuideExpiresAt(locale,payload,current),offers=selectMarketSolarGuideOffers(locale,payload,current);
    if(expiry===null||!offers.length)return;
    const token=version,list=doc.createElement("ul");list.dataset.skSolarList="";list.className="guide-offer-list";
    const currency=new Intl.NumberFormat(copy.market,{style:"currency",currency:routeFor(locale).currency});
    for(const offer of offers){
      const p=offer.product,item=doc.createElement("li");append(item,"strong",offer.label);
      append(item,"p",currency.format(p.priceCzk)+copy.price,"guide-offer-price");
      const link=append(item,"a",copy.cta,"button button-primary");
      link.href=marketSolarGuideLink(locale,offer);link.target="_blank";link.rel="sponsored noopener noreferrer";
      Object.assign(link.dataset,{affiliateClick:"",merchant:p.merchant,category:"solar_panel",source:"editorial-comparison",productId:p.id,offerExpiresAt:String(expiry)});
      const guard=event=>{if(token!==version||!selectMarketSolarGuideOffers(locale,payload,now()).some(o=>o.id===offer.id&&o.product.priceCzk===p.priceCzk&&o.product.affiliateUrl===p.affiliateUrl)){event.preventDefault();event.stopPropagation();clear();return;}
        if(event.type==="auxclick"?event.button===1:event.button===0||event.button===undefined)trackAffiliateClick(link,(name,params)=>windowRoot?.MyPowerSetupAnalytics?.track?.(name,params));};
      link.addEventListener("click",guard);link.addEventListener("auxclick",guard);list.append(item);
    }
    const single=offers.find(o=>o.path==="allpowers-sf100-flexible-solar-panel-100w"),bundle=offers.find(o=>o.path==="allpowers-4pcs-sf100-flexible-solar-panel-100w");
    if(single&&bundle){const diff=4*single.product.priceCzk-bundle.product.priceCzk;if(diff>0)append(list,"li",copy.saving(currency.format(diff)));}
    if(locale==="pt"&&offers.length===2){const [small,large]=offers;const diff=large.product.priceCzk-2*small.product.priceCzk;if(diff>0)append(list,"li",copy.saving(currency.format(diff)));}
    root.append(list);fallback.hidden=true;root.dataset.liveOffers=String(offers.length);tracker?.scan();
    timer=windowRoot?.setTimeout?.(render,Math.max(1,expiry-now()+1));
  };
  const refresh=()=>{if(pending)return pending;version++;payload=null;clear();
    pending=(async()=>{try{const r=await fetchImpl("/data/products-"+locale+".json",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});if(r.ok&&/^application\/json\b/i.test(r.headers.get("content-type")||""))payload=await r.json();}catch{payload=null;}render();})().finally(()=>{pending=null;});return pending;};
  doc.addEventListener?.("visibilitychange",()=>{if(!doc.hidden)void refresh();});windowRoot?.addEventListener?.("focus",()=>void refresh());
  await refresh();return {refresh};
}
export async function mountSkSolarGuide(root,options){return mountMarketSolarGuide("sk",root,options);}
if(typeof document!=="undefined"&&typeof window!=="undefined"){const root=document.querySelector("[data-sk-solar-guide],[data-solar-guide-market]");if(root)void mountMarketSolarGuide(root.dataset.solarGuideMarket||"sk",root);}
