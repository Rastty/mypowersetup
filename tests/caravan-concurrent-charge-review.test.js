// Historical electrical/offer-contract fixture from 2026-12-28; not active stock.
import test from "node:test";
import assert from "node:assert/strict";
import { readHistoricalCatalog as readFile } from "./fixtures/merchant-retirement-history.mjs";
import { refreshCatalogProduct } from "../src/products.js";
import { reviewedBatteryChargingLimit,reviewConcurrentCharging,concurrentChargeReviewMarkup } from "../src/caravan-concurrent-charge-review.js";
import { buildCaravanBuyerChecklist } from "../src/caravan-buyer-checklist.js";
import { purchaseReadyCaravanPackages } from "../src/caravan-package-readiness.js";
const cat=l=>readFile(new URL("../data/products"+(l==="cs"?"":"-"+l)+".json",import.meta.url),"utf8").then(JSON.parse);
const product=(id,category,amps)=>({id,category,name:id,merchant:"fixture",available:true,affiliateUrl:"https://example.test/offer/"+id,priceCzk:100,priceCurrency:"EUR",specs:{currentA:amps}});
const item=(category,product)=>({category,product,score:90,fit:1});
const setup=l=>({locale:l,systemVoltage:12,batteryAh:100,batteryType:"lifepo4",inverterWatts:0,charging:{dcDc:{suggestedCurrentAmps:30},shore:{suggestedCurrentAmps:15}}});
test("six reviewed NG SKUs distinguish charging 30/100A from 50A sustained discharge",async()=>{
 for(const [l,m] of [["cs","svetkaravanu"],["sk","padabo_sk"],["pl","padabo_pl"]]){
  const c=await cat(l);
  for(const [id,v] of [["107356_32721",12],["107358",24]]){
   const raw=c.products.find(p=>p.id===m+":"+id);assert.ok(raw,l);
   if(c.sources[m].status!=="ok"||!raw.available)continue;
   const b=refreshCatalogProduct(raw),limit=reviewedBatteryChargingLimit(b);
   assert.equal(limit?.recommendedA,30,l);
   assert.equal(limit?.maxA,100,l);
   assert.equal(limit?.voltageV,v,l);
   assert.equal(reviewedBatteryChargingLimit({...b,affiliateUrl:"https://example.test/wrong"}),null);
   assert.equal(reviewedBatteryChargingLimit({...b,recommendedQuantity:2}),null);
   assert.equal(reviewedBatteryChargingLimit({...b,staleSource:true}),null);
   assert.equal(reviewedBatteryChargingLimit({...b,specs:{...b.specs,bmsManufacturerModel:"BAT512120740"}}),null);
  }
 }
});
test("actual nameplate sum differentiates recommended, maximum and unknown; every alternate basket checked",async()=>{
 const c=await cat("cs"),raw=c.products.find(p=>p.id==="svetkaravanu:107356_32721");assert.ok(raw);
 if(c.sources.svetkaravanu.status!=="ok"||!raw.available)return;
 const b=refreshCatalogProduct(raw);
 const panel=item("solar_panel",product("panel","solar_panel",null));
 const make=(a,d,s)=>[item("battery",b),panel,item("controller",product("mppt","controller",a)),item("dc_charger",product("dcdc","dc_charger",d)),item("shore_charger",product("shore","shore_charger",s))];
 for(const [amps,status,sum] of [[[10,10,10],"within_nameplate_limit",30],[[30,30,40],"over_recommended",100],[[30,60,20],"over_max",110],[[20,null,10],"unknown",30],[[100,20,null],"over_max",120]]){
  const review=reviewConcurrentCharging(make(...amps));assert.equal(review.status,status);assert.equal(review.sumA,sum);
  for(const locale of ["cs","sk","pl"])assert.match(concurrentChargeReviewMarkup(review,locale),new RegExp('data-concurrent-charge-review="'+status+'"'));
 }
 const unknown=make(30,60,20).map(x=>x.category==="battery"?{...x,product:product("unknown","battery",100)}:x);
 assert.equal(reviewConcurrentCharging(unknown).status,"unknown","generic currentA is not charge limit evidence");
 const makePlan=(locale,items)=>{
  const rec=Object.fromEntries(items.map(x=>[x.category,[x]]));
  return buildCaravanBuyerChecklist({coverage:{required:items.map(x=>x.category)},recommendations:rec,setup:setup(locale),locale});
 };
 for(const locale of ["cs","sk","pl"]){
  const ok=make(20,30,15),bad=make(30,60,20);
  const plan=makePlan(locale,ok),held=makePlan(locale,bad);
  assert.equal(plan.complete,true);
  assert.equal(plan.concurrentChargeReview.status,"over_recommended");
  assert.equal(held.readyCount,5);
  assert.equal(held.complete,false);
  assert.equal(held.manualDesign,true);
  const variants=[{id:"recommended",items:ok,requiredCategoryCount:5},{id:"reserve",items:bad,requiredCategoryCount:5}];
  assert.deepEqual(purchaseReadyCaravanPackages(variants,plan).map(x=>x.id),["recommended"]);
  assert.deepEqual(purchaseReadyCaravanPackages(variants,held),[]);
 }
});

