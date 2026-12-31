import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {selectWinterBatteryGuideOffers,winterBatteryGuideLink,mountExpansionComponentGuide} from '../src/expansion-battery-guide-offers.js';
const ids=['powerqueen_eu:7752821768412','powerqueen_eu:7896665686236'];
const name=['Power Queen 12V 100Ah LiFePO4 Battery, Built-in 100A BMS','Power Queen 12V 100Ah Self-Heating LiFePO4 Battery, Built-in 100A BMS'];
const slug=['power-queen-12v-100ah-lifepo4-deep-cycle-battery','power-queen-12v-100ah-self-heating-lifepo4-battery'];
const stamp='2026-12-31T03:25:05.208Z', now=Date.parse(stamp)+1000;
const products=ids.map((id,i)=>{const productUrl='https://www.ipowerqueen.de/en/products/'+slug[i];return {id,name:name[i],productUrl,affiliateUrl:'https://www.awin1.com/cread.php?awinmid=97025&awinaffid=3044971&ued='+encodeURIComponent(productUrl),priceCzk:268.99+i,priceCurrency:'EUR',merchant:'powerqueen_eu',category:'battery',available:true,specs:{voltageV:12,capacityAh:100,batteryType:'lifepo4',currentA:100}}});
const catalog={sk:{market:'sk-SK',currency:'EUR'},pl:{market:'pl-PL',currency:'mixed'}};
const snapshot=locale=>({...catalog[locale],generatedAt:stamp,sources:{powerqueen_eu:{status:'ok'}},products});
test('winter products remain exact and receive distinct SK/PL placement attribution',()=>{
 for(const locale of ['sk','pl']){
  const rows=selectWinterBatteryGuideOffers(locale,snapshot(locale),now);assert.deepEqual(rows.map(x=>x.id),ids);
  for(const p of rows){const a=new URL(winterBatteryGuideLink(locale,p));assert.equal(a.searchParams.get('awinmid'),'97025');assert.equal(a.searchParams.get('awinaffid'),'3044971');assert.equal(a.searchParams.get('ued'),p.productUrl);assert.equal(a.searchParams.get('clickref'),`mps_${locale}_battery`);assert.equal(a.searchParams.get('clickref4'),'placement_winter_battery_guide');}
 }
 assert.deepEqual(selectWinterBatteryGuideOffers('cz',snapshot('sk'),now),[]);assert.deepEqual(selectWinterBatteryGuideOffers('sk',snapshot('pl'),now),[]);assert.deepEqual(selectWinterBatteryGuideOffers('pl',snapshot('sk'),now),[]);
 assert.deepEqual(selectWinterBatteryGuideOffers('hu',snapshot('sk'),now),[]);
});
test('both localized routes reject stale, unrelated, mispriced and unavailable offers',()=>{
 for(const locale of ['sk','pl']){
  const s=snapshot(locale);assert.deepEqual(selectWinterBatteryGuideOffers(locale,{...s,sources:{powerqueen_eu:{status:'stale'}}},now),[]);assert.deepEqual(selectWinterBatteryGuideOffers(locale,s,now+73*3600000),[]);
  assert.deepEqual(selectWinterBatteryGuideOffers(locale,{...s,currency:'USD'},now),[]);
  for(const change of [{available:false},{marketEligible:false},{priceCurrency:'PLN'},{staleSource:true},{name:'different model'},{affiliateUrl:products[0].affiliateUrl+'&awinaffid=1'}])assert.deepEqual(selectWinterBatteryGuideOffers(locale,{...s,products:[{...products[0],...change}]},now),[]);
 }
});
test('localized existing pages warn single 100Ah is insufficient for scenario and use native component',async()=>{
 for(const [locale,p,words] of [['sk','sk/sprievodca/zimny-karavan-spotreba/index.html',/Jedna 100 Ah batéria preto nie je odporúčaním/],['pl','pl/poradnik/zasilanie-kampera-zima/index.html',/Jeden akumulator 100 Ah nie jest zatem rekomendacją/]]){
  const s=await readFile(p,'utf8');assert.equal(s.split(`data-expansion-component-guide="${locale}" data-component-kind="winter_battery"`).length,2);assert.match(s,words);assert.match(s,/1 024 Wh/);assert.match(s,/15 A/);assert.match(s,/"dateModified":"2026-12-31"/);assert.doesNotMatch(s,/awin1\.com\/cread\.php/);
 }
});
test('localized native renderer selects correct catalog and hides expired cards',async()=>{
 for(const locale of ['sk','pl']){
  const nodes=[];const doc={documentElement:{lang:locale},hidden:false,addEventListener(){},createElement(tag){const n={tag,dataset:{},children:[],ownerDocument:doc,events:{},append(x){this.children.push(x);x.parent=this;},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);},addEventListener(k,fn){this.events[k]=fn;},querySelector(sel){return this.children.find(x=>sel==='[data-component-guide-list]'&&Object.hasOwn(x.dataset,'componentGuideList'));}};nodes.push(n);return n}};
  const root=doc.createElement('section');Object.assign(root.dataset,{expansionComponentGuide:locale,componentKind:'winter_battery'});const fallback=doc.createElement('p');fallback.hidden=false;const query=root.querySelector.bind(root);root.querySelector=sel=>sel==='[data-component-guide-fallback]'?fallback:query(sel);
  let time=now;const wnd={addEventListener(){},setTimeout(){return 1},clearTimeout(){}};const mounted=await mountExpansionComponentGuide(root,{windowRoot:wnd,now:()=>time,fetchImpl:async(url)=>{assert.equal(url,`/data/products-${locale}.json`);return {ok:true,headers:{get:()=> 'application/json'},json:async()=>snapshot(locale)}}});
  assert.ok(mounted);assert.equal(root.dataset.liveOffers,'2');assert.equal(fallback.hidden,true);const links=nodes.filter(x=>x.tag==='a');assert.equal(links.length,2);assert.ok(links.every(x=>x.href.includes(`clickref=mps_${locale}_battery`)));time+=73*3600000;let prevented=false;links[0].events.click({type:'click',button:0,preventDefault(){prevented=true},stopPropagation(){}});assert.equal(prevented,true);assert.equal(root.dataset.liveOffers,'0');assert.equal(fallback.hidden,false);
 }
});
