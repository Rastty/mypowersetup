import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {selectCzWinterBatteryGuideOffers,czWinterBatteryGuideLink,mountExpansionComponentGuide} from "../src/expansion-battery-guide-offers.js";
const ids=['powerqueen_eu:7752821768412','powerqueen_eu:7896665686236'];
const stamp='2026-12-31T03:25:05.208Z',now=Date.parse(stamp)+1000;
const originals=[
 {id:ids[0],name:'Power Queen 12V 100Ah LiFePO4 Battery, Built-in 100A BMS',path:'power-queen-12v-100ah-lifepo4-deep-cycle-battery',priceCzk:268.99},
 {id:ids[1],name:'Power Queen 12V 100Ah Self-Heating LiFePO4 Battery, Built-in 100A BMS',path:'power-queen-12v-100ah-self-heating-lifepo4-battery',priceCzk:269.99}
].map(({path,...r})=>{const productUrl='https://www.ipowerqueen.de/en/products/'+path;return {...r,productUrl,affiliateUrl:'https://www.awin1.com/cread.php?awinmid=97025&awinaffid=3044971&ued='+encodeURIComponent(productUrl),merchant:'powerqueen_eu',category:'battery',available:true,priceCurrency:'EUR',specs:{voltageV:12,capacityAh:100,batteryType:'lifepo4',currentA:100}}});
const snapshot={generatedAt:stamp,sources:{powerqueen_eu:{status:'ok'}},products:originals};
test('current Czech catalogue exact products and purpose-specific Awin links',()=>{
 assert.deepEqual(selectCzWinterBatteryGuideOffers(snapshot,now).map(p=>p.id),ids);
 for(const row of originals){const link=new URL(czWinterBatteryGuideLink(row));assert.equal(link.searchParams.get('awinmid'),'97025');assert.equal(link.searchParams.get('awinaffid'),'3044971');assert.equal(link.searchParams.get('ued'),row.productUrl);assert.equal(link.searchParams.get('clickref'),'mps_cz_battery');assert.equal(link.searchParams.get('clickref4'),'placement_winter_battery_guide');}
});
test('stale future foreign missing stock and duplicate destination fail closed',()=>{
 for(const bad of [{...snapshot,generatedAt:'2026-02-31T12:00:00Z'},{...snapshot,market:'sk-SK'},{...snapshot,currency:'EUR'},{...snapshot,sources:{powerqueen_eu:{status:'stale'}}}]) assert.deepEqual(selectCzWinterBatteryGuideOffers(bad,now),[]);
 assert.deepEqual(selectCzWinterBatteryGuideOffers(snapshot,now+73*3600000),[]);assert.deepEqual(selectCzWinterBatteryGuideOffers(snapshot,now-2000),[]);
 for(const row of originals){for(const mod of [{available:false},{staleSource:true},{marketEligible:false},{priceCurrency:'CZK'},{priceCzk:0},{name:'different model'},{merchant:'other'},{affiliateUrl:row.affiliateUrl+'&awinaffid=0'},{productUrl:row.productUrl+'?variant=bundle'},{specs:{...row.specs,capacityAh:200}}]) assert.deepEqual(selectCzWinterBatteryGuideOffers({...snapshot,products:[{...row,...mod}]},now),[]);assert.deepEqual(selectCzWinterBatteryGuideOffers({...snapshot,products:[row,{...row,id:'wrong'}]},now),[]);}
});
test('one exact article component, no static sponsored links, dates consistent',async()=>{
 const page=await readFile('pruvodce/lifepo4-baterie-zima-karavan/index.html','utf8');const sitemap=await readFile('sitemap.xml','utf8');
 assert.equal(page.split('data-expansion-component-guide="cz" data-component-kind="winter_battery"').length,2);
 assert.match(page,/15 A/);assert.match(page,/o 1 € vyšší/);assert.match(page,/Partnerské odkazy/);assert.match(page,/Aktualizováno 31\. 12\. 2026/);assert.match(page,/"dateModified":"2026-12-31"/);assert.match(sitemap,/lifepo4-baterie-zima-karavan\/<\/loc><lastmod>2026-12-31/);assert.doesNotMatch(page,/awin1\.com\/cread\.php/);
});
test('shared renderer uses only Czech catalogue, tracks click and removes stale card',async()=>{
 const nodes=[];const doc={documentElement:{lang:'cs'},hidden:false,addEventListener(){},createElement(tag){const n={tag,dataset:{},children:[],ownerDocument:doc,events:{},append(x){this.children.push(x);x.parent=this;},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);},addEventListener(k,fn){this.events[k]=fn;},querySelector(sel){return this.children.find(x=>sel==='[data-component-guide-list]'&&Object.hasOwn(x.dataset,'componentGuideList'));}};nodes.push(n);return n}};
 const root=doc.createElement('section');Object.assign(root.dataset,{expansionComponentGuide:'cz',componentKind:'winter_battery'});const fallback=doc.createElement('p');fallback.hidden=false;const query=root.querySelector.bind(root);root.querySelector=sel=>sel==='[data-component-guide-fallback]'?fallback:query(sel);
 let time=now,failed=false,events=[];const wnd={addEventListener(){},setTimeout(){return 1},clearTimeout(){},MyPowerSetupAnalytics:{track(name,p){events.push({name,p})}}};
 const mounted=await mountExpansionComponentGuide(root,{windowRoot:wnd,now:()=>time,fetchImpl:async(url,opts)=>{assert.equal(url,'/data/products.json');assert.equal(opts.redirect,'error');return failed?{ok:false}:{ok:true,headers:{get:()=> 'application/json'},json:async()=>snapshot}}});
 assert.equal(root.dataset.liveOffers,'2');assert.equal(fallback.hidden,true);const links=nodes.filter(x=>x.tag==='a');assert.equal(links.length,2);assert.equal(links[0].dataset.category,'battery');
 links[0].events.click({type:'click',button:0,preventDefault(){assert.fail('fresh click blocked')},stopPropagation(){}});assert.equal(events[0].name,'affiliate_click');assert.equal(events[0].p.productId,ids[0]);
 time+=73*3600000;let prevented=false;links[1].events.click({type:'click',button:0,preventDefault(){prevented=true},stopPropagation(){}});assert.equal(prevented,true);assert.equal(root.dataset.liveOffers,'0');assert.equal(events.length,1);
 time=now;await mounted.refresh();assert.equal(root.dataset.liveOffers,'2');failed=true;await mounted.refresh();assert.equal(root.dataset.liveOffers,'0');assert.equal(fallback.hidden,false);
});
