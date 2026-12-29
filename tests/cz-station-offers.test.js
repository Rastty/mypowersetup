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
  assert.ok(html.includes('/src/cz-station-guide-offers.js?v=20261229-eu1'));
  assert.ok(html.includes('manuals.ecoflow.com/eu/product/delta-3-max?lang=en_US'));
  assert.equal(html.includes('awin1.com/cread.php'),false);
 }
});
