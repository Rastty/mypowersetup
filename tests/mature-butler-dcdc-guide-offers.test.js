import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderHungarianGuide} from '../src/guides-hu.js';
import {selectExpansionComponentGuideOffers,expansionComponentGuideLink,mountExpansionComponentGuide} from '../src/expansion-battery-guide-offers.js';
const locales={
 pl:['pl-PL','pl/poradnik/jak-dobrac-ladowarke-dc-dc/index.html','mixed','bez VAT'],
 sk:['sk-SK','sk/sprievodca/ako-vybrat-dc-dc-nabijacku/index.html','EUR','bez DPH'],
 hu:['hu-HU','hu/utmutatok/dc-dc-tolto-kivalasztasa/index.html','EUR','áfa']
};
const now=Date.parse('2027-01-01T04:00:00Z'),id='butler-victron-orion-xs-12-12-50',dest='https://www.butlertechnik.com/item/Victron/Smart-Buckboost-50A-700W-non-iso-DC-DC-charger/BPV';
const fixture=l=>({market:locales[l][0],currency:locales[l][2],generatedAt:'2027-01-01T03:30:00Z',sources:{butler_technik:{status:'ok',approvalConfirmed:true,verifiedProductMarkets:{[id]:[l]}}},products:[{id,name:'Victron Orion XS Smart Buckboost 50A 12V',merchant:'butler_technik',network:'awin',category:'dc_charger',productUrl:dest,affiliateUrl:'https://www.awin1.com/cread.php?awinmid=31291&awinaffid=3044971&ued='+encodeURIComponent(dest),available:true,marketEligible:true,priceCzk:232.46,priceCurrency:'GBP',verifiedAt:'2026-12-26',evidence:{stockVerifiedAt:'2026-12-26',trackingVerifiedAt:'2026-12-26',priceBasis:'ex_vat',stockEvidenceUrl:dest},specs:{currentA:50,powerW:700,smartAlternatorCompatible:true,inputVoltagesV:[12],chargingVoltagesV:[12],batteryTypes:['lifepo4','lead_acid']}}]});
for(const [l,[market,path,currency,word]] of Object.entries(locales)){
 test(l+' exact approved live product and language isolation; nothing in unrelated components',()=>{
  const p=fixture(l),row=p.products[0],select=x=>selectExpansionComponentGuideOffers(l,'dc_charger',x,now);
  assert.deepEqual(select(p),[row]);const u=new URL(expansionComponentGuideLink(l,'dc_charger',row));
  assert.equal(u.searchParams.get('awinmid'),'31291');assert.equal(u.searchParams.get('awinaffid'),'3044971');assert.equal(u.searchParams.get('ued'),dest);assert.equal(u.searchParams.get('clickref'),`mps_${l}_dc_charger`);assert.equal(u.searchParams.get('clickref4'),'placement_dcdc_guide');
  for(const mod of [{available:false},{marketEligible:false},{staleSource:true},{priceCurrency:'EUR'},{priceCzk:0},{name:'wrong'},{productUrl:dest+'?x=1'},{affiliateUrl:row.affiliateUrl+'&clickref=other'},{specs:{...row.specs,chargingVoltagesV:[12,24]}},{evidence:{...row.evidence,priceBasis:'inc_vat'}},{evidence:{...row.evidence,stockVerifiedAt:'2026-12-01'}}])assert.deepEqual(select({...p,products:[{...row,...mod}]}),[]);
  assert.deepEqual(select({...p,products:[row,row]}),[]);assert.deepEqual(select({...p,market:'de-DE'}),[]);assert.deepEqual(select({...p,currency:'USD'}),[]);assert.deepEqual(select({...p,sources:{butler_technik:{...p.sources.butler_technik,verifiedProductMarkets:{[id]:['ro']}}}}),[]);assert.deepEqual(select({...p,generatedAt:'2026-12-25T00:00:00Z'}),[]);
  assert.deepEqual(selectExpansionComponentGuideOffers(l,'controller',p,now),[]);
  const html=readFileSync(path,'utf8');assert.equal(html.split(`data-expansion-component-guide="${l}" data-component-kind="dc_charger"`).length,2);assert.match(html,/dateModified":"2027-01-01/);assert.match(html,/guide-comparison\.css/);assert.doesNotMatch(html,/awin1\.com\/cread\.php/);
  const section=html.match(/<section class="example" data-expansion-component-guide=.*?<\/section>/s)[0];assert.match(section,new RegExp(word));assert.match(section,/ORI121217040/);assert.match(section,/45 Ah/);
  if(l==='hu')assert.ok(renderHungarianGuide('dcDc').includes(section));
 });
 test(l+' mounts GBP with local disclosure, clears on expiry and never tracks stale click',async()=>{
  const nodes=[],doc={documentElement:{lang:l},hidden:false,addEventListener(){},createElement(tag){const n={tag,dataset:{},children:[],ownerDocument:doc,events:{},append(x){this.children.push(x);x.parent=this;},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);},addEventListener(k,f){this.events[k]=f;},querySelector(sel){return this.children.find(x=>sel==='[data-component-guide-list]'&&Object.hasOwn(x.dataset,'componentGuideList'));}};nodes.push(n);return n;}};
  const root=doc.createElement('section');Object.assign(root.dataset,{expansionComponentGuide:l,componentKind:'dc_charger'});const fallback=doc.createElement('p');const query=root.querySelector.bind(root);root.querySelector=s=>s==='[data-component-guide-fallback]'?fallback:query(s);
  let time=now;const windowRoot={addEventListener(){},setTimeout(){return 1},clearTimeout(){},MyPowerSetupAnalytics:{track(){throw Error('unexpected affiliate event')}}};
  await mountExpansionComponentGuide(root,{windowRoot,now:()=>time,fetchImpl:async(url)=>{assert.equal(url,`/data/products-${l}.json`);return {ok:true,headers:{get:()=> 'application/json'},json:async()=>fixture(l)};}});
  assert.equal(root.dataset.liveOffers,'1');assert.equal(fallback.hidden,true);assert.match(nodes.find(x=>x.className==='guide-offer-price').textContent,/GBP|£/);assert.match(nodes.find(x=>x.className==='guide-offer-price').textContent,new RegExp(word));const link=nodes.find(x=>x.tag==='a');assert.match(link.rel,/sponsored/);time+=73*3600000;let prevented=false;link.events.click({type:'click',button:0,preventDefault(){prevented=true},stopPropagation(){}});assert.equal(prevented,true);assert.equal(root.dataset.liveOffers,'0');
 });
}
