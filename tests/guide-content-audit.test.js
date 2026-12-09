import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

test("three Czech model scenarios have meaningful content and are in the sitemap", async()=>{
 const sitemap=await readFile("sitemap.xml","utf8");
 for(const slug of ["vikend-v-karavanu","rodinna-dovolena","prace-z-karavanu"]){
  const page=await readFile(`pruvodce/modelove-sestavy/${slug}/index.html`,"utf8");
  const expectedDate=slug==="prace-z-karavanu"?"2026-12-09":"2026-12-08";
  assert.ok(page.includes(`"dateModified":"${expectedDate}"`));
  assert.match(page,/<h2>[^<]*bateri(?:e|i)/i);
  assert.match(page,/href="\/kalkulacky\//);
  assert.match(sitemap,new RegExp(`modelove-sestavy/${slug}/<\\/loc><lastmod>${expectedDate}`));
 }
});


test("Czech Builder and remote-work guide link to the exact station section",async()=>{
 const target="/pruvodce/power-station-nebo-pevna-instalace-karavan/#ecoflow-srovnani";
 const [home,work,guide]=await Promise.all(["index.html","pruvodce/modelove-sestavy/prace-z-karavanu/index.html","pruvodce/power-station-nebo-pevna-instalace-karavan/index.html"].map(p=>readFile(p,"utf8")));
 const panel=home.match(/<section class="charging-panel" aria-labelledby="power-station-title">[\s\S]*?<\/section>/)?.[0];
 assert.ok(panel?.includes('href="'+target+'"'));
 assert.ok(work.includes('href="'+target+'"'));
 assert.ok(guide.includes('id="ecoflow-srovnani"'));
 assert.deepEqual([1,2].map(days=>Math.ceil(1050*days*1.15/.8/100)*100),[1600,3100]);
});
