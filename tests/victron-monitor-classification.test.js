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

test("device expansion packs never qualify as caravan house batteries", async()=>{
 const examples=[
  "Přídavná baterie pro kompresorové lednice Mestic MCCM/MCC",
  "Prídavná batéria pre nabíjaciu stanicu EcoFlow River 3 Plus kapacita 286 Wh",
  "Prídavná batéria pre klimatizáciu EcoFlow Wave 3",
  "Dodatkowy akumulator do stacji ładującej EcoFlow River 3 Plus pojemność 572 Wh",
  "Dodatkowy akumulator do lodówek kompresorowych Mestic MCCM/MCC"
 ];
 for(const name of examples){
  const product={id:"test:expansion",name,categoryPath:"Batérie",specs:{voltageV:12,capacityAh:100,batteryType:"lifepo4"},category:"battery",available:true,verifiedAt:"2026-12-10"};
  assert.equal(classifyProduct(product),"other",name);
  assert.equal(refreshCatalogProduct(product).category,"other",name);
  assert.equal(recommendProducts([product],{systemVoltage:12,batteryAh:50,batteryType:"lifepo4",inverterWatts:0}).battery.length,0,name);
 }
 assert.equal(classifyProduct({name:"Baterie EcoFlow LiFePO4 12 V 100 Ah",categoryPath:"Baterie",specs:{capacityAh:100}}),"battery");
 assert.equal(classifyProduct({name:"Přídavná baterie pro karavan 12 V 100 Ah",categoryPath:"Baterie",specs:{capacityAh:100}}),"battery");
 for(const [path,ids] of [
  ["data/products.json",["svetkaravanu:108321"]],
  ["data/products-sk.json",["padabo_sk:105296_31361","padabo_sk:105296_31362","padabo_sk:105305","padabo_sk:108321"]],
  ["data/products-pl.json",["padabo_pl:105296_31361","padabo_pl:105296_31362","padabo_pl:105305","padabo_pl:108321"]]
 ]){
  const d=JSON.parse(await readFile(path,"utf8"));
  for(const p of d.products.filter(p=>ids.includes(p.id))){
   assert.equal(refreshCatalogProduct(p).category,"other",p.id);
  }
 }
});
