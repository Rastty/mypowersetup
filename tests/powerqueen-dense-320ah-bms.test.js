import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {refreshCatalogProduct,recommendProducts} from "../src/products.js";
import {verifiedBatteryContinuousDischargeAmps} from "../src/caravan-bms-manufacturer-proof.js";
import {batteryDischargeEvidenceTier,batteryContinuousLimitNotBelowRequirement,batteryDischargeBuyerCheck} from "../src/caravan-bms-buyer-evidence.js";

const ID="powerqueen_eu:9382555746524";
test("reviewed exact 320Ah Dense Smart is 200A max continuous, never 1000A surge",async()=>{
 for(const path of ["data/products.json","data/products-sk.json","data/products-pl.json"]){
  const c=JSON.parse(await readFile(path,"utf8"));
  const raw=c.products.find(p=>p.id===ID);
  assert.ok(raw,path);const p=refreshCatalogProduct(raw);
  assert.equal(verifiedBatteryContinuousDischargeAmps(p),200,path);
  assert.equal(p.specs.capacityWh,4096);assert.equal(p.specs.bmsManufacturerModel,"EA-140A28B-1C");
  assert.equal(batteryDischargeEvidenceTier(p,{systemVoltage:12,inverterWatts:2000}),2);
  assert.equal(batteryContinuousLimitNotBelowRequirement(p,{systemVoltage:12,inverterWatts:2500}),false);
  for(const locale of ["cs","sk","pl"])assert.match(batteryDischargeBuyerCheck(p,{systemVoltage:12,inverterWatts:2000},locale),/200 A/);
  const patches=[{available:false},{staleSource:true},{marketEligible:false},{priceCurrency:"USD"},{affiliateUrl:raw.productUrl},{description:"unrelated battery"},{name:raw.name+" Plus"},{specs:{...raw.specs,capacityWh:3840}},{specs:{...raw.specs,powerW:5120}},{specs:{...raw.specs,currentA:1000}},{specs:{...raw.specs,bmsContinuousCurrentA:1000}}];
  for(const patch of patches)assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct({...raw,...patch})),null,JSON.stringify(patch));
  const setup={systemVoltage:12,batteryAh:300,batteryType:"lifepo4",inverterWatts:2000};
  assert.equal(recommendProducts([raw],setup,3,{powerqueen_eu:{status:"stale"}}).battery.length,0);
  assert.equal(recommendProducts([raw],{...setup,inverterWatts:2500},3,c.sources).battery.length,0);
  const other=c.products.find(p=>p.id==="powerqueen_eu:7912987918556");
  assert.ok(other,path);
  const corrected=refreshCatalogProduct(other);
  assert.equal(corrected.specs.capacityWh,3840);
  assert.equal(corrected.specs.bmsManufacturerModel,"EF-13CA28N-12");
  assert.equal(verifiedBatteryContinuousDischargeAmps(corrected),200);
  assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct(corrected)),200,"idempotent");
  assert.equal(batteryDischargeEvidenceTier(corrected,{systemVoltage:12,inverterWatts:2000}),2);
  assert.equal(recommendProducts([other],{...setup,inverterWatts:2500},3,c.sources).battery.length,0);
  for(const patch of [{available:false},{staleSource:true},{marketEligible:false},{priceCurrency:"USD"},{affiliateUrl:other.productUrl},{description:"unrelated battery"},{name:other.name+" Plus"},{specs:{...other.specs,capacityWh:4000}},{specs:{...other.specs,powerW:5120}},{specs:{...other.specs,currentA:1000}},{specs:{...other.specs,bmsContinuousCurrentA:1000}}]){
   assert.equal(verifiedBatteryContinuousDischargeAmps(refreshCatalogProduct({...other,...patch})),null,JSON.stringify(patch));
  }
 }
});
