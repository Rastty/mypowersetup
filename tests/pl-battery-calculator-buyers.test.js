import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { calculateLanding } from "../src/calculator-landing.js";
import { mountBatteryCalculatorBuyers } from "../src/battery-calculator-offers-browser.js";
import { acceptMarketBatterySnapshot, projectMarketBatteryCalculatorOffers } from "../src/market-battery-calculator-offers.js";

const fixture=JSON.parse(await readFile("tests/fixtures/market-battery-calculator-offers.json","utf8"));
for(const locale of ["pl","hu"]){
const feed=fixture[locale];
class Node {
 constructor(doc,tag="div"){this.ownerDocument=doc;this.tagName=tag;this.children=[];this.dataset={};this.hidden=false;this.events={};this.textContent="";}
 append(...children){this.children.push(...children);}
 replaceChildren(){this.children=[];}
 get childElementCount(){return this.children.length;}
 addEventListener(name,fn){this.events[name]=fn;}
 querySelector(key){return this.selectors?.[key]??null;}
 all(predicate){return this.children.flatMap(n=>[...(predicate(n)?[n]:[]),...n.all(predicate)]);}
}
function mount(){
 const doc={createElement(tag){return new Node(doc,tag);},addEventListener(){}};
 const section=new Node(doc),list=new Node(doc),fallback=new Node(doc),count=new Node(doc);
 section.selectors={"[data-battery-offer-list]":list,"[data-battery-offer-fallback]":fallback,"[data-battery-offer-count]":count};
 const root=new Node(doc);root.dataset={calculatorIntent:"battery-capacity",calculatorLocale:locale};root.selectors={"[data-battery-buyers]":section};let time=Date.parse(feed.generatedAt)+1000;
 const buyer=mountBatteryCalculatorBuyers(root,{now:()=>time,fetchImpl:async(path,opts)=>{assert.equal(path,`/data/battery-calculator-offers-${locale}.json`);assert.equal(opts.cache,"no-store");return {ok:true,json:async()=>structuredClone(feed)}},windowRoot:{}});
 return {buyer,section,list,setTime(value){time=value;}};
}
const calc=(v,type="lifepo4",wh=300)=>calculateLanding("battery-capacity",{dailyWh:wh,autonomyDays:2,batteryType:type,systemVoltage:v},locale).result;

test(locale+" powerqueen cards show actual EUR price and attributed purchase links only after calculation",async()=>{
 const {buyer,section,list,setTime}=mount();
 for(const [voltage,expected] of [[12,1],[24,2]]){
  await buyer.update(calc(voltage));
  assert.equal(section.dataset.liveOffers,String(expected));
  const links=list.all(n=>n.tagName==="a");
  assert.equal(links.length,expected);
  for(const a of links){
   const u=new URL(a.href);
   assert.equal(u.searchParams.get("awinmid"),"97025");assert.equal(u.searchParams.get("awinaffid"),"3044971");
   assert.equal(u.searchParams.get("clickref"),`mps_${locale}_battery`);assert.equal(u.searchParams.get("clickref4"),"placement_battery_calculator");
   assert.equal(a.rel,"sponsored noopener noreferrer");assert.equal(a.dataset.merchant,"powerqueen_eu");
  }
  for(const price of list.all(n=>n.className==="battery-offer-price")){assert.match(price.textContent,/€|EUR/);assert.doesNotMatch(price.textContent,/PLN|zł|HUF|Ft/);}
  buyer.invalidate();assert.equal(section.hidden,true);assert.equal(list.childElementCount,0);
 }
 await buyer.update(calc(12,"lead"));assert.equal(list.childElementCount,0);
 await buyer.update(calc(12,"lifepo4",9000));assert.equal(list.childElementCount,0);
 setTime(Date.parse(feed.generatedAt)+73*3600000);
 await buyer.update(calc(12));assert.equal(list.childElementCount,0);
});

test(locale+" old Padabo and non-EUR inputs remain blocked; current source projections expire safely",()=>{
 const old=fixture.sk.products.find(p=>p.merchant==="padabo_sk");
 assert.equal(acceptMarketBatterySnapshot(locale,{...feed,products:[{...old,merchant:`padabo_${locale}`,priceCurrency:"PLN"}]}),false);
 assert.equal(acceptMarketBatterySnapshot(locale,{...feed,products:[{...feed.products[0],priceCurrency:"PLN"}]}),false);
 const p=projectMarketBatteryCalculatorOffers(locale,{...feed,sources:{powerqueen_eu:{status:"stale"}}},Date.parse(feed.generatedAt));
 assert.deepEqual(p.products,[]);
});

}
