import { affiliateProgramEnded } from "./retired-affiliate-merchants.js";
import { buildAffiliateUrl } from "./products.js";

// Exact Czech merchant pages and independently reviewed EU model specifications.
// https://manuals.ecoflow.com/eu/product/delta-3-1500?lang=de_DE
// https://eu.ecoflow.com/products/delta-3-max-series-portable-power-station
export const CZ_STATIONS = Object.freeze([
 Object.freeze({path:"/nabijeci-stanice-ecoflow-delta-3-1500_z104274/",name:"EcoFlow DELTA 3 1500",capacityWh:1536,powerW:1800,solarInputW:500,dcOutputA:10}),
 Object.freeze({path:"/nabijeci-stanice-ecoflow-delta-3-max_z107011/",name:"EcoFlow DELTA 3 Max",capacityWh:2048,powerW:2400,solarInputW:500,dcOutputA:10}),
]);
export const CZ_STATION_MAX_AGE = 48*60*60*1000;
const merchant="svetkaravanu";
// Owner-confirmed EcoFlow EU Awin programme 59181 / publisher 3044971.
export const ECOFLOW_CZ_STATION = Object.freeze({handle:"delta-3-max-series-portable-power-station",variantId:51787034460503,sku:"EFD3M-G-EU-CBOX",merchant:"ecoflow_eu",name:"EcoFlow DELTA 3 Max",capacityWh:2048,powerW:2400,solarInputW:500,dcOutputA:10});
export const ECOFLOW_CZ_PRODUCT_URL="https://eu.ecoflow.com/products/"+ECOFLOW_CZ_STATION.handle+"?variant="+ECOFLOW_CZ_STATION.variantId;
export const ECOFLOW_CZ_PRODUCT_API="https://eu.ecoflow.com/products/"+ECOFLOW_CZ_STATION.handle+".js";
function ecoflowUrl(){
 const u=new URL("https://www.awin1.com/cread.php");
 u.searchParams.set("awinmid","59181");u.searchParams.set("awinaffid","3044971");u.searchParams.set("ued",ECOFLOW_CZ_PRODUCT_URL);
 return u.href;
}
function ecoflowEligible(p){
 return p?.merchant===ECOFLOW_CZ_STATION.merchant&&p.id==="ecoflow_eu:"+ECOFLOW_CZ_STATION.variantId&&p.available===true&&p.staleSource!==true&&p.priceCurrency==="EUR"&&Number.isFinite(p.priceCzk)&&p.priceCzk>0&&p.priceCzk<10000&&p.productUrl===ECOFLOW_CZ_PRODUCT_URL&&p.affiliateUrl===ecoflowUrl();
}
export function projectCzEcoFlowStation(shopify,generatedAt){
 const result={schemaVersion:1,market:"cs-CZ",generatedAt,sourceStatus:"unavailable",products:[]};
 if(shopify?.handle!==ECOFLOW_CZ_STATION.handle||!Array.isArray(shopify.variants))return result;
 const matches=shopify.variants.filter(v=>v?.id===ECOFLOW_CZ_STATION.variantId);
 if(matches.length!==1)return result;
 const v=matches[0];
 if(v.sku!==ECOFLOW_CZ_STATION.sku||v.available!==true||!Number.isSafeInteger(v.price)||v.price<=0)return result;
 const p={id:"ecoflow_eu:"+v.id,merchant:ECOFLOW_CZ_STATION.merchant,productUrl:ECOFLOW_CZ_PRODUCT_URL,affiliateUrl:ecoflowUrl(),available:true,priceCurrency:"EUR",priceCzk:v.price/100};
 if(!ecoflowEligible(p))return result;
 return {...result,sourceStatus:"ok",products:[p]};
}
function reviewed(product){
 if(ecoflowEligible(product))return ECOFLOW_CZ_STATION;
 try {
  const url=new URL(product.productUrl);
  return product.merchant===merchant && url.origin==="https://www.svetkaravanu.cz" && !url.search && !url.hash && !url.username && !url.password
    ? CZ_STATIONS.find(row=>row.path===url.pathname) : undefined;
 } catch { return undefined; }
}
function eligible(p){
 if(p?.merchant===ECOFLOW_CZ_STATION.merchant)return ecoflowEligible(p);
 const row=reviewed(p);
 if(!row || p.available!==true || p.staleSource===true || p.priceCurrency!=="CZK" || !Number.isFinite(p.priceCzk) || p.priceCzk<=0 || p.priceCzk>100000
   || typeof p.id!=="string" || !/^svetkaravanu:[^\s]{1,120}$/.test(p.id))return false;
 try{return p.affiliateUrl===buildAffiliateUrl(merchant,p.productUrl)}catch{return false}
}
function fresh(snapshot,now){
 const when=Date.parse(snapshot?.generatedAt);
 return Number.isFinite(when) && typeof snapshot.generatedAt==="string" && new Date(when).toISOString()===snapshot.generatedAt && when<=now && now-when<=CZ_STATION_MAX_AGE;
}
export function projectCzStationOffers(products,sourceStatus,generatedAt){
 const result={schemaVersion:1,market:"cs-CZ",generatedAt,sourceStatus:sourceStatus==="ok"?"ok":"unavailable",products:[]};
 if(result.sourceStatus!=="ok")return result;
 for(const row of CZ_STATIONS){
  const matches=products.filter(p=>reviewed(p)===row);
  if(matches.length!==1 || !eligible(matches[0]))continue;
  const p=matches[0];
  if(products.filter(x=>x.id===p.id).length!==1)continue;
  result.products.push({id:p.id,merchant,productUrl:p.productUrl,affiliateUrl:p.affiliateUrl,available:true,priceCurrency:"CZK",priceCzk:p.priceCzk});
 }
 return result;
}
export function selectCzStationOffers(snapshot,now=Date.now()){
 if(snapshot?.schemaVersion!==1 || snapshot.market!=="cs-CZ" || snapshot.sourceStatus!=="ok" || !fresh(snapshot,now)
   || !Array.isArray(snapshot.products) || snapshot.products.length>2)return [];
 const products=snapshot.products;
 if(products.some(p=>affiliateProgramEnded(p?.merchant,now)||!eligible(p)) || new Set(products.map(p=>p.id)).size!==products.length
   || new Set(products.map(p=>reviewed(p))).size!==products.length)return [];
 return products.map(product=>({product,specs:reviewed(product)}));
}
