import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { selectExpansionBatteryGuideOffers, expansionBatteryGuideLink } from "../src/expansion-battery-guide-offers.js";
const feed=JSON.parse(await readFile("tests/fixtures/eu-battery-current.json","utf8"));
const paths={
 ro:["ro/ghiduri/capacitate-baterie-autorulota/index.html","src/expansion-search-content-ro.js"],
 si:["si/vodici/kapaciteta-baterije-avtodom/index.html","src/expansion-search-content-si.js"],
 pt:["pt/guias/capacidade-bateria-autocaravana/index.html","src/expansion-search-content.js"]
};
for(const [locale,files] of Object.entries(paths)){
 const data=feed[locale],now=Date.parse(data.generatedAt)+1000;
 test(locale+" three exact reviewed offers, EUR and distinct attributed destinations",()=>{
  const rows=selectExpansionBatteryGuideOffers(locale,data,now);
  assert.deepEqual(rows.map(p=>[p.specs.voltageV,p.specs.capacityAh,p.specs.bmsContinuousCurrentA]),[[12,200,200],[24,100,100],[24,200,200]]);
  for(const p of rows){
   const u=new URL(expansionBatteryGuideLink(locale,p));
   assert.equal(u.searchParams.get("awinmid"),"97025");
   assert.equal(u.searchParams.get("awinaffid"),"3044971");
   assert.equal(u.searchParams.get("ued"),p.productUrl);
   assert.equal(u.searchParams.get("clickref"),"mps_"+locale+"_battery");
   assert.equal(u.searchParams.get("clickref4"),"placement_battery_guide");
   assert.equal(p.priceCurrency,"EUR");
  }
 });
 test(locale+" stale, invalid, cross-market, unavailable, duplicate and unverified rows fail closed",()=>{
  const p=data.products[0],only=x=>({...data,products:[x]});
  for(const mod of [{available:false},{marketEligible:undefined},{marketEligible:false},{staleSource:true},{priceCurrency:"USD"},{priceCzk:0},{name:"Different model"},{productUrl:p.productUrl+"?variant=bundle"},{affiliateUrl:p.affiliateUrl+"&awinaffid=0"},{specs:{...p.specs,capacityAh:999}}])
   assert.deepEqual(selectExpansionBatteryGuideOffers(locale,only({...p,...mod}),now),[],JSON.stringify(mod));
  for(const payload of [{...data,products:[p,p]},{...data,market:"de-DE"},{...data,sources:{powerqueen_eu:{status:"stale"}}},{...data,generatedAt:"2026-02-31T12:00:00Z"}])
   assert.deepEqual(selectExpansionBatteryGuideOffers(locale,payload,now),[]);
  assert.deepEqual(selectExpansionBatteryGuideOffers(locale,data,now+73*3600000),[]);
  assert.deepEqual(selectExpansionBatteryGuideOffers(locale,data,now-2000),[]);
 });
 test(locale+" source generator and served HTML share exactly one offer block, no hardcoded affiliate links",async()=>{
  for(const file of files){
   const html=await readFile(file,"utf8");
   assert.equal(html.split('data-expansion-battery-guide="'+locale+'"').length,2);
   assert.equal(html.split('data-battery-guide-fallback').length,2);
   assert.match(html,/expansion-battery-guide-offers\.js\?v=20261230-eu1/);
   assert.doesNotMatch(html,/awin1\.com\/cread\.php/);
  }
 });
}

import { mountExpansionBatteryGuide } from "../src/expansion-battery-guide-offers.js";
function dom(locale){
 const nodes=[];
 const doc={documentElement:{lang:locale==="si"?"sl":locale},hidden:false,addEventListener(){},createElement(tag){
  let n={tag,dataset:{},children:[],ownerDocument:doc,events:{},append(x){this.children.push(x);x.parent=this;},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);},addEventListener(k,fn){this.events[k]=fn;},querySelector(sel){return this.children.find(x=>sel==="[data-battery-guide-list]"&&Object.hasOwn(x.dataset,"batteryGuideList"));}};
  nodes.push(n);return n;
 }};
 const root=doc.createElement("section");root.dataset.expansionBatteryGuide=locale;
 const fallback=doc.createElement("p");fallback.hidden=false;
 const query=root.querySelector.bind(root);
 root.querySelector=sel=>sel==="[data-battery-guide-fallback]"?fallback:query(sel);
 return {root,fallback,nodes};
}
for(const locale of Object.keys(paths))test(locale+" mounted cards, no click on expired snapshot, failed refresh clears",async()=>{
 const data=feed[locale],view=dom(locale);let now=Date.parse(data.generatedAt)+1000,fail=false,tracks=0;
 const windowRoot={addEventListener(){},setTimeout(){return 1},clearTimeout(){},MyPowerSetupAnalytics:{track(){tracks++;}}};
 const mounted=await mountExpansionBatteryGuide(view.root,{windowRoot,now:()=>now,fetchImpl:async(url,opts)=>{
  assert.equal(url,"/data/products-"+locale+".json");assert.equal(opts.cache,"no-store");assert.equal(opts.redirect,"error");
  return fail?{ok:false}:{ok:true,headers:{get:()=>"application/json"},json:async()=>data};
 }});
 assert.equal(view.root.dataset.liveOffers,"3");assert.equal(view.fallback.hidden,true);
 const links=view.nodes.filter(n=>n.tag==="a");
 assert.equal(links.length,3);assert.ok(links.every(n=>n.rel.includes("sponsored")));
 now+=73*3600000;
 let prevented=false;
 links[0].events.click({type:"click",button:0,preventDefault(){prevented=true},stopPropagation(){}});
 assert.equal(prevented,true);assert.equal(tracks,0);assert.equal(view.root.dataset.liveOffers,"0");
 now=Date.parse(data.generatedAt)+1000;await mounted.refresh();
 assert.equal(view.root.dataset.liveOffers,"3");
 fail=true;await mounted.refresh();
 assert.equal(view.root.dataset.liveOffers,"0");assert.equal(view.fallback.hidden,false);
});
