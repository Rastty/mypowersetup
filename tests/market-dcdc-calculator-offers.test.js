import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {calculateDcDcCharger} from "../src/dc-dc-charger.js";
import {projectMarketDcdcOffers,selectMarketDcdcOffers,marketDcdcExpiresAt,marketDcdcTiming,isMarketDcdcStillEligible,acceptMarketDcdcSnapshot} from "../src/market-dcdc-calculator-offers.js";
for(const locale of ["sk","pl","hu"])test(locale+" DC-DC local choices respect direction and unrounded charging current",async()=>{
 const full=JSON.parse(await readFile(`data/products-${locale}.json`,"utf8")),compact=JSON.parse(await readFile(`data/dcdc-calculator-offers-${locale}.json`,"utf8")),now=Date.parse(compact.generatedAt);
 assert.deepEqual(compact,projectMarketDcdcOffers(locale,full));
 const r=calculateDcDcCharger({batteryCapacityAh:200,replenishPercent:50,targetDriveHours:2,sourceVoltage:14.2,batteryVoltage:12,spareAlternatorCurrentA:90,batteryMaxChargeCurrentA:100,efficiencyPercent:90});
 const offers=selectMarketDcdcOffers(locale,compact,r,now);
 assert.equal(compact.schemaVersion,2);assert.equal(compact.products.length,1);assert.equal(offers.length,1);
 assert.deepEqual(offers.map(p=>p.model.amps),compact.products.filter(p=>p.specs.chargingVoltagesV[0]===12).map(p=>p.specs.currentA).sort((a,b)=>b-a));
 for(const p of offers){assert.equal(p.model.input,12);assert.equal(p.priceCurrency,"GBP");assert.equal(p.merchant,"butler_technik");assert.ok(marketDcdcTiming(r,p).minimumHours>=100/p.model.amps);}
 const tight=calculateDcDcCharger({...r,spareAlternatorCurrentA:34});
 assert.equal(selectMarketDcdcOffers(locale,compact,tight,now).length,0);
 const v24=calculateDcDcCharger({...r,batteryVoltage:24,sourceVoltage:28.4});
 assert.ok(selectMarketDcdcOffers(locale,compact,v24,now).every(p=>p.model.input===24&&p.model.output===24));
 assert.equal(selectMarketDcdcOffers(locale,compact,{...r,sourceVoltage:20},now).length,0);
 assert.equal(selectMarketDcdcOffers(locale,compact,r,marketDcdcExpiresAt(compact)).length,0);
 const bad=structuredClone(compact);bad.products.forEach(p=>p.affiliateUrl+="&awinaffid=invalid");assert.equal(selectMarketDcdcOffers(locale,bad,r,now).length,0);
});
for(const locale of ["sk","pl","hu"])test(locale+" exact Butler fallback after Padabo retirement remains fail-closed",async()=>{
 const full=JSON.parse(await readFile(`data/products-${locale}.json`,"utf8"));const compact=projectMarketDcdcOffers(locale,full),now=Date.parse(full.generatedAt);
 assert.equal(acceptMarketDcdcSnapshot(locale,compact),true);assert.equal(compact.products[0].id,"butler-victron-orion-xs-12-12-50");
 const r=calculateDcDcCharger({batteryCapacityAh:200,replenishPercent:50,targetDriveHours:2,sourceVoltage:14.2,batteryVoltage:12,spareAlternatorCurrentA:90,batteryMaxChargeCurrentA:100,efficiencyPercent:90});
 const [offer]=selectMarketDcdcOffers(locale,compact,r,now);assert.equal(offer.model.amps,50);assert.equal(offer.model.input,12);assert.equal(offer.model.output,12);assert.equal(offer.model.ratedWatts,700);assert.equal(marketDcdcTiming(r,offer).minimumHours,2.1);assert.equal(marketDcdcTiming(r,offer).meets,false);
 assert.equal(isMarketDcdcStillEligible(locale,compact,r,offer,now),true);assert.equal(isMarketDcdcStillEligible(locale,compact,r,offer,marketDcdcExpiresAt(compact)),false);
 for(const mod of [o=>o.sources.butler_technik.approvalConfirmed=false,o=>o.sources.butler_technik.affiliateId=1,o=>o.sources.butler_technik.targetMarket="cs-CZ",o=>o.sources.butler_technik.status="stale",o=>o.sources.butler_technik.verifiedProductMarkets[offer.id]=[],o=>o.products[0].marketEligible=false,o=>o.products[0].available=false,o=>o.products[0].staleSource=true,o=>o.products[0].evidence.stockVerifiedAt="2026-01-01",o=>o.products[0].evidence.priceBasis="incl_vat",o=>o.products[0].priceCurrency="EUR",o=>o.products[0].affiliateUrl+="&awinaffid=3044971",o=>o.products[0].affiliateUrl=o.products[0].affiliateUrl.replace("3044971","9999999"),o=>o.products[0].specs.chargingVoltagesV=[24],o=>o.products.push(structuredClone(o.products[0])),o=>o.market="cs-CZ"]){const b=structuredClone(compact);mod(b);assert.deepEqual(selectMarketDcdcOffers(locale,b,r,now),[]);}
 assert.equal(selectMarketDcdcOffers(locale,compact,{...r,recommendedChargerCurrentA:49.9},now).length,0);
 const stale=structuredClone(compact);stale.generatedAt=new Date(now+1000).toISOString();assert.equal(selectMarketDcdcOffers(locale,stale,r,now).length,0);
 const retired=structuredClone(full);retired.sources.butler_technik.status="stale";assert.deepEqual(projectMarketDcdcOffers(locale,retired).products,[]);
});

