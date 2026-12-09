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
