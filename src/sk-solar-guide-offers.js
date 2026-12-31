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
const MAX_AGE=72*3600*1000;
export function skSolarGuideExpiresAt(payload,now=Date.now()){
  const stamp=payload?.generatedAt;
  if(payload?.market!=="sk-SK"||payload?.currency!=="EUR"||payload?.sources?.allpowers_eu?.status!=="ok"||
     !Array.isArray(payload.products)||typeof stamp!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(stamp))return null;
  const time=Date.parse(stamp);
  if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,19)!==stamp.slice(0,19)||time>now||now-time>=MAX_AGE)return null;
  return time+MAX_AGE;
}
export function selectSkSolarGuideOffers(payload,now=Date.now()){
  if(skSolarGuideExpiresAt(payload,now)===null)return [];
  return REVIEWED.flatMap(spec=>{
    const rows=payload.products.filter(p=>p?.id===spec.id);
    if(rows.length!==1)return [];
    const p=rows[0],dest="https://iallpowers.eu/products/"+spec.path;
    if(p.name!==spec.name||p.merchant!=="allpowers_eu"||(p.network!=null&&p.network!=="awin")||p.category!=="solar_panel"||
       p.available!==true||p.staleSource===true||p.priceCurrency!=="EUR"||!Number.isFinite(p.priceCzk)||p.priceCzk<=0||
       p.specs?.powerW!==100||p.productUrl!==dest)return [];
    try{
      const a=new URL(p.affiliateUrl);
      if(a.origin!=="https://www.awin1.com"||a.pathname!=="/cread.php"||a.username||a.password||a.hash||
         [...a.searchParams.keys()].some(k=>!["awinmid","awinaffid","ued"].includes(k))||
         ["awinmid","awinaffid","ued"].some(k=>a.searchParams.getAll(k).length!==1)||
         a.searchParams.get("awinmid")!=="38934"||a.searchParams.get("awinaffid")!=="3044971"||a.searchParams.get("ued")!==dest)return [];
      return [{...spec,product:p}];
    }catch{return [];}
  });
}
export function skSolarGuideLink(offer){
  return decorateAwinAffiliateUrl(offer.product.affiliateUrl,{market:"sk",category:"solar_panel",source:"product-card",placement:"solar_guide",scenarioCampaign:""});
}
export async function mountSkSolarGuide(root,{fetchImpl=globalThis.fetch,now=Date.now,windowRoot=globalThis.window}={}){
  const doc=root?.ownerDocument;
  if(doc?.documentElement?.lang!=="sk"||typeof fetchImpl!=="function")return null;
  const fallback=root.querySelector("[data-sk-solar-fallback]");
  if(!fallback)return null;
  const tracker=createVerifiedGuideImpressionTracker({documentRoot:doc,sections:[root],getAnalytics:()=>windowRoot?.MyPowerSetupAnalytics,Observer:windowRoot?.IntersectionObserver,allowedMerchants:["allpowers_eu"],now});
  let timer,payload=null,pending,version=0;
  const append=(parent,tag,value,cls)=>{const el=doc.createElement(tag);el.textContent=value;if(cls)el.className=cls;parent.append(el);return el;};
  const clear=()=>{if(timer!==undefined)windowRoot?.clearTimeout?.(timer);timer=undefined;root.querySelector("[data-sk-solar-list]")?.remove();root.dataset.liveOffers="0";fallback.hidden=false;tracker?.scan();};
  const render=()=>{
    clear();const current=now(),expiry=skSolarGuideExpiresAt(payload,current),offers=selectSkSolarGuideOffers(payload,current);
    if(expiry===null||!offers.length)return;
    const token=version,list=doc.createElement("ul");list.dataset.skSolarList="";list.className="guide-offer-list";
    const currency=new Intl.NumberFormat("sk-SK",{style:"currency",currency:"EUR"});
    for(const offer of offers){
      const p=offer.product,item=doc.createElement("li");append(item,"strong",offer.label);
      append(item,"p",currency.format(p.priceCzk)+" · cena z poslednej aktualizácie","guide-offer-price");
      const link=append(item,"a","Overiť aktuálnu cenu a dostupnosť →","button button-primary");
      link.href=skSolarGuideLink(offer);link.target="_blank";link.rel="sponsored noopener noreferrer";
      Object.assign(link.dataset,{affiliateClick:"",merchant:p.merchant,category:"solar_panel",source:"editorial-comparison",productId:p.id,offerExpiresAt:String(expiry)});
      const guard=event=>{if(token!==version||!selectSkSolarGuideOffers(payload,now()).some(o=>o.id===offer.id&&o.product.priceCzk===p.priceCzk&&o.product.affiliateUrl===p.affiliateUrl)){event.preventDefault();event.stopPropagation();clear();return;}
        if(event.type==="auxclick"?event.button===1:event.button===0||event.button===undefined)trackAffiliateClick(link,(name,params)=>windowRoot?.MyPowerSetupAnalytics?.track?.(name,params));};
      link.addEventListener("click",guard);link.addEventListener("auxclick",guard);list.append(item);
    }
    const single=offers.find(o=>o.path==="allpowers-sf100-flexible-solar-panel-100w"),bundle=offers.find(o=>o.path==="allpowers-4pcs-sf100-flexible-solar-panel-100w");
    if(single&&bundle){const diff=4*single.product.priceCzk-bundle.product.priceCzk;if(diff>0)append(list,"li","Podľa poslednej aktualizácie je sada lacnejšia než štyri samostatné SF100 o "+currency.format(diff)+". Nejde o porovnanie s historickou cenou.");}
    root.append(list);fallback.hidden=true;root.dataset.liveOffers=String(offers.length);tracker?.scan();
    timer=windowRoot?.setTimeout?.(render,Math.max(1,expiry-now()+1));
  };
  const refresh=()=>{if(pending)return pending;version++;payload=null;clear();
    pending=(async()=>{try{const r=await fetchImpl("/data/products-sk.json",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});if(r.ok&&/^application\/json\b/i.test(r.headers.get("content-type")||""))payload=await r.json();}catch{payload=null;}render();})().finally(()=>{pending=null;});return pending;};
  doc.addEventListener?.("visibilitychange",()=>{if(!doc.hidden)void refresh();});windowRoot?.addEventListener?.("focus",()=>void refresh());
  await refresh();return {refresh};
}
if(typeof document!=="undefined"&&typeof window!=="undefined"){const root=document.querySelector("[data-sk-solar-guide]");if(root)void mountSkSolarGuide(root);}
