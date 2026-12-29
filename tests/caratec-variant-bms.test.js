// Historical electrical/offer-contract fixture from 2026-12-28; not active stock.
import test from "node:test";
import assert from "node:assert/strict";
import { readHistoricalCatalog as readFile } from "./fixtures/merchant-retirement-history.mjs";
import {refreshCatalogProduct,recommendProducts} from "../src/products.js";
import {verifiedBatteryContinuousDischargeAmps} from "../src/caravan-bms-manufacturer-proof.js";
import {batteryDischargeEvidenceTier,batteryContinuousLimitNotBelowRequirement,batteryDischargeBuyerCheck} from "../src/caravan-bms-buyer-evidence.js";

test("Caratec CEB variant evidence uses exact unit energy and continuous current, not shared 300A",async()=>{
 for(const [path,merchant,locale] of [["data/products-sk.json","padabo_sk","sk"],["data/products-pl.json","padabo_pl","pl"]]){
  const c=JSON.parse(await readFile(path,"utf8"));
  for(const [id,ah,wh,amps,model,fit,tooHigh] of [
   ["107546_32892",105,1344,150,"CEB105BF",1000,1600],
   ["107546_32889",280,3584,250,"CEB280BF",2000,3000]
  ]){
   const raw=c.products.find(p=>p.id===merchant+":"+id);
   assert.ok(raw,path);
   const p=refreshCatalogProduct(raw);
   assert.equal(p.specs.capacityWh,wh,raw.id);
   assert.equal(p.specs.bmsManufacturerModel,model);
   assert.equal(verifiedBatteryContinuousDischargeAmps(p),amps);
   assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct(p)),amps);
   const setup={systemVoltage:12,batteryAh:ah,batteryType:"lifepo4",inverterWatts:fit};
   assert.equal(batteryDischargeEvidenceTier(p,setup),2);
   assert.match(batteryDischargeBuyerCheck(p,setup,locale),new RegExp(amps+" A"));
   assert.equal(batteryContinuousLimitNotBelowRequirement(p,{...setup,inverterWatts:tooHigh}),false);
   assert.equal(recommendProducts([raw],{...setup,inverterWatts:tooHigh},3,c.sources).battery.length,0);
   assert.equal(recommendProducts([raw],setup,3,{[merchant]:{status:"stale"}}).battery.length,0);
   for(const patch of [{available:false},{staleSource:true},{marketEligible:false},{priceCurrency:"USD"},{affiliateUrl:raw.productUrl},{description:"unrelated battery"},{name:raw.name+" Plus"},{specs:{...raw.specs,capacityWh:4000}},{specs:{...raw.specs,currentA:500}},{specs:{...raw.specs,bmsContinuousCurrentA:300}}]){
    assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct({...raw,...patch})),null,JSON.stringify(patch));
   }
  }
 }
 const cz=JSON.parse(await readFile("data/products.json","utf8"));
 for(const p of cz.products.filter(p=>p.id.startsWith("svetkaravanu:107546_")))assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct(p)),null);
});
