import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {entries,generateFeed,discovery} from "../src/editorial-rss.js";
test("curated RSS is well-formed and only exposes existing canonical Czech guides",async()=>{
 const feed=await readFile("feed.xml","utf8");
 assert.equal(feed,generateFeed());
 assert.equal(entries.length,12);
 const sitemap=await readFile("sitemap.xml","utf8");
 for(const {route} of entries){
  const url="https://mypowersetup.com"+route;
  const html=await readFile(route.slice(1)+"index.html","utf8");
  assert.ok(html.includes('rel="canonical" href="'+url+'"'));
  assert.ok(sitemap.includes("<loc>"+url+"</loc>"));
 }
 assert.doesNotMatch(feed,/utm_|<pubDate>|<lastBuildDate>|<script|<iframe|affiliateUrl/i);
 const parse=spawnSync("python3",["-c",'import sys, xml.etree.ElementTree as ET; r=ET.fromstring(sys.stdin.buffer.read()); items=r.findall("./channel/item"); assert len(items)==12; assert len(set(i.findtext("guid") for i in items))==12; assert all(i.findtext("title") and i.findtext("description") and i.findtext("link")==i.findtext("guid") for i in items)'],{input:feed,encoding:"utf8"});
 assert.equal(parse.status,0,parse.stderr);
 const hub=await readFile("pruvodce/index.html","utf8");
 assert.equal(hub.split(discovery).length-1,1);
 assert.ok(hub.indexOf(discovery)<hub.indexOf("</head>"));
 assert.ok(hub.includes('href="/feed.xml">RSS'));
});
