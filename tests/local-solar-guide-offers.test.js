import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { selectMarketSolarGuideOffers,marketSolarGuideLink } from "../src/sk-solar-guide-offers.js";
import { enhanceExpansionSearchContent } from "../src/expansion-search-content.js";
const feed=JSON.parse(await readFile("tests/fixtures/local-solar-current.json","utf8"));
const config={pl:{merchant:"121776",currency:"PLN",path:"/pl/poradnik/ile-wat-paneli-solarnych-do-kampera/",watts:[100,100]},pt:{merchant:"125820",currency:"EUR",path:"/pt/guias/quantos-watts-paineis-solares-autocaravana/",watts:[100,200]}};
for(const [locale,c] of Object.entries(config)){
 const data=feed[locale],now=Date.parse(data.generatedAt)+1000;
 test(locale+" two exact local offers and separate Awin advertiser/currency",()=>{
  const offers=selectMarketSolarGuideOffers(locale,data,now);assert.equal(offers.length,2);
  assert.deepEqual(offers.map(o=>o.product.specs.powerW),c.watts);
  for(const o of offers){const u=new URL(marketSolarGuideLink(locale,o));assert.equal(o.product.priceCurrency,c.currency);assert.equal(u.searchParams.get("awinmid"),c.merchant);assert.equal(u.searchParams.get("awinaffid"),"3044971");assert.equal(u.searchParams.get("ued"),o.product.productUrl);assert.equal(u.searchParams.get("clickref"),"mps_"+locale+"_solar_panel");assert.equal(u.searchParams.get("clickref4"),"placement_solar_guide");}
 });
 test(locale+" wrong merchant, local currency, expired source and ambiguous product never show",()=>{
  const p=data.products[0],only=x=>({...data,products:[x]});
  for(const mod of [{available:false},{staleSource:true},{marketEligible:false},{priceCurrency:"USD"},{priceCzk:0},{name:"Other"},{affiliateUrl:p.affiliateUrl+"&awinaffid=0"},{affiliateUrl:p.affiliateUrl.replace(c.merchant,"38934")},{productUrl:p.productUrl+"?variant=bundle"},{specs:{...p.specs,powerW:600}}])assert.deepEqual(selectMarketSolarGuideOffers(locale,only({...p,...mod}),now),[],JSON.stringify(mod));
  for(const m of Object.keys(config).filter(m=>m!==locale))assert.deepEqual(selectMarketSolarGuideOffers(m,data,now),[]);
  assert.deepEqual(selectMarketSolarGuideOffers(locale,{...data,products:[p,p]},now),[]);
  assert.deepEqual(selectMarketSolarGuideOffers(locale,{...data,sources:{["allpowers_"+locale]:{status:"stale"}}},now),[]);
  assert.deepEqual(selectMarketSolarGuideOffers(locale,data,now+73*3600000),[]);
 });
 test(locale+" one public commercial comparison with no hardcoded affiliate links",async()=>{
  const html=await readFile(c.path.slice(1)+"index.html","utf8"),marker='data-solar-guide-market="'+locale+'"';
  assert.equal(html.split(marker).length,2);assert.equal(html.split("data-sk-solar-fallback").length,2);assert.match(html,/sk-solar-guide-offers\.js\?v=20261231-local3/);assert.doesNotMatch(html,/awin1\.com\/cread\.php/);
  if(locale==="pt"){const section=enhanceExpansionSearchContent('<html><head></head><body><aside class="cta"></aside></body></html>',"pt",c.path).match(/<section class="example" data-solar-guide-market="pt"[\s\S]*?<\/section>/)?.[0];assert.ok(section&&html.includes(section));}
 });
}
