// Historical electrical/offer-contract fixture from 2026-12-28; not active stock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readHistoricalCatalog as readFile } from "./fixtures/merchant-retirement-history.mjs";
import {calculateLanding} from '../src/calculator-landing.js';
import {calculateDcDcCharger} from '../src/dc-dc-charger.js';
import {projectMarketMpptOffers,selectMarketMpptOffers,isMarketMpptStillEligible,marketMpptExpiresAt} from '../src/market-mppt-calculator-offers.js';
import {projectMarketDcdcOffers,selectMarketDcdcOffers,isMarketDcdcStillEligible,marketDcdcTiming,marketDcdcExpiresAt} from '../src/market-dcdc-calculator-offers.js';
import {addReviewedDcdcValueProfile} from '../src/reviewed-dcdc-value-profiles.js';
const json=async path=>JSON.parse(await readFile(path,'utf8'));
const full=await json('data/products-hu.json');
const now=Date.parse(full.generatedAt);
const mppt=await json('data/mppt-calculator-offers-hu.json');
const dcdc=await json('data/dcdc-calculator-offers-hu.json');
const mpptResult=calculateLanding('mppt-sizing',{panelWatts:400,systemVoltage:12,batteryType:'lifepo4'},'hu').result;
const dcInput={batteryCapacityAh:200,replenishPercent:50,targetDriveHours:2,sourceVoltage:14.2,batteryVoltage:12,spareAlternatorCurrentA:90,batteryMaxChargeCurrentA:100,efficiencyPercent:90};
const dcResult=calculateDcDcCharger(dcInput);
test('HU projections are exact fresh-source views, one exact product each',()=>{
 assert.deepEqual(mppt,projectMarketMpptOffers('hu',full));assert.deepEqual(dcdc,projectMarketDcdcOffers('hu',full));
 assert.equal(mppt.products[0].id,'padabo_hu:101985');assert.equal(dcdc.products[0].id,'padabo_hu:106299');
 assert.equal(mppt.products.length,1);assert.equal(dcdc.products.length,1);
 for(const p of [mppt.products[0],dcdc.products[0]]){assert.equal(p.priceCurrency,'HUF');assert.ok(p.priceCzk>0);const a=new URL(p.affiliateUrl);assert.equal(a.searchParams.get('a_aid'),'f34c86c8');assert.equal(a.searchParams.get('a_bid'),'0f2a2252');assert.equal(a.searchParams.get('desturl'),p.productUrl)}
});
test('HU MPPT 400 Wp at 12 V chooses 50 A with correct OEM limits',()=>{
 assert.equal(mpptResult.controllerAmps,40);let [offer]=selectMarketMpptOffers('hu',mppt,mpptResult,now);assert.equal(offer.id,'padabo_hu:101985');assert.deepEqual(offer.specs.maxPvWattsBySystemVoltage,{12:700,24:1400});assert.equal(offer.specs.maxPvVocV,100);assert.equal(offer.specs.maxPvIscA,60);
 assert.equal(selectMarketMpptOffers('hu',mppt,{...mpptResult,panelWatts:710},now).length,0);
 assert.equal(selectMarketMpptOffers('hu',mppt,{...mpptResult,controllerAmps:60},now).length,0);
 assert.equal(selectMarketMpptOffers('hu',mppt,{...mpptResult,systemVoltage:48},now).length,0);
 assert.equal(isMarketMpptStillEligible('hu',mppt,mpptResult,offer,marketMpptExpiresAt(mppt)),false);
});
test('HU DC-DC rated 60 A only when direction, BMS, nominal and conservative boost limits pass',()=>{
 assert.equal(dcResult.recommendedChargerCurrentA,50);assert.equal(selectMarketDcdcOffers('hu',dcdc,dcResult,now).length,0);
 const target=calculateDcDcCharger({...dcInput,targetDriveHours:1.75});
 assert.equal(target.recommendedChargerCurrentA,60);
 const [offer]=selectMarketDcdcOffers('hu',dcdc,target,now);
 assert.equal(offer.id,'padabo_hu:106299');assert.equal(offer.model.amps,60);assert.equal(offer.model.ratedWatts,750);assert.equal(offer.model.requiresDplus,true);
 assert.equal(marketDcdcTiming(target,offer).minimumHours,2);assert.equal(marketDcdcTiming(target,offer).meets,false);
 for(const override of [{batteryVoltage:24,sourceVoltage:28.4},{sourceVoltage:20},{batteryMaxChargeCurrentA:50},{spareAlternatorCurrentA:65}])assert.equal(selectMarketDcdcOffers('hu',dcdc,calculateDcDcCharger({...dcInput,targetDriveHours:1.75,...override}),now).length,0);
 assert.equal(isMarketDcdcStillEligible('hu',dcdc,target,offer,marketDcdcExpiresAt(dcdc)),false);
});
for(const [kind,snapshot,pick,result] of [
 ['MPPT',mppt,selectMarketMpptOffers,mpptResult],
 ['DC-DC',dcdc,selectMarketDcdcOffers,calculateDcDcCharger({...dcInput,targetDriveHours:1.75})]
])test(kind+' rejects stale, duplicate, unavailable, wrong market and malformed affiliate identity',()=>{
 for(const change of [
  o=>o.sources.padabo_hu.status='stale',
  o=>o.products[0].available=false,
  o=>o.products[0].marketEligible=false,
  o=>o.products[0].staleSource=true,
  o=>o.products.push(structuredClone(o.products[0])),
  o=>o.products[0].priceCurrency='EUR',
  o=>o.products[0].priceCzk=0,
  o=>o.products[0].affiliateUrl+='&a_bid=0f2a2252',
  o=>o.products[0].affiliateUrl=o.products[0].affiliateUrl.replace('0f2a2252','7aed5c13'),
  o=>o.products[0].productUrl='https://example.com/',
  o=>o.products[0].name='different SKU',
  o=>o.products[0].specs.currentA=30,
  o=>o.market='pl-PL'
 ]){const b=structuredClone(snapshot);change(b);assert.deepEqual(pick('hu',b,result,now),[])}
 assert.deepEqual(pick('hu',snapshot,result,now+72*3600000),[]);
 assert.deepEqual(pick('hu',snapshot,result,now-1),[]);
});
test('Renogy requires exact 750 W and exact input/output proof',()=>{
 const snapshot=structuredClone(dcdc),r=calculateDcDcCharger({...dcInput,targetDriveHours:1.75});
 snapshot.products[0].specs.powerW=800;assert.deepEqual(selectMarketDcdcOffers('hu',snapshot,r,now),[]);
 snapshot.products[0].specs.powerW=750;snapshot.products[0].specs.chargingInputVoltagesV=[24];assert.deepEqual(selectMarketDcdcOffers('hu',snapshot,r,now),[]);
 const raw=full.products.find(p=>p.id==='padabo_hu:106299');
 assert.equal(addReviewedDcdcValueProfile(raw,raw.specs).chargingManufacturerModel,'Renogy RNG-DCC1212-60');
});
test('both HU public pages mount the existing protected buyer components, without hardcoded merchant URLs',async()=>{
 for(const [path,key] of [['mppt-szabalyozo','mppt'],['dc-dc-tolto','dcdc']]){
 const s=await readFile('hu/kalkulatorok/'+path+'/index.html','utf8');
 assert.match(s,new RegExp('data-'+key+'-buyers data-live-offers="0" hidden'));
 assert.match(s,new RegExp('data-'+key+'-offer-list hidden'));assert.match(s,/Partnerlink/);assert.doesNotMatch(s,/ehub\.cz\/system\/scripts\/click/);
 }
});
import {mountMpptCalculatorBuyers} from '../src/mppt-calculator-offers-browser.js';
import {mountMarketDcdcBuyers} from '../src/market-dcdc-calculator-offers-browser.js';
function harness(key, snapshot) {
 const events=[];let clock=now, observer;
 const doc={hidden:false,addEventListener(){},createElement(tag){return {tag,ownerDocument:doc,dataset:{},children:[],listeners:{},isConnected:true,append(x){this.children.push(x)},replaceChildren(){this.children=[]},get childElementCount(){return this.children.length},addEventListener(t,fn){this.listeners[t]=fn},closest(){return null}}}};
 class Observer{constructor(fn){this.fn=fn;observer=this}observe(){}unobserve(){}}
 const list=doc.createElement('ul'),fallback=doc.createElement('p');
 const section={hidden:true,ownerDocument:doc,dataset:{liveOffers:'0'},querySelector(s){return s===('[data-'+key+'-offer-list]')?list:s===('[data-'+key+'-offer-fallback]')?fallback:null},querySelectorAll(){return list.children.flatMap(x=>x.children.filter(y=>y.tag==='a'))}};
 const root={dataset:{calculatorLocale:'hu',calculatorIntent:key==='mppt'?'mppt-sizing':'dcdc-sizing'},querySelector(s){return s===('[data-'+key+'-buyers]')?section:null}};
 let calls=0;
 const mount=key==='mppt'?mountMpptCalculatorBuyers:mountMarketDcdcBuyers;
 const buyer=mount(root,{fetchImpl:async url=>{calls++;assert.equal(url,'/data/'+key+'-calculator-offers-hu.json');return {ok:true,json:async()=>snapshot}},now:()=>clock,windowRoot:{IntersectionObserver:Observer,setTimeout:()=>1,clearTimeout(){},addEventListener(){},MyPowerSetupAnalytics:{track(name,params){events.push({name,params});return true}}}});
 return {buyer,section,list,events,fallback,get calls(){return calls},get observer(){return observer},advance(){clock=now+72*3600000}};
}
for(const [key,snapshot,result] of [
 ['mppt',mppt,mpptResult],
 ['dcdc',dcdc,calculateDcDcCharger({...dcInput,batteryCapacityAh:240,targetDriveHours:2})]
])test('HU '+key+' buyer mounts, shows HUF card, preserves placement and fails closed on expired click',async()=>{
 const h=harness(key,snapshot);assert.ok(h.buyer);assert.equal(h.section.hidden,true);
 await h.buyer.update(result);assert.equal(h.calls,1);assert.equal(h.section.dataset.liveOffers,'1');
 const card=h.list.children[0],link=card.children.find(x=>x.tag==='a');assert.ok(link);assert.equal(link.rel,'sponsored noopener noreferrer');
 assert.equal(link.dataset.merchant,'padabo_hu');assert.equal(link.dataset.productId,snapshot.products[0].id);
 const url=new URL(link.href);assert.equal(url.searchParams.get('a_bid'),'0f2a2252');
 assert.equal(url.searchParams.get('data2'),key==='mppt'?'placement_mppt_calculator':'placement_dcdc_calculator');
 assert.ok(card.children.some(x=>x.className?.includes('product-price')&&x.textContent.includes('Ft')));
 assert.equal(h.events.length,0); // no events simply from rendering
 h.observer.fn([{target:link,isIntersecting:true,intersectionRatio:.75}]);
 assert.equal(h.events.filter(e=>e.name==='product_choice_impression').length,1); // synthetic in-memory tracker only
 h.advance();let prevented=false;
 link.listeners.click({type:'click',button:0,defaultPrevented:false,preventDefault(){prevented=true},stopPropagation(){}});
 assert.equal(prevented,true);assert.equal(h.section.dataset.liveOffers,'0');
 assert.equal(h.events.filter(e=>e.name==='affiliate_click').length,0);
 h.buyer.invalidate();assert.equal(h.section.hidden,true);
});
test('existing HU landing bootstraps both exact buyer mounts',async()=>{
 const mp=await readFile('src/calculator-landing-browser.js','utf8'),dc=await readFile('src/dcdc-localized-landing-browser.js','utf8');
 assert.match(mp,/intent === "mppt-sizing" && \["cs","sk","pl","hu"\]\.includes\(locale\)\s*\? mountMpptCalculatorBuyers\(root\)/);
 assert.match(dc,/const buyers = mountMarketDcdcBuyers\(root\)/);
});
