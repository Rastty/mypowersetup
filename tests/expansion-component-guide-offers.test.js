import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { selectExpansionComponentGuideOffers, expansionComponentGuideLink, mountExpansionComponentGuide } from "../src/expansion-battery-guide-offers.js";
const paths={
 ro:["ro/ghiduri/regulator-mppt-autorulota/index.html","ro/ghiduri/incarcator-230v-baterie-autorulota/index.html","src/expansion-search-content-ro.js"],
 si:["si/vodici/mppt-regulator-avtodom/index.html","si/vodici/230v-polnilnik-baterije-avtodom/index.html","src/expansion-search-content-si.js"],
 pt:["pt/guias/como-escolher-controlador-mppt/index.html","pt/guias/carregador-230v-bateria-autocaravana/index.html","src/expansion-search-content.js"]
};
const rows={controller:{id:"powerqueen_eu:7926322168028",name:"Power Queen MPPT 12/24V 30A solar charge controller with Bluetooth module",path:"power-queen-12-24v-30amp-mppt-solar-charge-controller-and-bluetooth-adapter",price:125.99,specs:{mppt:true,currentA:30,systemVoltagesV:[12,24],maxPvWattsBySystemVoltage:{12:450,24:900}},placement:"mppt_guide"},shore_charger:{id:"powerqueen_eu:7752850145500",name:"Power Queen 29.2V 20A LiFePO4 battery charger for 24V LiFePO4 battery",path:"power-queen-29-2v-20-amp-lithium-lifepo4-battery-charger",price:102.99,specs:{voltageV:24,currentA:20,batteryType:"lifepo4",chargingVoltagesV:[24],chargingBatteryTypes:["lifepo4"]},placement:"shore_guide"}};
const stamp="2026-12-31T03:30:00Z",now=Date.parse(stamp)+1000;
const markets={ro:"ro-RO",si:"sl-SI",pt:"pt-PT"};
const fixture=(locale,kind)=>{
 const r=rows[kind],url="https://www.ipowerqueen.de/en/products/"+r.path;
 return {market:markets[locale],currency:"EUR",generatedAt:stamp,sources:{powerqueen_eu:{status:"ok",awinMerchantId:97025,affiliateId:3044971,shippingEligible:true}},products:[{id:r.id,name:r.name,productUrl:url,affiliateUrl:"https://www.awin1.com/cread.php?awinmid=97025&awinaffid=3044971&ued="+encodeURIComponent(url),merchant:"powerqueen_eu",category:kind,available:true,marketEligible:true,priceCurrency:"EUR",priceCzk:r.price,specs:r.specs}]};
};
for(const [locale,files] of Object.entries(paths)){
 for(const [kind,r] of Object.entries(rows)){
  test(locale+" "+kind+" exact offer, attribution, fail-closed",()=>{
   const p=fixture(locale,kind),offer=p.products[0];
   assert.deepEqual(selectExpansionComponentGuideOffers(locale,kind,p,now),[offer]);
   const u=new URL(expansionComponentGuideLink(locale,kind,offer));
   assert.equal(u.searchParams.get("awinmid"),"97025");assert.equal(u.searchParams.get("awinaffid"),"3044971");assert.equal(u.searchParams.get("ued"),offer.productUrl);
   assert.equal(u.searchParams.get("clickref"),"mps_"+locale+"_"+kind);assert.equal(u.searchParams.get("clickref4"),"placement_"+r.placement);
   for(const mod of [{available:false},{marketEligible:undefined},{marketEligible:false},{staleSource:true},{priceCurrency:"GBP"},{priceCzk:0},{name:"Other model"},{productUrl:offer.productUrl+"?variant=bundle"},{affiliateUrl:offer.affiliateUrl+"&awinaffid=0"},{specs:{...offer.specs,currentA:40}}]){
     assert.deepEqual(selectExpansionComponentGuideOffers(locale,kind,{...p,products:[{...offer,...mod}]},now),[]);
   }
   for(const bad of [{...p,products:[offer,offer]},{...p,market:"de-DE"},{...p,sources:{powerqueen_eu:{...p.sources.powerqueen_eu,status:"stale"}}},{...p,generatedAt:"2026-02-31T12:00:00Z"},{...p,sources:{powerqueen_eu:{...p.sources.powerqueen_eu,shippingEligible:false}}}]){
    assert.deepEqual(selectExpansionComponentGuideOffers(locale,kind,bad,now),[]);
   }
   assert.deepEqual(selectExpansionComponentGuideOffers(locale,kind,p,now+73*3600000),[]);
   assert.deepEqual(selectExpansionComponentGuideOffers(locale,kind,p,now-2000),[]);
  });
  test(locale+" "+kind+" one native generated offer block",async()=>{
    const page=await readFile(files[kind==="controller"?0:1],"utf8");
    const src=await readFile(files[2],"utf8");
    const marker='data-expansion-component-guide="'+locale+'" data-component-kind="'+kind+'"';
    assert.equal(page.split(marker).length,2);assert.equal(src.split(marker).length,2);
    assert.match(page,/expansion-battery-guide-offers\.js\?v=20261231-components/);
    assert.doesNotMatch(page,/awin1\.com\/cread\.php/);
    if(kind==="shore_charger"){assert.match(page,/\/products\/power-queen-14-6v-10a-lifepo4-ladegerat-anderson/);assert.doesNotMatch(page,/\/en\/products\/power-queen-14-6v-40a-lifepo4-charger-without-handle/);}
  });
 }
}
test("shared component mount, expiry blocks click, no tracking, failed refresh clears",async()=>{
 const nodes=[];
 const doc={documentElement:{lang:"pt"},hidden:false,addEventListener(){},createElement(tag){
  let n={tag,dataset:{},children:[],ownerDocument:doc,events:{},append(x){this.children.push(x);x.parent=this;},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);},addEventListener(k,fn){this.events[k]=fn;},querySelector(sel){return this.children.find(x=>sel==="[data-component-guide-list]"&&Object.hasOwn(x.dataset,"componentGuideList"));}};
  nodes.push(n);return n;
 }};
 const root=doc.createElement("section");Object.assign(root.dataset,{expansionComponentGuide:"pt",componentKind:"shore_charger"});
 const fallback=doc.createElement("p");fallback.hidden=false;const query=root.querySelector.bind(root);root.querySelector=sel=>sel==="[data-component-guide-fallback]"?fallback:query(sel);
 let time=now,fail=false,tracks=0;const windowRoot={addEventListener(){},setTimeout(){return 1},clearTimeout(){},MyPowerSetupAnalytics:{track(){tracks++;}}};
 const mounted=await mountExpansionComponentGuide(root,{windowRoot,now:()=>time,fetchImpl:async(url,opts)=>{assert.equal(url,"/data/products-pt.json");assert.equal(opts.redirect,"error");return fail?{ok:false}:{ok:true,headers:{get:()=>"application/json"},json:async()=>fixture("pt","shore_charger")};}});
 assert.equal(root.dataset.liveOffers,"1");assert.equal(fallback.hidden,true);
 const link=nodes.find(x=>x.tag==="a");assert.match(link.rel,/sponsored/);assert.equal(link.dataset.category,"shore_charger");
 time+=73*3600000;let prevented=false;link.events.click({type:"click",button:0,preventDefault(){prevented=true},stopPropagation(){}});
 assert.equal(prevented,true);assert.equal(tracks,0);assert.equal(root.dataset.liveOffers,"0");
 time=now;await mounted.refresh();assert.equal(root.dataset.liveOffers,"1");fail=true;await mounted.refresh();assert.equal(root.dataset.liveOffers,"0");assert.equal(fallback.hidden,false);
});