import {mountMarketDcdcBuyers} from '../src/market-dcdc-calculator-offers-browser.js';
test('current localized buyers present true GBP ex-VAT and Butler exact tracking, without synthetic click',async()=>{
 for(const locale of ['sk','pl','hu']){
  const payload=JSON.parse(await readFile(`data/dcdc-calculator-offers-${locale}.json`,'utf8')), now=Date.parse(payload.generatedAt), events=[];
  const doc={hidden:false,addEventListener(){},createElement(tag){return {tag,ownerDocument:doc,dataset:{},children:[],listeners:{},isConnected:true,append(x){this.children.push(x)},replaceChildren(){this.children=[]},get childElementCount(){return this.children.length},addEventListener(t,fn){this.listeners[t]=fn},closest(){return null}}}};
  const list=doc.createElement('ul'),fallback=doc.createElement('p');
  const section={hidden:true,ownerDocument:doc,dataset:{liveOffers:'0'},querySelector(s){return s==='[data-dcdc-offer-list]'?list:s==='[data-dcdc-offer-fallback]'?fallback:null},querySelectorAll(){return list.children.flatMap(x=>x.children.filter(y=>y.tag==='a'))}};
  const root={dataset:{calculatorLocale:locale},querySelector:s=>s==='[data-dcdc-buyers]'?section:null};
  const buyer=mountMarketDcdcBuyers(root,{fetchImpl:async url=>{assert.equal(url,`/data/dcdc-calculator-offers-${locale}.json`);return {ok:true,json:async()=>payload}},now:()=>now,windowRoot:{setTimeout:()=>1,clearTimeout(){},addEventListener(){},MyPowerSetupAnalytics:{track:(...a)=>events.push(a)}}});
  const result=calculateDcDcCharger({batteryCapacityAh:200,replenishPercent:50,targetDriveHours:2,sourceVoltage:14.2,batteryVoltage:12,spareAlternatorCurrentA:90,batteryMaxChargeCurrentA:100,efficiencyPercent:90});
  await buyer.update(result); assert.equal(section.dataset.liveOffers,'1');const card=list.children[0],link=card.children.find(c=>c.tag==='a');
  assert.ok(card.children.some(c=>c.textContent==='Butler Technik'));assert.ok(card.children.some(c=>c.textContent?.includes('GBP')&&/DPH|VAT|áfa/.test(c.textContent)));
  assert.equal(link.dataset.merchant,'butler_technik');const a=new URL(link.href);assert.equal(a.searchParams.get('awinmid'),'31291');assert.equal(a.searchParams.get('awinaffid'),'3044971');assert.equal(a.searchParams.get('clickref'),`mps_${locale}_dc_charger`);assert.equal(a.searchParams.get('clickref4'),'placement_dcdc_calculator');assert.equal(events.filter(x=>x[0]==='affiliate_click').length,0);
  await buyer.update({...result,recommendedChargerCurrentA:30});assert.equal(section.dataset.liveOffers,'0');assert.equal(list.children.length,0);
 }
});
