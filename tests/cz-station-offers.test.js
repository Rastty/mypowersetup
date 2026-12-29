import test from "node:test";
import assert from "node:assert/strict";
import { CZ_STATIONS,projectCzStationOffers,selectCzStationOffers,CZ_STATION_MAX_AGE } from "../src/cz-station-offers.js";
import { buildAffiliateUrl } from "../src/products.js";
const date="2026-12-09T10:00:00.000Z",now=Date.parse(date);
const products=CZ_STATIONS.map((row,i)=>{const productUrl="https://www.svetkaravanu.cz"+row.path;return {id:"svetkaravanu:test-"+i,merchant:"svetkaravanu",category:"other",productUrl,affiliateUrl:buildAffiliateUrl("svetkaravanu",productUrl),priceCzk:32000+i,priceCurrency:"CZK",available:true}});
test("exact fresh station projection does not promote component categories",()=>{
 const view=projectCzStationOffers(products,"ok",date);
 assert.equal(view.products.length,2);
 assert.deepEqual(selectCzStationOffers(view,now).map(x=>x.specs.capacityWh),[1536,2048]);
 assert.deepEqual(selectCzStationOffers(view,now).map(x=>x.specs.dcOutputA),[10,10]);
 assert.deepEqual(products.map(p=>p.category),["other","other"]);
 assert.equal(selectCzStationOffers(view,now-1).length,0);
 assert.equal(selectCzStationOffers(view,now+CZ_STATION_MAX_AGE+1).length,0);
 assert.equal(projectCzStationOffers(products,"stale",date).products.length,0);
 assert.equal(projectCzStationOffers([...products,products[0]],"ok",date).products.length,1);
 for(const patch of [{available:null},{priceCurrency:"EUR"},{affiliateUrl:"https://example.com"},{staleSource:true},{productUrl:products[0].productUrl+"?variant=plus"}]){
  assert.equal(projectCzStationOffers([{...products[0],...patch}],"ok",date).products.length,0);
 }
 assert.equal(selectCzStationOffers({...view,products:[view.products[0],view.products[0]]},now).length,0);
});

import { selectStationGuideOffers,STATION_GUIDE_LOCALES } from "../src/cz-station-guide-offers.js";
import { projectCzEcoFlowStation,ECOFLOW_CZ_STATION } from "../src/cz-station-offers.js";
import { readFileSync } from "node:fs";
const eu=projectCzEcoFlowStation({handle:ECOFLOW_CZ_STATION.handle,variants:[{id:ECOFLOW_CZ_STATION.variantId,sku:ECOFLOW_CZ_STATION.sku,available:true,price:129900}]},date);
const pages={"sk-SK":"sk/sprievodca/power-station-alebo-pevna-instalacia-karavan","pl-PL":"pl/poradnik/power-station-czy-stala-instalacja-kamper","hu-HU":"hu/utmutatok/power-station-vagy-beepitett-rendszer-lakoauto","pt-PT":"pt/guias/power-station-ou-instalacao-fixa-autocaravana","ro-RO":"ro/ghiduri/statie-portabila-sau-instalatie-fixa-autorulota","sl-SI":"si/vodici/prenosna-elektrarna-ali-fiksna-instalacija-avtodom"};
test("same exact owner-approved EU offer and fail-closed eligibility throughout seven markets",()=>{
 for(const market of Object.keys(STATION_GUIDE_LOCALES)){
  const offers=selectStationGuideOffers(eu,market,now);
  assert.equal(offers.length,1,market);const p=offers[0].product,u=new URL(p.affiliateUrl);
  assert.equal(u.searchParams.get("awinmid"),"59181");assert.equal(u.searchParams.get("awinaffid"),"3044971");
  assert.equal(u.searchParams.get("ued"),p.productUrl);
  for(const snapshot of [{...eu,sourceStatus:"unavailable"},{...eu,products:[{...p,available:false}]},{...eu,products:[{...p,affiliateUrl:"https://example.com"}]},{...eu,market:"de-DE"}])assert.equal(selectStationGuideOffers(snapshot,market,now).length,0);
  assert.equal(selectStationGuideOffers(eu,market,now+CZ_STATION_MAX_AGE+1).length,0);
 }
 for(const market of Object.keys(pages))assert.equal(selectStationGuideOffers(projectCzStationOffers(products,"ok",date),market,now).length,0);
 assert.equal(selectStationGuideOffers(eu,"de-DE",now).length,0);
 assert.equal(selectStationGuideOffers(eu,"constructor",now).length,0);
});
test("six localized guide sections use one existing guarded renderer with no static affiliate link",()=>{
 for(const [market,path] of Object.entries(pages)){
  const html=readFileSync(path+"/index.html","utf8");
  assert.equal(html.match(/data-eu-station-offers/g)?.length,1,market);
  assert.ok(html.includes('data-station-market="'+market+'"'));
  assert.ok(html.includes('data-station-fallback'));
  assert.ok(html.includes('/src/cz-station-guide-offers.js?v=20261229-'+(market==="pl-PL"?"eu1":"p300")));
  assert.ok(html.includes('manuals.ecoflow.com/eu/product/delta-3-max?lang=en_US'));
  assert.equal(html.includes('awin1.com/cread.php'),false);
 }
});

