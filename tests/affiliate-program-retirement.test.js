import test from "node:test";
import assert from "node:assert/strict";
import { readFile,readdir } from "node:fs/promises";
import { readHistoricalCatalog } from "./fixtures/merchant-retirement-history.mjs";
import { AFFILIATE_RETIREMENT_CUTOFF,affiliateProgramEnded,isRetiredAffiliateMerchant,retiredAffiliateSource } from "../src/retired-affiliate-merchants.js";
import { isCurrentBuilderOffer,buildBuilderOfferEvidence } from "../src/builder-offer-click-guard.js";
import { assessCatalogCommercialCoverage } from "../src/commercial-coverage.js";

test("all active public product and calculator catalogs exclude retiring merchant IDs, campaigns and destinations",async()=>{
 const names=(await readdir("data")).filter(n=>/^(products.*|.*offers.*)\.json$/.test(n));
 for(const name of names){
  const payload=JSON.parse(await readFile("data/"+name,"utf8"));
  for(const p of payload.products||[]){
   assert.equal(isRetiredAffiliateMerchant(p.merchant),false,name+":"+p.id);
   for(const v of [p.affiliateUrl,p.productUrl])assert.doesNotMatch(String(v||""),/padabo(?:\.|%2e)|svetkaravanu|38137ac4|7aed5c13|95d61abf|0f2a2252/i,name+":"+p.id);
  }
  for(const [merchant,source] of Object.entries(payload.sources||{})){
   if(isRetiredAffiliateMerchant(merchant))assert.notEqual(source.status,"ok",name+":"+merchant);
  }
 }
 for(const [name,merchant] of [["products.json","svetkaravanu"],["products-sk.json","padabo_sk"],["products-pl.json","padabo_pl"],["products-hu.json","padabo_hu"]]){
  const payload=JSON.parse(await readFile("data/"+name,"utf8"));
  assert.deepEqual(payload.sources[merchant],retiredAffiliateSource(merchant));
  assert.equal(assessCatalogCommercialCoverage(payload).coreReady,true,name);
 }
});

test("retirement deadline rejects a cached exact paid link but preserves unrelated source",async()=>{
 const p={id:"padabo_sk:fixture",merchant:"padabo_sk",available:true,affiliateUrl:"https://ehub.cz/system/scripts/click.php?a_aid=f34c86c8&a_bid=7aed5c13&desturl=https%3A%2F%2Fwww.padabo.sk%2Ftest"};
 const q={id:"other:fixture",merchant:"other",available:true,affiliateUrl:"https://example.com/product"};
 const evidence=buildBuilderOfferEvidence([{generatedAt:"2026-12-31T12:00:00.000Z",products:[p,q],sources:{padabo_sk:{status:"ok"},other:{status:"ok"}}}]);
 const link=p=>({href:p.affiliateUrl,dataset:{productId:p.id,merchant:p.merchant}});
 assert.equal(isCurrentBuilderOffer(link(p),evidence,AFFILIATE_RETIREMENT_CUTOFF-1),true);
 assert.equal(isCurrentBuilderOffer(link(p),evidence,AFFILIATE_RETIREMENT_CUTOFF),false);
 assert.equal(isCurrentBuilderOffer(link(q),evidence,AFFILIATE_RETIREMENT_CUTOFF),true);
 assert.equal(affiliateProgramEnded("svetkaravanu",AFFILIATE_RETIREMENT_CUTOFF),true);
});

test("the normal production sync no longer reads retired affiliate feeds or fallback imports",async()=>{
 const cz=await readFile("scripts/sync-products.mjs","utf8");
 assert.doesNotMatch(cz,/SVETKARAVANU_FEED_URL/);
 for(const locale of ["sk","pl","hu"]){
  const source=await readFile("scripts/sync-products-"+locale+".mjs","utf8");
  assert.doesNotMatch(source,/syncPadaboMarket|PADABO_.*FEED_URL/);
  assert.match(source,new RegExp('retiredAffiliateSource\\("padabo_'+locale+'"\\)'));
 }
});

test("retired feeds are network silent even if a stale credential and previous products exist",async()=>{
 const {syncPadaboMarket}=await import("../scripts/lib/sync-padabo.mjs");
 for(const locale of ["sk","pl","hu"]){
  const result=await syncPadaboMarket(locale,{products:[{id:"old",merchant:"padabo_"+locale,available:true}]},{feedUrl:"https://example.test/secret",now:AFFILIATE_RETIREMENT_CUTOFF,fetchImpl:()=>{throw Error("must never request retired feed")}});
  assert.deepEqual(result.products,[]);assert.deepEqual(result.source,retiredAffiliateSource("padabo_"+locale));
 }
});
test("approved EcoFlow replacement is exact standalone EU variant, stock and tracking, never the unavailable old SKU",async()=>{
 const {projectCzEcoFlowStation,selectCzStationOffers,ECOFLOW_CZ_STATION}=await import("../src/cz-station-offers.js");
 const date="2026-12-29T11:43:00.000Z",variant={id:ECOFLOW_CZ_STATION.variantId,sku:ECOFLOW_CZ_STATION.sku,available:true,price:129900};
 const project=variants=>projectCzEcoFlowStation({handle:ECOFLOW_CZ_STATION.handle,variants},date);
 const snapshot=project([variant]);assert.equal(snapshot.products.length,1);
 const p=snapshot.products[0];assert.equal(p.priceCurrency,"EUR");assert.equal(p.priceCzk,1299);
 assert.equal(new URL(p.affiliateUrl).searchParams.get("awinmid"),"59181");
 assert.equal(new URL(p.affiliateUrl).searchParams.get("awinaffid"),"3044971");
 assert.equal(new URL(p.affiliateUrl).searchParams.get("ued"),p.productUrl);
 assert.equal(new URL(p.productUrl).searchParams.get("variant"),String(ECOFLOW_CZ_STATION.variantId));
 for(const v of [{...variant,available:false},{...variant,sku:"BUNDLE"},{...variant,id:0},{...variant,price:0}])assert.equal(project([v]).products.length,0);
 assert.equal(project([variant,variant]).products.length,0);
 assert.equal(selectCzStationOffers(snapshot,Date.parse(date)).length,1);
 assert.equal(selectCzStationOffers({...snapshot,products:[{...p,affiliateUrl:"https://example.test/"}]},Date.parse(date)).length,0);
 assert.equal(selectCzStationOffers(snapshot,Date.parse(date)+48*3600000+1).length,0);
});
