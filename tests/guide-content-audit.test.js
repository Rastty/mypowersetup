import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

test("three Czech model scenarios have meaningful content and are in the sitemap", async()=>{
 const sitemap=await readFile("sitemap.xml","utf8");
 for(const slug of ["vikend-v-karavanu","rodinna-dovolena","prace-z-karavanu"]){
  const page=await readFile(`pruvodce/modelove-sestavy/${slug}/index.html`,"utf8");
  const expectedDate=slug==="vikend-v-karavanu"?"2026-12-08":"2026-11-27";
  assert.ok(page.includes(`"dateModified":"${expectedDate}"`));
  assert.match(page,/<h2>[^<]*bateri(?:e|i)/i);
  assert.match(page,/href="\/kalkulacky\//);
  assert.match(sitemap,new RegExp(`modelove-sestavy/${slug}/<\\/loc><lastmod>${expectedDate}`));
 }
});