test("three exact Power Queen charge specifications on CZ/SK/PL catalogs",async()=>{
 const models=[
  ["7752838578396",12,40,200],
  ["7881294676188",24,40,200],
  ["7752840380636",24,20,100],
 ];
 for(const l of ["cs","sk","pl"]){
  const c=await cat(l);
  for(const [id,v,recommended,max] of models){
   const raw=c.products.find(p=>p.id==="powerqueen_eu:"+id);
   assert.ok(raw,l+":"+id);
   if(c.sources.powerqueen_eu.status!=="ok"||!raw.available)continue;
   const b=refreshCatalogProduct(raw),limit=reviewedBatteryChargingLimit(b);
   assert.equal(limit?.recommendedA,recommended,l+":"+id);
   assert.equal(limit?.maxA,max);
   assert.equal(limit?.voltageV,v);
   assert.equal(reviewedBatteryChargingLimit({...b,affiliateUrl:"https://example.test/wrong"}),null);
   assert.equal(reviewedBatteryChargingLimit({...b,recommendedQuantity:2}),null);
   assert.equal(reviewedBatteryChargingLimit({...b,staleSource:true}),null);
   assert.equal(reviewedBatteryChargingLimit({...b,marketEligible:false}),null);
   assert.equal(reviewedBatteryChargingLimit({...b,specs:{...b.specs,bmsManufacturerEvidenceUrl:"https://example.test/unreviewed"}}),null);
   const make=(a,d,s)=>[item("battery",b),item("controller",product("mppt","controller",a)),item("dc_charger",product("dcdc","dc_charger",d)),item("shore_charger",product("shore","shore_charger",s))];
   for(const [amps,status] of [[[recommended-2,1,1],"within_nameplate_limit"],[[max-2,1,1],"over_recommended"],[[max,1,1],"over_max"],[[1,null,1],"unknown"]]){
    const review=reviewConcurrentCharging(make(...amps));
    assert.equal(review.status,status,l+":"+id);
    assert.match(concurrentChargeReviewMarkup(review,l),new RegExp('data-concurrent-charge-review="'+status+'"'));
   }
  }
 }
});

test("known charge overload recovers only an exact compatible and priced battery, preserving all other rows",async()=>{
 for(const locale of ["cs","sk","pl"]){
  const c=await cat(locale);
  const raw=c.products.find(p=>p.id==="powerqueen_eu:7752840380636");
  const largeRaw=c.products.find(p=>p.id==="powerqueen_eu:7881294676188");
  assert.ok(raw&&largeRaw,locale);
  if(c.sources.powerqueen_eu.status!=="ok"||!raw.available||!largeRaw.available)continue;
  const b=refreshCatalogProduct(raw),large=refreshCatalogProduct(largeRaw);
  const mppt=product("mppt","controller",60),dc=product("dcdc","dc_charger",20);
  const shore=product("shore","shore_charger",40);
  shore.specs={...shore.specs,chargingCapacityRangeChemistry:"lifepo4",chargingCapacityMinAh:50,chargingCapacityMaxAh:200};
  const make=(alternative,shoreProduct=shore,changes={},manual=[])=>buildCaravanBuyerChecklist({
   coverage:{required:["battery","controller","dc_charger","shore_charger"],manualDesignCharging:manual},
   recommendations:{battery:[item("battery",b),...(alternative?[item("battery",alternative)]:[])],controller:[item("controller",mppt)],dc_charger:[item("dc_charger",dc)],shore_charger:[item("shore_charger",shoreProduct)]},
   setup:{...setup(locale),systemVoltage:24,...changes},locale
  });
  const result=make(large);
  assert.equal(result.complete,true,locale);
  assert.equal(result.concurrentChargeReview.status,"over_recommended");
  assert.equal(result.concurrentChargeReview.sumA,120);
  assert.equal(result.concurrentChargeReview.limit.maxA,200);
  assert.equal(result.concurrentChargeReview.replacement.previousMaxA,100);
  assert.equal(result.rows.find(row=>row.category==="battery").product.id,large.id);
  assert.equal(result.rows.find(row=>row.category==="shore_charger").shoreCapacityReview.status,"within_reviewed_range");
  assert.deepEqual(result.rows.slice(1).map(row=>row.product.id),["mppt","dcdc","shore"]);
  assert.match(concurrentChargeReviewMarkup(result.concurrentChargeReview,locale),/data-charge-compatible-replacement="true"/);
  for(const candidate of [null,{...large,available:false},{...large,staleSource:true},{...large,priceCurrency:"USD"},{...large,priceCzk:null},{...large,affiliateUrl:"https://example.test/invalid"},{...large,recommendedQuantity:2}]){
   const held=make(candidate);
   assert.equal(held.complete,false,locale);
   assert.equal(held.concurrentChargeReview.status,"over_max");
   assert.equal(held.rows[0].product.id,b.id);
  }
  assert.equal(make(large,{...shore,specs:{...shore.specs,chargingCapacityMaxAh:100}}).complete,false);
  assert.equal(make(large,{...shore,specs:{currentA:40}}).complete,false,"larger battery requires known shore range");
  assert.equal(make(large,shore,{inverterWatts:6000}).complete,false,"never replace with under-rated BMS");
  assert.equal(make(large,shore,{},["dc_charger"]).complete,false,"manual design cannot be resolved by a battery substitution");
 }
});
