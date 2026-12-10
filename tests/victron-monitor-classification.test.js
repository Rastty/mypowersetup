import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {classifyProduct,refreshCatalogProduct,recommendProducts,normalizeProduct} from "../src/products.js";

test("Victron monitor name and category identify an instrument rather than a battery",()=>{
 const examples=[
 ["Sledovač stavu baterie Victron Energy BMV 700","Baterie | Ukazatele stavu nabíjení baterie"],
 ["Sledovač stavu dvoch batérií Victron Energy SmartShunt IP65 model 300A","Batérie | Indikátory stavu batérie"],
 ["Monitor stanu dwóch akumulatorów Victron Energy SmartShunt model 500A","Akumulatory | Wskaźniki stanu naładowania akumulatora"]
 ];
 for(const [name,categoryPath] of examples){
  const specs={voltageV:12,capacityAh:200,batteryType:"lifepo4"};
  const product={id:"test:monitor",name,categoryPath,specs,category:"battery",available:true,verifiedAt:"2026-12-10"};
  assert.equal(classifyProduct(product),"other");
  assert.equal(refreshCatalogProduct(product).category,"other");
  assert.equal(recommendProducts([product],{systemVoltage:12,batteryAh:100,batteryType:"lifepo4",inverterWatts:0}).battery.length,0);
  assert.equal(normalizeProduct({id:"monitor",name,category:categoryPath,description:"12 V 200 Ah LiFePO4",url:"https://www.svetkaravanu.cz/monitor/",price:"1000",available:true},"svetkaravanu").category,"other");
 }
 assert.equal(classifyProduct({name:"Baterie Victron Energy LiFePO4 12 V 200 Ah",categoryPath:"Baterie",specs:{capacityAh:200}}),"battery");
 assert.equal(classifyProduct({name:"Baterie Victron Energy LiFePO4 12 V 200 Ah s monitoringem",categoryPath:"Baterie",specs:{capacityAh:200}}),"battery");
});
test("all known monitor rows from core live feed snapshots stay out of battery results",async()=>{
 for(const path of ["data/products.json","data/products-sk.json","data/products-pl.json"]){
  const d=JSON.parse(await readFile(path,"utf8"));
  for(const p of d.products.filter(p=>/\bvictron energy\b/i.test(p.name)&&/\b(?:BMV[-\s]?(?:700H?|702|712|710H)|SmartShunt)\b/i.test(p.name)&&/sledovač stavu|monitor stanu/i.test(p.name))){
   assert.equal(refreshCatalogProduct(p).category,"other",p.id);
  }
 }
});
