import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {selectSkSolarGuideOffers,skSolarGuideLink,mountSkSolarGuide} from "../src/sk-solar-guide-offers.js";
const feed=JSON.parse(await readFile("tests/fixtures/sk-solar-current.json","utf8")),now=Date.parse(feed.generatedAt)+1000;
test("three exact approved SK panel offers; exact Awin tracking and destination",()=>{
 const offers=selectSkSolarGuideOffers(feed,now);
 assert.equal(offers.length,3);
 for(const o of offers){
  const u=new URL(skSolarGuideLink(o));
  assert.equal(u.searchParams.get("awinmid"),"38934");assert.equal(u.searchParams.get("awinaffid"),"3044971");
  assert.equal(u.searchParams.get("ued"),o.product.productUrl);assert.equal(u.searchParams.get("clickref"),"mps_sk_solar_panel");
  assert.equal(u.searchParams.get("clickref4"),"placement_solar_guide");
 }
});
test("reject invalid, stale, unavailable, duplicate, different destination/currency/market snapshots",()=>{
 const p=feed.products[0],only=x=>({...feed,products:[x]});
 for(const mod of [{available:false},{network:"ehub"},{staleSource:true},{priceCurrency:"USD"},{priceCzk:0},{name:"Different"},{productUrl:p.productUrl+"?variant=bundle"},{affiliateUrl:p.affiliateUrl+"&awinaffid=0"},{affiliateUrl:p.affiliateUrl.replace("38934","111")},{specs:{...p.specs,powerW:400}}])
  assert.deepEqual(selectSkSolarGuideOffers(only({...p,...mod}),now),[],JSON.stringify(mod));
 for(const payload of [{...feed,products:[p,p]},{...feed,market:"de-DE"},{...feed,sources:{allpowers_eu:{status:"stale"}}},{...feed,generatedAt:"2026-02-31T12:00:00Z"}])assert.deepEqual(selectSkSolarGuideOffers(payload,now),[]);
 assert.deepEqual(selectSkSolarGuideOffers(feed,now+73*3600000),[]);
 assert.deepEqual(selectSkSolarGuideOffers(feed,now-2000),[]);
});
test("HTML one new editorial block; no evergreen prices or retired partner purchase promise",async()=>{
 const html=await readFile("sk/sprievodca/kolko-w-solarnych-panelov/index.html","utf8");
 assert.equal(html.split("data-sk-solar-guide data-live-offers").length,2);
 assert.equal(html.split("data-sk-solar-fallback").length,2);
 assert.match(html,/sk-solar-guide-offers\.js\?v=20261231-sk-solar1/);
 assert.doesNotMatch(html,/awin1\.com\/cread\.php/);
 assert.doesNotMatch(html,/ktoré môže pri zodpovedajúcom výpočte a aktuálnej dostupnosti zobraziť naša kalkulačka/);
 assert.match(html,/nie je to aktuálne|nejde o aktuálne ponuky kalkulačky/);
});
function dom(){
 const nodes=[];
 const doc={documentElement:{lang:"sk"},hidden:false,addEventListener(){},createElement(tag){
  let n={tag,dataset:{},children:[],ownerDocument:doc,events:{},append(x){this.children.push(x);x.parent=this;},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);},addEventListener(k,fn){this.events[k]=fn;},querySelector(sel){return this.children.find(x=>sel==="[data-sk-solar-list]"&&Object.hasOwn(x.dataset,"skSolarList"));}};
  nodes.push(n);return n;
 }};
 const root=doc.createElement("section"),fallback=doc.createElement("p");fallback.hidden=false;
 const query=root.querySelector.bind(root);root.querySelector=sel=>sel==="[data-sk-solar-fallback]"?fallback:query(sel);
 return {root,fallback,nodes};
}
test("render actual data, affiliate buttons, expired click prevented and failed refresh clears",async()=>{
 let time=now,fail=false,tracks=0;const view=dom();
 const windowRoot={addEventListener(){},setTimeout(){return 1},clearTimeout(){},MyPowerSetupAnalytics:{track(){tracks++;}}};
 const mounted=await mountSkSolarGuide(view.root,{windowRoot,now:()=>time,fetchImpl:async(url,opts)=>{
  assert.equal(url,"/data/products-sk.json");assert.equal(opts.cache,"no-store");assert.equal(opts.redirect,"error");
  return fail?{ok:false}:{ok:true,headers:{get:()=>"application/json"},json:async()=>feed};
 }});
 assert.equal(view.root.dataset.liveOffers,"3");assert.equal(view.fallback.hidden,true);
 const links=view.nodes.filter(n=>n.tag==="a");assert.equal(links.length,3);assert.ok(links.every(n=>n.rel.includes("sponsored")));
 assert.ok(view.nodes.some(n=>n.textContent?.includes("sada lacnejšia")));
 time+=73*3600000;let prevented=false;
 links[0].events.click({type:"click",button:0,preventDefault(){prevented=true},stopPropagation(){}});
 assert.equal(prevented,true);assert.equal(tracks,0);assert.equal(view.root.dataset.liveOffers,"0");
 time=now;await mounted.refresh();assert.equal(view.root.dataset.liveOffers,"3");
 fail=true;await mounted.refresh();assert.equal(view.root.dataset.liveOffers,"0");assert.equal(view.fallback.hidden,false);
});