import { selectP300GuideOffer,selectCombinedStationGuideOffers,P300_GUIDE_CATALOGS } from "../src/cz-station-guide-offers.js";
for(const [market,locale] of Object.entries(P300_GUIDE_CATALOGS))test(`${market}: P300 exact catalog row remains independent from the large station`,()=>{
 const pt=market==="pt-PT";
 const productUrl=pt?"https://allpowers-pt.com/products/allpowers-volix-p300-estacao-de-energia-portatil-300w-256wh?variant=51209363489085":"https://iallpowers.eu/products/volix-p300?variant=52607632703795";
 const merchant=pt?"allpowers_pt":"allpowers_eu";
 const u=new URL("https://www.awin1.com/cread.php");u.searchParams.set("awinmid",pt?"125820":"38934");u.searchParams.set("awinaffid","3044971");u.searchParams.set("ued",productUrl);
 const row={id:pt?"allpowers_pt-10195313164605":"allpowers_eu:9935348629811",merchant,variantId:pt?51209363489085:52607632703795,sku:"VOLIX-P300-EU",category:"power_station",available:true,priceCurrency:"EUR",priceCzk:159,productUrl,affiliateUrl:u.href,marketEligible:true,specs:{capacityWh:256,powerW:300,pureSine:true,batteryType:"lifepo4",solarInputW:110,dcOutputA:10}};
 const fixture={market,generatedAt:date,products:[row],sources:{[merchant]:{status:"ok"}}};
 const result=selectP300GuideOffer(fixture,market,now);
 assert.equal(result.length,1);
 assert.equal(result[0].specs.capacityWh,256);
 assert.equal(new URL(result[0].product.affiliateUrl).searchParams.get("awinmid"),market==="pt-PT"?"125820":"38934");
 assert.equal(new URL(result[0].product.affiliateUrl).searchParams.get("awinaffid"),"3044971");
 for(const mod of [{available:false},{staleSource:true},{marketEligible:false},{sku:"bundle"},{variantId:12},{productUrl:row.productUrl+"&bundle=1"},{affiliateUrl:row.affiliateUrl.replace("3044971","123")},{priceCurrency:"USD"},{priceCzk:0},{specs:{...row.specs,powerW:600}}])assert.equal(selectP300GuideOffer({...fixture,products:[{...row,...mod}]},market,now).length,0);
 for(const bad of [{...fixture,market:"de-DE"},{...fixture,sources:{[row.merchant]:{status:"stale"}}},{...fixture,products:[row,row]}])assert.equal(selectP300GuideOffer(bad,market,now).length,0);
 assert.equal(selectP300GuideOffer(fixture,market,now-1).length,0);
 assert.equal(selectP300GuideOffer(fixture,market,now+CZ_STATION_MAX_AGE+1).length,0);
 assert.equal(selectCombinedStationGuideOffers(eu,fixture,market,now).length,2);
 assert.equal(selectCombinedStationGuideOffers(null,fixture,market,now).length,1);
 assert.equal(selectCombinedStationGuideOffers(eu,null,market,now).length,1);
 assert.equal(selectP300GuideOffer(fixture,"pl-PL",now).length,0);
 assert.ok(readFileSync(pages[market]+"/index.html","utf8").includes('id="p300-example"'));
});
