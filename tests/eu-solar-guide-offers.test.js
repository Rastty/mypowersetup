import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { selectMarketSolarGuideOffers, marketSolarGuideLink } from "../src/sk-solar-guide-offers.js";
import { romanianGrowthContent } from "../src/expansion-search-content-ro.js";
import { sloveniaGrowthContent } from "../src/expansion-search-content-si.js";
const feed=JSON.parse(await readFile("tests/fixtures/eu-solar-current.json","utf8"));
const paths={hu:"/hu/utmutatok/hany-watt-napelem-lakoautohoz/",ro:"/ro/ghiduri/cate-panouri-solare-autorulota/",si:"/si/vodici/koliko-soncnih-panelov-avtodom/"};
for(const [locale,path] of Object.entries(paths)){
 const data=feed[locale],now=Date.parse(data.generatedAt)+1000;
 test(locale+" three exact offers, EUR, country-specific Awin attribution",()=>{
  const offers=selectMarketSolarGuideOffers(locale,data,now);
  assert.equal(offers.length,3);assert.equal(new Set(offers.map(o=>o.id)).size,3);
  assert.ok(offers.every(o=>o.product.priceCurrency==="EUR"));
  for(const o of offers){const u=new URL(marketSolarGuideLink(locale,o));assert.equal(u.searchParams.get("awinmid"),"38934");assert.equal(u.searchParams.get("awinaffid"),"3044971");assert.equal(u.searchParams.get("ued"),o.product.productUrl);assert.equal(u.searchParams.get("clickref"),"mps_"+locale+"_solar_panel");assert.equal(u.searchParams.get("clickref4"),"placement_solar_guide");}
 });
 test(locale+" fail closed for stale, unavailable, duplicate, wrong market and merchant",()=>{
  const p=data.products[0],only=x=>({...data,products:[x]});
  for(const mod of [{available:false},{marketEligible:false},{staleSource:true},{name:"Other"},{priceCurrency:"USD"},{priceCzk:0},{affiliateUrl:p.affiliateUrl+"&awinaffid=0"},{affiliateUrl:p.affiliateUrl.replace("38934","125820")},{productUrl:p.productUrl+"?variant=bundle"}])assert.deepEqual(selectMarketSolarGuideOffers(locale,only({...p,...mod}),now),[],JSON.stringify(mod));
  for(const other of [{...data,market:"sk-SK"},{...data,products:[p,p]},{...data,sources:{allpowers_eu:{status:"stale"}}},{...data,generatedAt:"2026-02-31T12:00:00Z"}])assert.deepEqual(selectMarketSolarGuideOffers(locale,other,now),[]);
  assert.deepEqual(selectMarketSolarGuideOffers(locale,data,now+73*3600000),[]);
  assert.deepEqual(selectMarketSolarGuideOffers("pt",data,now),[]);
  if(locale!=="hu"){
   assert.deepEqual(selectMarketSolarGuideOffers(locale,only({...p,marketEligible:undefined}),now),[]);
   assert.deepEqual(selectMarketSolarGuideOffers(locale,{...data,sources:{allpowers_eu:{...data.sources.allpowers_eu,awinMerchantId:125820}}},now),[]);
  }
 });
 test(locale+" one public offer block, generator matches and no hardcoded affiliate links",async()=>{
  const html=await readFile(path.slice(1)+"index.html","utf8");
  const marker='data-solar-guide-market="'+locale+'"';
  assert.equal(html.split(marker).length,2);assert.equal(html.split("data-sk-solar-fallback").length,2);
  assert.match(html,/sk-solar-guide-offers\.js\?v=20261231-eu2/);
  assert.doesNotMatch(html,/awin1\.com\/cread\.php/);
  const generator=locale==="ro"?romanianGrowthContent(path):locale==="si"?sloveniaGrowthContent(path):null;
  if(generator){const exact=generator.body.match(/<section class="example" id="solar-panel-comparison"[\s\S]*?<\/section>/)?.[0];assert.ok(exact&&html.includes(exact));}
 });
}
