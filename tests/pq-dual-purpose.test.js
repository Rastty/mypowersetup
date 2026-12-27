import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {refreshCatalogProduct,recommendProducts} from '../src/products.js';
import {verifiedBatteryContinuousDischargeAmps, knownDualPurposeContinuousDischargeLimit} from '../src/caravan-bms-manufacturer-proof.js';
import {batteryDischargeEvidenceTier,batteryContinuousLimitNotBelowRequirement} from '../src/caravan-bms-buyer-evidence.js';
import {reviewedBatteryChargingLimit,reviewConcurrentCharging} from '../src/caravan-concurrent-charge-review.js';
const source=JSON.parse(fs.readFileSync(new URL('./pq-dual-fixture.json',import.meta.url)));
const setup=(inverterWatts)=>({locale:'sk',systemVoltage:12,batteryAh:100,batteryType:'lifepo4',inverterWatts});
const recommend=(p,w)=>recommendProducts([p],setup(w)).battery;
test('exact source proves 100A continuous, not 1000A cranking; preserves affiliate URL',()=>{
 const p=refreshCatalogProduct(source);
 assert.equal(p.specs.bmsContinuousCurrentA,100);
 assert.equal(p.specs.currentA,1000);
 assert.equal(verifiedBatteryContinuousDischargeAmps(p),100);
 assert.equal(p.affiliateUrl,source.affiliateUrl);
 assert.equal(batteryDischargeEvidenceTier(p,setup(1000)),2);
 assert.match(recommend(source,1000)[0].checks.join(' '),/100 A/);
});
test('1500W previously passed the isolated exact product; now reject 148A demand',()=>assert.deepEqual(recommend(source,1500),[]));
test('at conservative nominal sizing boundary, 1020W passes, 1021W rejects',()=>{
 assert.equal(recommend(source,1020).length,1);assert.deepEqual(recommend(source,1021),[]);
});
test('contradictory 200A claimed field cannot promote; manufacturer safety limit remains',()=>{
 const p={...source,verifiedAt:'2026-12-27',specs:{...source.specs,bmsContinuousCurrentA:200}};
 assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct(p)),null);
 assert.deepEqual(recommend(p,1500),[]);
});
test('missing MCA corroboration cannot promote; known identity remains limited',()=>{
 const p={...source,description:'Group 24'};
 assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct(p)),null);
 assert.deepEqual(recommend(p,1500),[]);
});
test('other SKU, merchant or product URL never inherits proof',()=>{
 for(const delta of [{id:'powerqueen_eu:other'},{merchant:'other'}, {productUrl:source.productUrl+'-sibling'}]){
   const p={...source,...delta};assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct(p)),null);
   assert.equal(knownDualPurposeContinuousDischargeLimit(p),null);
 }
});
test('wrong publisher, currency or stale feed never gets positive proof',()=>{
 for(const delta of [{affiliateUrl:source.affiliateUrl.replace('3044971','1234')},{priceCurrency:'CZK'},{staleSource:true},{available:false},{marketEligible:false}]){
   assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct({...source,...delta})),null);
 }
});
test('do not relax a lower explicit continuous rating or make surge a sizing proof',()=>{
 const p={...source,specs:{...source.specs,bmsContinuousCurrentA:80}};
 assert.equal(batteryContinuousLimitNotBelowRequirement(p,setup(1000)),false);
 assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct(p)),null);
 assert.deepEqual(recommend(p,1000),[]);
});
test('no change to unrelated title-only unknown-discharge behaviour',()=>{
 const p={...source,id:'unrelated',productUrl:'https://example.com/other',name:'12V 100Ah LiFePO4 Battery',description:'100Ah capacity'};
 assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct(p)),null);
 assert.equal(batteryDischargeEvidenceTier(refreshCatalogProduct(p),setup(1000)),0);
});

test('charge evidence is independently documented; 20A recommended, 100A max',()=>{
 const p=refreshCatalogProduct(source);
 const lim=reviewedBatteryChargingLimit(p);
 assert.equal(lim.recommendedA,20);assert.equal(lim.maxA,100);
 const review=reviewConcurrentCharging([{category:'battery',product:p},{category:'controller',product:{specs:{currentA:60}}},{category:'dc_charger',product:{specs:{currentA:50}}}]);
 assert.equal(review.status,'over_max');
});
