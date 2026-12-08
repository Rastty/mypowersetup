import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {entries,generateFeed,discovery,editorialFeeds,localizedEntries,discoveryFor} from "../src/editorial-rss.js";
test("curated RSS is well-formed and only exposes existing canonical localized guides",async()=>{
 const sitemap=await readFile("sitemap.xml","utf8");
 assert.equal(entries.length,15);
 assert.equal(discovery,discoveryFor("cs"));
 for(const [locale,config] of Object.entries(editorialFeeds)){
  const items=localizedEntries[locale];
  const count=locale==="cs"?15:7;
  assert.equal(items.length,count);
  const feed=await readFile(config.path.slice(1),"utf8");
  assert.equal(feed,generateFeed(items,locale));
  for(const {route} of items){
   const url="https://mypowersetup.com"+route;
   const html=await readFile(route.slice(1)+"index.html","utf8");
   assert.ok(html.includes('rel="canonical" href="'+url+'"'));
   assert.ok(sitemap.includes("<loc>"+url+"</loc>"));
  }
  assert.doesNotMatch(feed,/utm_|<pubDate>|<lastBuildDate>|<script|<iframe|affiliateUrl/i);
  const parse=spawnSync("python3",["-c",'import sys, xml.etree.ElementTree as ET; r=ET.fromstring(sys.stdin.buffer.read()); items=r.findall("./channel/item"); n=int(sys.argv[1]); assert len(items)==n; assert len(set(i.findtext("guid") for i in items))==n; assert all(i.findtext("title") and i.findtext("description") and i.findtext("link")==i.findtext("guid") for i in items)',String(count)],{input:feed,encoding:"utf8"});
  assert.equal(parse.status,0,parse.stderr);
  for(const path of [config.hub.slice(1)+"index.html",locale==="cs"?"index.html":locale+"/index.html"]){
   const html=await readFile(path,"utf8");
   const tag=discoveryFor(locale);
   assert.equal(html.split(tag).length-1,1);
   assert.ok(html.indexOf(tag)<html.indexOf("</head>"));
   assert.ok(html.includes('href="'+config.path+'">RSS'));
  }
 }
 assert.throws(()=>generateFeed(localizedEntries.sk,"pl"),/Invalid feed entry/);
 assert.throws(()=>generateFeed([entries[0],entries[0]]),/Invalid feed entry/);
});
