import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { APPLIANCES } from "../src/catalog.js";
import { APPLIANCES as SK_APPLIANCES } from "../src/catalog-sk.js";
import { APPLIANCES as PL_APPLIANCES } from "../src/catalog-pl.js";
import { decodeSetupQuery } from "../src/setup-url.js";
import { calculateSetup } from "../src/engine.js";
import { calculatePowerStationProfile } from "../src/power-station.js";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const routes = [
  ["vydrz-baterie", "/kalkulacky/vydrz-baterie/"],
  ["mppt-regulator", "/kalkulacky/mppt-regulator/"],
  ["vykon-menice", "/kalkulacky/vykon-menice/"],
];

// The mature-guide SEO job moves these dates forward after every real content
// edit. Require the page and the sitemap to agree and never go backwards,
// instead of pinning one day that the next legitimate edit makes obsolete.
function assertModified(html, sitemap, url, earliest, label) {
  const modified = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/)?.[1];
  assert.ok(modified, `${label}: dateModified missing`);
  assert.ok(modified >= earliest, `${label}: ${modified} is older than ${earliest}`);
  assert.ok(sitemap.includes(`<loc>${url}</loc><lastmod>${modified}</lastmod>`), `${label}: sitemap lastmod differs from ${modified}`);
}

test("guide hub offers human-readable direct paths to the three relevant calculators", async () => {
  const hub = await read("pruvodce/index.html");
  assert.match(hub, /id="rychle-kalkulacky"/);
  for (const [name, route] of routes) {
    assert.ok(hub.includes(`href="${route}"`), name);
    const calculator = await read(`kalkulacky/${name}/index.html`);
    assert.ok(calculator.includes(`rel="canonical" href="https://mypowersetup.com${route}"`), name);
  }
});

test("buyer-intent guides lead to suitable calculators without claiming complete installation safety", async () => {
  const [wiring, power] = await Promise.all([
    read("pruvodce/schema-elektroinstalace-karavanu/index.html"),
    read("pruvodce/power-station-nebo-pevna-instalace-karavan/index.html"),
  ]);
  assert.ok(wiring.includes('href="/kalkulacky/vykon-menice/"'));
  assert.ok(power.includes('href="/kalkulacky/kapacita-baterie/"'));
  assert.ok(power.includes('href="/kalkulacky/vykon-menice/"'));
  assert.match(wiring, /nenahrazuje kontrolu baterie, BMS ani elektroprojekt/);
  assert.match(power, /samotný výpočet neověří/i);
});

test("changed Czech guide URLs have matching semantic and sitemap modification dates", async () => {
  const sitemap = await read("sitemap.xml");
  for (const [path, modified] of [
    ["pruvodce/", "2026-12-08"],
    ["pruvodce/schema-elektroinstalace-karavanu/", "2026-12-08"],
    ["pruvodce/power-station-nebo-pevna-instalace-karavan/", "2026-12-19"],
  ]) {
    const html = await read(`${path}index.html`);
    assertModified(html, sitemap, `https://mypowersetup.com/${path}`, modified, path);
  }
});

test("guide hubs and indexed Czech guides expose the actual trip planner with local contextual calculator routes",async()=>{
 const entries=[
 ["pruvodce/index.html","pruvodce/schema-elektroinstalace-karavanu/"],
 ["sk/sprievodca/index.html","sk/sprievodca/schema-elektroinstalacie-karavanu/"],
 ["pl/poradnik/index.html","pl/poradnik/schemat-instalacji-elektrycznej-kampera/"],
 ...["kapacita-baterie-do-karavanu","kolik-w-solarnich-panelu","jak-vybrat-dc-dc-nabijecku"].map(x=>["pruvodce/"+x+"/index.html","pruvodce/schema-elektroinstalace-karavanu/"])
 ];
 for(const [path,target] of entries){
  const html=await read(path),planner=await read(target+"index.html");
  assert.ok(html.includes('href="/'+target+'#trip-planner"'),path);
  assert.match(planner,/id="trip-planner"/);
  assert.match(html,/data-trip-discovery/);
 }
});

