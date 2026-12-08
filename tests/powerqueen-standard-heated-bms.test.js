import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshCatalogProduct } from "../src/products.js";
import { verifiedBatteryContinuousDischargeAmps } from "../src/caravan-bms-manufacturer-proof.js";
import { batteryDischargeEvidenceTier, batteryDischargeBuyerCheck, batteryContinuousLimitNotBelowRequirement } from "../src/caravan-bms-buyer-evidence.js";

const ids=["powerqueen_eu:7752832352476","powerqueen_eu:7896665686236"];
test("exact standard and self-heating Power Queen offers retain independent 100A proof in each core catalog",async()=>{
 for(const path of ["data/products.json","data/products-sk.json","data/products-pl.json"]){
  const catalog=JSON.parse(await readFile(path,"utf8"));
  for(const id of ids){
   const raw=catalog.products.find(p=>p.id===id);
   assert.ok(raw,path+" "+id);
   const p=refreshCatalogProduct(raw);
   assert.equal(verifiedBatteryContinuousDischargeAmps(p),100,path+" "+id);
   assert.equal(p.specs.capacityWh,id===ids[0]?2560:1280);
   assert.equal(p.specs.bmsEvidenceKind,"manufacturer_max_continuous");
   assert.equal(batteryDischargeEvidenceTier(p,{systemVoltage:12,inverterWatts:1000}),2);
   assert.equal(batteryDischargeEvidenceTier(p,{systemVoltage:12,inverterWatts:1300}),0);
   assert.equal(batteryContinuousLimitNotBelowRequirement(p,{systemVoltage:12,inverterWatts:1300}),false);
   for(const locale of ["cs","sk","pl"])assert.match(batteryDischargeBuyerCheck(p,{systemVoltage:12,inverterWatts:1000},locale),/100 A/);
   for(const change of [{available:false},{staleSource:true},{marketEligible:false},{priceCurrency:"USD"},{affiliateUrl:raw.productUrl},{description:"unrelated replacement"},{name:raw.name+" Plus"},{specs:{...raw.specs,bmsContinuousCurrentA:200}},{specs:{...raw.specs,currentA:200}},{specs:{...raw.specs,powerW:2560}},{specs:{...raw.specs,capacityWh:9999}}]){
    assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct({...raw,...change})),null,JSON.stringify(change));
   }
  }
 }
});
