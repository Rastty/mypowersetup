import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {selectWinterBatteryGuideOffers,winterBatteryGuideLink,mountExpansionComponentGuide} from '../src/expansion-battery-guide-offers.js';
const ids=['powerqueen_eu:7752821768412','powerqueen_eu:7896665686236'];
const names=['Power Queen 12V 100Ah LiFePO4 Battery, Built-in 100A BMS','Power Queen 12V 100Ah Self-Heating LiFePO4 Battery, Built-in 100A BMS'];
const slugs=['power-queen-12v-100ah-lifepo4-deep-cycle-battery','power-queen-12v-100ah-self-heating-lifepo4-battery'];
const stamp='2026-12-31T03:25:05.208Z', now=Date.parse(stamp)+1000;
const data={hu:['hu-HU','hu','hu/utmutatok/agm-vagy-lifepo4-lakoautohoz'],ro:['ro-RO','ro','ro/ghiduri/lifepo4-sau-agm-autorulota'],si:['sl-SI','sl','si/vodici/lifepo4-ali-agm-avtodom'],pt:['pt-PT','pt','pt/guias/lifepo4-vs-agm-autocaravana']};
const snapshot=locale=>({market:data[locale][0],currency:'EUR',generatedAt:stamp,sources:{powerqueen_eu:locale==='hu'?{status:'ok'}:{status:'ok',awinMerchantId:97025,affiliateId:3044971,shippingEligible:true}},products:ids.map((id,i)=>{const productUrl='https://www.ipowerqueen.de/en/products/'+slugs[i];return {id,name:names[i],productUrl,affiliateUrl:'https://www.awin1.com/cread.php?awinmid=97025&awinaffid=3044971&ued='+encodeURIComponent(productUrl),priceCzk:268.99+i,priceCurrency:'EUR',merchant:'powerqueen_eu',category:'battery',available:true,...(locale==='hu'?{}:{marketEligible:true}),specs:{voltageV:12,capacityAh:100,batteryType:'lifepo4',currentA:100}}})});
test('four localized cold-weather decisions use exact feed and unique market tracking',()=>{
 for(const locale of Object.keys(data)){
  const s=snapshot(locale),rows=selectWinterBatteryGuideOffers(locale,s,now);
  assert.deepEqual(rows.map(x=>x.id),ids);
  for(const p of rows){const a=new URL(winterBatteryGuideLink(locale,p));assert.equal(a.searchParams.get('awinmid'),'97025');assert.equal(a.searchParams.get('awinaffid'),'3044971');assert.equal(a.searchParams.get('ued'),p.productUrl);assert.equal(a.searchParams.get('clickref'),'mps_'+locale+'_battery');assert.equal(a.searchParams.get('clickref4'),'placement_winter_battery_guide');}
  for(const other of Object.keys(data))if(other!==locale)assert.deepEqual(selectWinterBatteryGuideOffers(locale,snapshot(other),now),[]);
  assert.deepEqual(selectWinterBatteryGuideOffers(locale,s,now+73*3600000),[]);
  for(const change of [{available:false},{marketEligible:false},{priceCurrency:'USD'},{staleSource:true},{name:'different model'},{affiliateUrl:s.products[0].affiliateUrl+'&awinaffid=1'}])assert.deepEqual(selectWinterBatteryGuideOffers(locale,{...s,products:[{...s.products[0],...change}]},now),[]);
 }
});
test('RO/SI/PT require explicit shipping and per-product market proof, HU legacy exact URL still enforced',()=>{
 for(const locale of ['ro','si','pt']){
  const s=snapshot(locale);
  for(const source of [{status:'ok'},{status:'ok',awinMerchantId:97025,affiliateId:3044971,shippingEligible:false},{status:'ok',awinMerchantId:1,affiliateId:3044971,shippingEligible:true}])assert.deepEqual(selectWinterBatteryGuideOffers(locale,{...s,sources:{powerqueen_eu:source}},now),[]);
  const p={...s.products[0]};delete p.marketEligible;assert.deepEqual(selectWinterBatteryGuideOffers(locale,{...s,products:[p]},now),[]);
 }
});
test('four existing canonical guides contain useful calculations and disclosures and no hardcoded affiliate href',async()=>{
 for(const [locale,[market,lang,path]] of Object.entries(data)){
  const s=await readFile(path+'/index.html','utf8');
  assert.equal(s.split('data-expansion-component-guide="'+locale+'" data-component-kind="winter_battery"').length,2);
  assert.match(s,/1 024 Wh/);assert.match(s,/1 200 Wh/);assert.match(s,/15 A/);assert.match(s,/"dateModified":"2026-12-31"/);assert.match(s,/guide-comparison\.css/);assert.match(s,/expansion-battery-guide-offers\.js\?v=20261231-cold-eu/);assert.doesNotMatch(s,/awin1\.com\/cread\.php/);
  const sitemap=await readFile('sitemap.xml','utf8');assert.ok(sitemap.includes('<loc>https://mypowersetup.com/'+path+'/</loc><lastmod>2026-12-31</lastmod>'));
 }
});
test('four localized native renderers get locale catalog and reject expired click',async()=>{
 for(const [locale,[market,lang]] of Object.entries(data)){
  const nodes=[];const doc={documentElement:{lang},hidden:false,addEventListener(){},createElement(tag){const n={tag,dataset:{},children:[],ownerDocument:doc,events:{},append(x){this.children.push(x);x.parent=this;},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);},addEventListener(k,fn){this.events[k]=fn;},querySelector(sel){return this.children.find(x=>sel==='[data-component-guide-list]'&&Object.hasOwn(x.dataset,'componentGuideList'));}};nodes.push(n);return n}};
  const root=doc.createElement('section');Object.assign(root.dataset,{expansionComponentGuide:locale,componentKind:'winter_battery'});const fallback=doc.createElement('p');fallback.hidden=false;const query=root.querySelector.bind(root);root.querySelector=sel=>sel==='[data-component-guide-fallback]'?fallback:query(sel);
  let time=now;const wnd={addEventListener(){},setTimeout(){return 1},clearTimeout(){}};const mounted=await mountExpansionComponentGuide(root,{windowRoot:wnd,now:()=>time,fetchImpl:async(url)=>{assert.equal(url,'/data/products-'+locale+'.json');return {ok:true,headers:{get:()=> 'application/json'},json:async()=>snapshot(locale)}}});
  assert.ok(mounted);assert.equal(root.dataset.liveOffers,'2');assert.equal(fallback.hidden,true);const links=nodes.filter(x=>x.tag==='a');assert.equal(links.length,2);assert.ok(links.every(x=>x.href.includes('clickref=mps_'+locale+'_battery')));time+=73*3600000;let prevented=false;links[0].events.click({type:'click',button:0,preventDefault(){prevented=true},stopPropagation(){}});assert.equal(prevented,true);assert.equal(root.dataset.liveOffers,'0');assert.equal(fallback.hidden,false);
 }
});