test("weekend purchase guides offer the exact editable local examples and honest reserve comparison",async()=>{
 const entries=[["pruvodce/lifepo4-100ah-nebo-200ah-karavan/index.html","/pruvodce/schema-elektroinstalace-karavanu/"],["pruvodce/modelove-sestavy/vikend-v-karavanu/index.html","/pruvodce/schema-elektroinstalace-karavanu/"],["sk/sprievodca/elektrina-v-karavane-na-vikend/index.html","/sk/sprievodca/schema-elektroinstalacie-karavanu/"],["pl/poradnik/zasilanie-kampera-na-weekend/index.html","/pl/poradnik/schemat-instalacji-elektrycznej-kampera/"]];
 const sitemap=await read("sitemap.xml");
 for(const [path,target] of entries){
  const html=await read(path), block=html.match(/<section class="example" data-weekend-decision[\s\S]*?<\/section>/)?.[0];
  assert.ok(block,path);
  for(const id of ["weekend-no-charge","weekend-solar"])assert.ok(block.includes('href="'+target+'?trip_example='+id+'#trip-planner"'),path);
  for(const value of ["180 Wh","780 Wh","1 460 Wh","2 560 Wh"])assert.ok(block.includes(value),path+" "+value);
  const modified=path.startsWith("pl/")?"2026-12-26":"2026-12-08";
  assertModified(html,sitemap,"https://mypowersetup.com/"+path.replace("index.html",""),modified,path);
 }
});

test("mature homepages expose the existing trip planner in the main equipment decision navigation",async()=>{
 const entries=[["index.html","/","/pruvodce/schema-elektroinstalace-karavanu/"],["sk/index.html","/sk/","/sk/sprievodca/schema-elektroinstalacie-karavanu/"],["pl/index.html","/pl/","/pl/poradnik/schemat-instalacji-elektrycznej-kampera/"]];
 const sitemap=await read("sitemap.xml");
 for(const [path,route,target] of entries){
  const html=await read(path),nav=html.match(/<nav class="home-existing"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav,path);
  assert.ok(nav.includes('data-home-trip href="'+target+'#trip-planner"'),path);
  assert.match(await read(target.slice(1)+"index.html"),/id="trip-planner"/);
  assert.ok(sitemap.includes("<loc>https://mypowersetup.com"+route+"</loc><lastmod>2026-12-08</lastmod>"),path);
 }
});


test("power station guides open three real editable local two-day scenarios", async()=>{
 const entries=[["cs","pruvodce/power-station-nebo-pevna-instalace-karavan/index.html",APPLIANCES,"/"],["sk","sk/sprievodca/power-station-alebo-pevna-instalacia-karavan/index.html",SK_APPLIANCES,"/sk/"],["pl","pl/poradnik/power-station-czy-stala-instalacja-kamper/index.html",PL_APPLIANCES,"/pl/"]];
 const sitemap=await read("sitemap.xml");
 for(const [locale,path,catalog,route] of entries){
  const html=await read(path);
  const modified=locale==="cs"?"2026-12-19":locale==="pl"?"2026-12-26":"2026-12-09";
  assertModified(html,sitemap,"https://mypowersetup.com/"+path.replace("index.html",""),modified,path);
  const links=[...html.matchAll(/href="([^"]*\?loads=[^"]+)"/g)].map(m=>m[1]);
  assert.equal(links.length,3,path);
  for(const [i,href] of links.entries()){
   const url=new URL(href.replaceAll("&amp;","&"),"https://mypowersetup.com");
   assert.equal(url.pathname,route);assert.equal(url.hash,"#kalkulator");
   const cfg=decodeSetupQuery(url.search,catalog.map(a=>a.id));
   assert.ok(cfg);assert.equal(cfg.autonomyDays,"2");assert.equal(cfg.driveHoursPerDay,0);assert.equal(cfg.shoreChargeHours,0);
   const result=calculateSetup({...cfg,locale,appliances:cfg.appliances.map(a=>({...catalog.find(x=>x.id===a.id),...a,selected:true}))});
   assert.equal(result.dailyWh,[400,900,1400][i]);
   assert.equal(calculatePowerStationProfile(result).capacityWh,[1200,2600,4100][i]);
  }
 }
});
