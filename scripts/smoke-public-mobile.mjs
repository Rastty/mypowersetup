import { spawn, spawnSync } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

class CdpClient {
  static async connect(url) {
    const client = new CdpClient(url);
    await client.opened;
    return client;
  }

  constructor(url) {
    this.nextId = 1;
    this.pending = new Map();
    this.exceptions = [];
    this.socket = new WebSocket(url);
    this.opened = new Promise((resolve, reject) => {
      this.socket.addEventListener("open", resolve, { once: true });
      this.socket.addEventListener("error", reject, { once: true });
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.method === "Runtime.exceptionThrown") {
        this.exceptions.push(message.params?.exceptionDetails?.exception?.description ||
          message.params?.exceptionDetails?.text || "unknown JS exception");
      }
      if (!message.id || !this.pending.has(message.id)) return;
      const { resolve, reject } = this.pending.get(message.id);
      this.pending.delete(message.id);
      if (message.error) reject(new Error(`CDP ${message.error.code}: ${message.error.message}`));
      else resolve(message.result || {});
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async close() {
    for (const { reject } of this.pending.values()) reject(new Error("CDP connection closed"));
    this.pending.clear();
    if (this.socket.readyState === WebSocket.CLOSED) return;
    const closed = new Promise((resolve) => this.socket.addEventListener("close", resolve, { once: true }));
    this.socket.close();
    await Promise.race([closed, delay(500)]);
  }
}

const markets = [
  { locale: "cs", route: "/", lang: "cs", guide: "/pruvodce/", canonical: "/" },
  { locale: "sk", route: "/sk/", lang: "sk", guide: "/sk/sprievodca/", canonical: "/sk/" },
  { locale: "pl", route: "/pl/", lang: "pl", guide: "/pl/poradnik/", canonical: "/pl/" },
];
const expectedHreflangs = ["cs-CZ", "sk-SK", "pl-PL", "x-default"];
const port = Number(process.env.PUBLIC_SMOKE_PORT || 4184);
const origin = `http://127.0.0.1:${port}`;
const chromeBin = findChrome();
const server = spawn(process.execPath, ["server.mjs"], {
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "pipe"],
});
const serverDiagnostics = captureDiagnostics(server);
// Starting Chrome while the local server boots can starve the GitHub runner.
// Launch it only once HTTP is ready, and retry a startup that never exposes
// DevToolsActivePort. Do not skip the mobile/browser assertions.
let chrome;
let profileDir;
async function launchChromeWithRetry() {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    profileDir = `/tmp/mypowersetup-public-chrome-${process.pid}-${attempt}`;
    chrome = spawn(chromeBin, [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--disable-background-networking",
      "--disable-extensions",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-allow-origins=*",
      "--remote-debugging-address=127.0.0.1",
      "--remote-debugging-port=0",
      `--user-data-dir=${profileDir}`,
      "about:blank",
    ], { stdio: ["ignore", "pipe", "pipe"] });
    const diagnostics = captureDiagnostics(chrome);
    try {
      const debugPort = await waitForDevToolsPort(profileDir, chrome, diagnostics);
      return await waitForChromeTarget(debugPort, chrome, diagnostics);
    } catch (error) {
      lastError = error;
      if (chrome.exitCode === null && chrome.signalCode === null) chrome.kill("SIGTERM");
      await waitForExit(chrome);
      await cleanupProfile(profileDir);
      console.warn(`Public mobile Chrome startup retry ${attempt}/3: ${error.message.split(":")[0]}`);
    }
  }
  throw lastError;
}

let cdp;
try {
  await waitForHttp(`${origin}/`, server, serverDiagnostics, "SERVER");
  const target = await launchChromeWithRetry();
  cdp = await CdpClient.connect(target.webSocketDebuggerUrl);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    mobile: true,
    screenWidth: 390,
    screenHeight: 844,
  });
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });

  const reports = [];
  for (const market of markets) reports.push(await smokeMarket(cdp, market));
  const caravanScenarios = await smokeCaravanScenarioEntries(cdp);
  const batteryUpgrade = await smokeBatteryUpgrade(cdp);
  for (const [source, target, label] of [["/sk/kalkulacky/vydrz-baterie/","/sk/kalkulacky/kapacita-baterie/","2 dni"],["/pl/kalkulatory/czas-pracy-akumulatora/","/pl/kalkulatory/pojemnosc-akumulatora/","2 dni"]]) await smokeBatteryUpgrade(cdp, source, target, label);
  const fridgeGuide = await smokeFridgeGuideHandoff(cdp);
  const fridgeEstimator = await smokeFridgeEstimator(cdp);
  const tripUpgrades = await smokeTripUpgrades(cdp);
  const mpptBuyerMatches = await smokeMpptBuyerMatches(cdp);
  const batteryBuyerMatches = await smokeBatteryBuyerMatches(cdp);
  const marketBatteryBuyerMatches = await smokeMarketBatteryBuyers(cdp);
  const marketDcdcBuyerMatches = await smokeMarketDcdcBuyers(cdp);
  const expansionEditorial = await smokeExpansionEditorial(cdp);
  const expansionNavigation = await smokeExpansionNavigation(cdp);
  const euStationGuides = await smokeEuStationGuides(cdp);
  const euBatteryGuides = await smokeExpansionBatteryGuides(cdp);
  const euSolarGuides = await smokeMarketSolarGuides(cdp);
  const euComponentGuides = await smokeExpansionComponentGuides(cdp);

  console.log(JSON.stringify({
    ok: true,
    chrome: chromeBin,
    viewport: "390x844",
    markets: reports,
    batteryUpgrade,
    caravanScenarios,
    fridgeGuide,
    fridgeEstimator,
    tripUpgrades,
    mpptBuyerMatches,
    batteryBuyerMatches,
    marketBatteryBuyerMatches,
    marketDcdcBuyerMatches,
    expansionEditorial,
    expansionNavigation,
    euStationGuides,
    euBatteryGuides,
    euComponentGuides,
    euSolarGuides,
  }, null, 2));
} finally {
  if (cdp) await cdp.send("Browser.close").catch(() => {});
  await cdp?.close().catch(() => {});
  server.kill("SIGTERM");
  if (chrome && chrome.exitCode === null && chrome.signalCode === null) chrome.kill("SIGTERM");
  await Promise.allSettled([waitForExit(server), chrome ? waitForExit(chrome) : Promise.resolve()]);
  if (profileDir) await cleanupProfile(profileDir);
}


async function smokeTripUpgrades(client) {
  const routes=[
    ["/pruvodce/schema-elektroinstalace-karavanu/","/kalkulacky/kapacita-baterie/"],
    ["/sk/sprievodca/schema-elektroinstalacie-karavanu/","/sk/kalkulacky/kapacita-baterie/"],
    ["/pl/poradnik/schemat-instalacji-elektrycznej-kampera/","/pl/kalkulatory/pojemnosc-akumulatora/"],
  ];
  const reports=[];
  await client.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:3,mobile:true,screenWidth:390,screenHeight:844});
  for(const [route,batteryRoute] of routes){
    await client.send("Page.navigate",{url:origin+route});
    await waitFor(async()=>await evaluate(client,`location.pathname===${JSON.stringify(route)} && document.readyState==="complete" && Boolean(document.querySelector("[data-trip-planner] form:not([hidden])"))`));
    await client.send("Page.navigate",{url:origin+route+"?trip_example=weekend-no-charge#trip-planner"});
    await waitFor(async()=>await evaluate(client,'location.search.includes("weekend-no-charge")&&Boolean(document.querySelector("[data-trip-planner] form:not([hidden])"))'));
    const prefilled=await evaluate(client,'(()=>{const f=document.querySelector("[data-trip-planner] form");return {days:f.elements.namedItem("dayCount").value,start:f.elements.namedItem("startPct").value,pv:f.elements.namedItem("panelWp").value,hidden:document.querySelector("[data-trip-result]").hidden};})()');
    assert(prefilled.days==="2"&&prefilled.start==="100"&&prefilled.pv==="0"&&prefilled.hidden,route+": fixed example must be editable and not autosubmit");
    await evaluate(client,'document.querySelector("[data-trip-example=weekend-solar]").click();document.querySelector("[data-trip-planner] form").requestSubmit()');
    assert(await evaluate(client,'document.querySelector("[data-trip-value=end]").textContent.includes("60")'),route+": solar example mismatch");
    await client.send("Page.navigate",{url:origin+route+"?trip_example=winter-low-sun#trip-planner"});
    await waitFor(async()=>await evaluate(client,'location.search.includes("winter-low-sun")&&Boolean(document.querySelector("[data-trip-planner] form:not([hidden])"))'));
    const winter=await evaluate(client,'(()=>{const f=document.querySelector("[data-trip-planner] form");return {wh:f.elements.namedItem("capacityWh").value,load:f.elements.namedItem("loadWh-0").value,pv:f.elements.namedItem("panelWp").value,sun:f.elements.namedItem("sunHours-0").value,hidden:document.querySelector("[data-trip-result]").hidden};})()');
    assert(winter.wh==="2560"&&winter.load==="1050"&&winter.pv==="400"&&Number(winter.sun)===0.5&&winter.hidden,route+": winter example must load exact values without calculating");
    await evaluate(client,'document.querySelector("[data-trip-example=winter-drive]").click();document.querySelector("[data-trip-planner] form").requestSubmit()');
    assert(await evaluate(client,'document.querySelector("[data-trip-value=end]").textContent.includes("41")&&document.documentElement.scrollWidth<=innerWidth+2'),route+": winter drive result or mobile layout mismatch");
    await client.send("Page.navigate",{url:origin+route});
    await waitFor(async()=>await evaluate(client,'!location.search&&Boolean(document.querySelector("[data-trip-planner] form:not([hidden])"))'));
    await evaluate(client,'document.querySelector("[data-trip-planner] form").requestSubmit()');
    const adequate=await evaluate(client,'(()=>{const r=document.querySelector("[data-trip-result]");return !r.hidden&&r.querySelector("[data-trip-upgrades] h4")!==null&&r.querySelectorAll(".trip-upgrade-grid article").length===0;})()');
    assert(adequate,route+": adequate trip should not offer unnecessary upgrades");
    await evaluate(client,'(()=>{const f=document.querySelector("[data-trip-planner] form");const e=f.elements.namedItem("dayCount");e.value="2";e.dispatchEvent(new Event("change",{bubbles:true}));for(let i=0;i<2;i++){for(const [k,v] of [["loadWh",700],["sunHours",0],["driveWh",0],["shoreWh",0]])f.elements.namedItem(k+"-"+i).value=String(v);}f.requestSubmit();})()');
    const compared=await evaluate(client,'(()=>{const r=document.querySelector("[data-trip-result]");const cards=[...r.querySelectorAll(".trip-upgrade-grid article")];return {visible:!r.hidden,count:cards.length,pass:cards.filter(c=>c.querySelector(".trip-ok")).length,links:cards.flatMap(c=>[...c.querySelectorAll("a")].map(a=>a.getAttribute("href"))),overflow:document.documentElement.scrollWidth>innerWidth+2};})()');
    assert(compared.visible&&compared.count===7&&compared.pass===1&&!compared.overflow,route+": missing or invalid upgrade cards / overflow "+JSON.stringify(compared));
    await evaluate(client,'(()=>{Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw new Error("test clipboard denied")}}});document.execCommand=()=>false;document.querySelector("[data-trip-share]").click();})()');
    await waitFor(async()=>await evaluate(client,'Boolean(document.querySelector(".trip-share textarea:not([hidden])"))'));
    const shared=await evaluate(client,'document.querySelector(".trip-share textarea").value');
    assert(shared.includes("700 Wh")&&shared.endsWith("https://mypowersetup.com"+route+"#trip-planner"),route+": localized manual copy must include current data and canonical tool link");
    const expected=batteryRoute+"?mps_from=trip-battery&dailyWh=700";
    assert(compared.links.length===1&&compared.links[0]===expected,route+": only passing scenario may link to prefilled calculator");
    await evaluate(client,'(()=>{const e=document.querySelector("[data-trip-planner] form").elements.namedItem("capacityWh");e.value="2000";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
    assert(await evaluate(client,'document.querySelector("[data-trip-result]").hidden&&document.querySelector(".trip-share textarea").value===""'),route+": edited trip retains stale result or shared text");
    await client.send("Page.navigate",{url:origin+expected});
    await waitFor(async()=>await evaluate(client,`location.pathname===${JSON.stringify(batteryRoute)} && document.readyState==="complete" && document.querySelector("[data-calculator-form] [name=dailyWh]")?.value==="700"`));
    const arrival=await evaluate(client,'(()=>{const f=document.querySelector("[data-calculator-form]");return {wh:f.elements.namedItem("dailyWh").value,notice:f.querySelector("[role=status]")?.textContent||"",buyerHidden:document.querySelector("[data-battery-buyers]").hidden,merchantLinks:document.querySelector("[data-battery-buyers]").querySelectorAll("a[data-affiliate-click]").length};})()');
    assert(arrival.wh==="700"&&arrival.notice.length>50&&arrival.buyerHidden&&arrival.merchantLinks===0,route+": receiving calculator must not activate merchant offers until explicit submit "+JSON.stringify(arrival));
    reports.push({route,variants:7,passingVariants:1,adequateNoUpsell:true,staleCleared:true,overflow:false,transferredDailyWh:700});
  }
  return reports;
}

async function smokeExpansionEditorial(client) {
  const examples = [
    { market: "pt", route: "/pt/guias/sistema-eletrico-completo-autocaravana/", type: "article", decision: "/pt/guias/power-station-ou-instalacao-fixa-autocaravana/" },
    { market: "si", route: "/si/vodici/elektricni-sistem-avtodom/", type: "article", decision: "/si/vodici/prenosna-elektrarna-ali-fiksna-instalacija-avtodom/" },
    { market: "ro", route: "/ro/ghiduri/sistem-electric-complet-autorulota/", type: "content-page", decision: null },
  ];
  const reports = [];
  for (const width of [390, 1280]) {
    await client.send("Emulation.setDeviceMetricsOverride", {
      width, height: 844, deviceScaleFactor: width === 390 ? 3 : 1,
      mobile: width === 390, screenWidth: width, screenHeight: 844,
    });
    for (const example of examples) {
      await client.send("Page.navigate", { url: origin + example.route });
      await waitFor(async () => await evaluate(client,
        `document.readyState === "complete" && Boolean(document.querySelector("main.${example.type} h1"))`));
      const actual = await evaluate(client, `(() => {
        const main = document.querySelector('main.${example.type}');
        const header = document.querySelector('body > header.site-header');
        const footer = document.querySelector('body > footer');
        const decision = document.querySelector('[data-power-station-decision] a');
        return {
          viewport: innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          mainWidth: main.getBoundingClientRect().width,
          mainBackground: getComputedStyle(main).backgroundColor,
          mainPadding: parseFloat(getComputedStyle(main).paddingLeft),
          headerPosition: getComputedStyle(header).position,
          headerColor: getComputedStyle(header).color,
          footerBackground: getComputedStyle(footer).backgroundColor,
          decisionHref: decision?.getAttribute('href') || null,
          decisionVisible: Boolean(decision && decision.getBoundingClientRect().width > 0),
        };
      })()`);
      assert(actual.viewport === width, `${example.market}: editorial viewport ${actual.viewport} != ${width}`);
      assert(actual.scrollWidth <= width + 2, `${example.market}: editorial ${width}px horizontal overflow ${actual.scrollWidth}`);
      assert(actual.mainWidth <= Math.min(width, 922), `${example.market}: editorial unbounded text width ${actual.mainWidth}`);
      assert(actual.mainPadding >= 17, `${example.market}: editorial missing reading-column padding`);
      assert(actual.mainBackground === "rgb(255, 255, 255)", `${example.market}: editorial reading background missing`);
      assert(actual.headerPosition === "relative" && actual.headerColor !== "rgb(255, 255, 255)",
        `${example.market}: old absolute white header on light background`);
      assert(actual.footerBackground === "rgb(13, 43, 35)", `${example.market}: editorial footer lacks contrast`);
      if (example.decision) {
        assert(actual.decisionHref === example.decision && actual.decisionVisible,
          `${example.market}: early portable-vs-fixed decision link not visible`);
      }
      reports.push({ market: example.market, width, readable: true, overflow: false });
    }
  }
  return reports;
}

async function smokeEuStationGuides(client) {
  const paths=[
    "/sk/sprievodca/power-station-alebo-pevna-instalacia-karavan/",
    "/pl/poradnik/power-station-czy-stala-instalacja-kamper/",
    "/hu/utmutatok/power-station-vagy-beepitett-rendszer-lakoauto/",
    "/pt/guias/power-station-ou-instalacao-fixa-autocaravana/",
    "/ro/ghiduri/statie-portabila-sau-instalatie-fixa-autorulota/",
    "/si/vodici/prenosna-elektrarna-ali-fiksna-instalacija-avtodom/",
  ];
  const { projectCzEcoFlowStation,ECOFLOW_CZ_STATION }=await import("../src/cz-station-offers.js");
  const payload=projectCzEcoFlowStation({handle:ECOFLOW_CZ_STATION.handle,variants:[{id:ECOFLOW_CZ_STATION.variantId,sku:ECOFLOW_CZ_STATION.sku,available:true,price:129900}]},new Date().toISOString());
  const localFixtures={};
  for(const [suffix,market] of Object.entries({sk:"sk-SK",pl:"pl-PL",hu:"hu-HU",pt:"pt-PT",ro:"ro-RO",si:"sl-SI"})){
    const pt=suffix==="pt",pl=suffix==="pl",merchant=pl?"allpowers_pl":pt?"allpowers_pt":"allpowers_eu";
    const productUrl=pl?"https://allpowers.com.pl/products/allpowers-solax-p300?variant=47425585348763":pt?"https://allpowers-pt.com/products/allpowers-volix-p300-estacao-de-energia-portatil-300w-256wh?variant=51209363489085":"https://iallpowers.eu/products/volix-p300?variant=52607632703795";
    const url=new URL("https://www.awin1.com/cread.php");url.searchParams.set("awinmid",pl?"121776":pt?"125820":"38934");url.searchParams.set("awinaffid","3044971");url.searchParams.set("ued",productUrl);
    localFixtures[`/data/products-${suffix}.json`]={market,generatedAt:new Date().toISOString(),sources:{[merchant]:{status:"ok"}},products:[{id:pl?"allpowers_pl:8736605241499":pt?"allpowers_pt-10195313164605":"allpowers_eu:9935348629811",merchant,variantId:pl?47425585348763:pt?51209363489085:52607632703795,sku:"VOLIX-P300-EU",category:"power_station",available:true,priceCurrency:pl?"PLN":"EUR",priceCzk:pl?759.77:159,productUrl,affiliateUrl:url.href,marketEligible:true,specs:{capacityWh:256,powerW:300,pureSine:true,batteryType:"lifepo4",solarInputW:110,dcOutputA:10}}]};
  }
  const fixture=await client.send("Page.addScriptToEvaluateOnNewDocument",{source:`(() => {const prior=window.fetch.bind(window);window.__mpsStationMode="fresh";const fixtures=${JSON.stringify(localFixtures)};window.fetch=(input,options)=>{const key=String(input);if(key!=="/data/cz-station-offers.json"&&!Object.hasOwn(fixtures,key))return prior(input,options);const value=key==="/data/cz-station-offers.json"?${JSON.stringify(payload)}:fixtures[key];value.generatedAt=window.__mpsStationMode==="stale"||window.__mpsStationMode==="local-stale"&&key!=="/data/cz-station-offers.json"?"2020-01-01T00:00:00.000Z":new Date().toISOString();return Promise.resolve(new Response(JSON.stringify(value),{headers:{"Content-Type":"application/json"}}));};})()`});
  try {
    await client.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:3,mobile:true,screenWidth:390,screenHeight:844});
    const reports=[];
    for(const path of paths){
      await client.send("Page.navigate",{url:origin+path});
      await waitFor(async()=>await evaluate(client,`location.pathname===${JSON.stringify(path)}&&Boolean(document.querySelector('[data-eu-station-offers] a[data-affiliate-click]'))`));
      const actual=await evaluate(client,`(()=>{const a=document.querySelector('[data-eu-station-offers] a[data-affiliate-click]');const u=new URL(a.href);return {id:a.dataset.productId,merchant:u.searchParams.get('awinmid'),publisher:u.searchParams.get('awinaffid'),rel:a.rel,height:a.getBoundingClientRect().height,overflow:document.documentElement.scrollWidth>innerWidth+2,background:getComputedStyle(a).backgroundColor};})()`);
      assert(actual.id==="ecoflow_eu:51787034460503"&&actual.merchant==="59181"&&actual.publisher==="3044971"&&actual.rel.includes("sponsored")&&actual.height>=44&&!actual.overflow&&actual.background!=="rgba(0, 0, 0, 0)",path+": exact localized offer/mobile layout "+JSON.stringify(actual));
      {
        await waitFor(async()=>await evaluate(client,`document.querySelector('[data-eu-station-offers]').dataset.liveOffers==="2"`));
        const small=await evaluate(client,`(()=>{const a=[...document.querySelectorAll('[data-eu-station-offers] a[data-affiliate-click]')].find(x=>x.dataset.merchant.startsWith('allpowers_'));const u=new URL(a.href);return {id:a.dataset.productId,merchant:u.searchParams.get('awinmid'),publisher:u.searchParams.get('awinaffid'),rel:a.rel,height:a.getBoundingClientRect().height,overflow:document.documentElement.scrollWidth>innerWidth+2,example:!!document.querySelector('#p300-example')};})()`);
        assert(small.id===(path.startsWith("/pl/")?"allpowers_pl:8736605241499":path.startsWith("/pt/")?"allpowers_pt-10195313164605":"allpowers_eu:9935348629811")&&small.merchant===(path.startsWith("/pl/")?"121776":path.startsWith("/pt/")?"125820":"38934")&&small.publisher==="3044971"&&small.rel.includes("sponsored")&&small.height>=44&&!small.overflow&&small.example,path+": exact local P300/mobile layout "+JSON.stringify(small));
        await evaluate(client,'window.__mpsStationMode="local-stale";window.dispatchEvent(new Event("focus"))');
        await waitFor(async()=>await evaluate(client,`document.querySelector('[data-eu-station-offers]').dataset.liveOffers==="1"&&document.querySelector('[data-eu-station-offers] a[data-affiliate-click]').dataset.productId==="ecoflow_eu:51787034460503"`));
      }
      await evaluate(client,'window.__mpsStationMode="stale";window.dispatchEvent(new Event("focus"))');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-eu-station-offers]").dataset.liveOffers==="0"&&!document.querySelector("[data-eu-station-offers] a[data-affiliate-click]")&&!document.querySelector("[data-station-fallback]").hidden'));
      reports.push({path,exactOffer:true,staleBlocked:true});
    }
    return reports;
  } finally {await client.send("Page.removeScriptToEvaluateOnNewDocument",{identifier:fixture.identifier});}
}


async function smokeExpansionBatteryGuides(client) {
  const routes={ro:"/ro/ghiduri/capacitate-baterie-autorulota/",si:"/si/vodici/kapaciteta-baterije-avtodom/",pt:"/pt/guias/capacidade-bateria-autocaravana/"};
  const data=JSON.parse(await readFile("tests/fixtures/eu-battery-current.json","utf8"));
  const fixtures=Object.fromEntries(Object.entries(data).map(([m,p])=>[`/data/products-${m}.json`,p]));
  const fixture=await client.send("Page.addScriptToEvaluateOnNewDocument",{source:`(() => {const prior=window.fetch.bind(window);window.__mpsBatteryGuideMode="fresh";const fixtures=${JSON.stringify(fixtures)};window.fetch=(input,options)=>{const key=String(input);if(!Object.hasOwn(fixtures,key))return prior(input,options);if(window.__mpsBatteryGuideMode==="failed")return Promise.resolve(new Response("",{status:503}));const value=fixtures[key];value.generatedAt=window.__mpsBatteryGuideMode==="stale"?"2020-01-01T00:00:00Z":new Date().toISOString();return Promise.resolve(new Response(JSON.stringify(value),{headers:{"Content-Type":"application/json"}}));};})()`});
  try {
    await client.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:3,mobile:true,screenWidth:390,screenHeight:844});
    const reports=[];
    for (const [locale,path] of Object.entries(routes)){
      await client.send("Page.navigate",{url:origin+path});
      await waitFor(async()=>await evaluate(client,`location.pathname===${JSON.stringify(path)}&&document.querySelector('[data-expansion-battery-guide]')?.dataset.liveOffers==="3"`));
      const actual=await evaluate(client,`(()=>{const root=document.querySelector('[data-expansion-battery-guide]');return {overflow:document.documentElement.scrollWidth>innerWidth+2,links:[...root.querySelectorAll('a[data-affiliate-click]')].map(a=>{const u=new URL(a.href);return {id:a.dataset.productId,merchant:u.searchParams.get('awinmid'),publisher:u.searchParams.get('awinaffid'),clickref:u.searchParams.get('clickref'),placement:u.searchParams.get('clickref4'),rel:a.rel,height:a.getBoundingClientRect().height,price:a.closest('li').querySelector('.guide-offer-price').textContent};})};})()`);
      assert(!actual.overflow&&actual.links.length===3&&new Set(actual.links.map(a=>a.id)).size===3&&actual.links.every(a=>a.merchant==="97025"&&a.publisher==="3044971"&&a.clickref==="mps_"+locale+"_battery"&&a.placement==="placement_battery_guide"&&a.rel.includes("sponsored")&&a.height>=44&&/€|EUR/.test(a.price)),path+": exact battery offers/mobile layout "+JSON.stringify(actual));
      await evaluate(client,'window.__mpsBatteryGuideMode="stale";window.dispatchEvent(new Event("focus"))');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-expansion-battery-guide]").dataset.batteryGuideState==="empty"&&document.querySelector("[data-expansion-battery-guide]").dataset.liveOffers==="0"&&!document.querySelector("[data-expansion-battery-guide] a[data-affiliate-click]")&&!document.querySelector("[data-battery-guide-fallback]").hidden'));
      await evaluate(client,'window.__mpsBatteryGuideMode="fresh";window.dispatchEvent(new Event("focus"))');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-expansion-battery-guide]").dataset.liveOffers==="3"'));
      await evaluate(client,'window.__mpsBatteryGuideMode="failed";window.dispatchEvent(new Event("focus"))');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-expansion-battery-guide]").dataset.batteryGuideState==="empty"&&document.querySelector("[data-expansion-battery-guide]").dataset.liveOffers==="0"&&!document.querySelector("[data-expansion-battery-guide] a[data-affiliate-click]")'));
      reports.push({path,exactOffers:3,staleBlocked:true,failedRefreshBlocked:true,mobileHorizontalOverflow:false});
    }
    return reports;
  }finally{await client.send("Page.removeScriptToEvaluateOnNewDocument",{identifier:fixture.identifier});}
}

async function smokeExpansionComponentGuides(client) {
  const routes=[
    ["ro","controller","/ro/ghiduri/regulator-mppt-autorulota/"],["ro","shore_charger","/ro/ghiduri/incarcator-230v-baterie-autorulota/"],
    ["si","controller","/si/vodici/mppt-regulator-avtodom/"],["si","shore_charger","/si/vodici/230v-polnilnik-baterije-avtodom/"],
    ["pt","controller","/pt/guias/como-escolher-controlador-mppt/"],["pt","shore_charger","/pt/guias/carregador-230v-bateria-autocaravana/"]
  ];
  const data=JSON.parse(await readFile("tests/fixtures/eu-components-current.json","utf8"));
  const fixtures=Object.fromEntries(Object.entries(data).map(([m,p])=>[`/data/products-${m}.json`,p]));
  const fixture=await client.send("Page.addScriptToEvaluateOnNewDocument",{source:`(() => {const prior=window.fetch.bind(window);window.__mpsComponentGuideMode="fresh";const fixtures=${JSON.stringify(fixtures)};window.fetch=(input,options)=>{const key=String(input);if(!Object.hasOwn(fixtures,key))return prior(input,options);if(window.__mpsComponentGuideMode==="failed")return Promise.resolve(new Response("",{status:503}));const value=fixtures[key];value.generatedAt=window.__mpsComponentGuideMode==="stale"?"2020-01-01T00:00:00Z":new Date().toISOString();return Promise.resolve(new Response(JSON.stringify(value),{headers:{"Content-Type":"application/json"}}));};})()`});
  try {
    await client.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:3,mobile:true,screenWidth:390,screenHeight:844});
    const reports=[];
    for (const [locale,kind,path] of routes){
      await client.send("Page.navigate",{url:origin+path});
      await waitFor(async()=>await evaluate(client,`location.pathname===${JSON.stringify(path)}&&document.querySelector('[data-expansion-component-guide]')?.dataset.liveOffers==="1"`));
      const actual=await evaluate(client,`(()=>{const root=document.querySelector('[data-expansion-component-guide]');return {overflow:document.documentElement.scrollWidth>innerWidth+2,links:[...root.querySelectorAll('a[data-affiliate-click]')].map(a=>{const u=new URL(a.href);return {id:a.dataset.productId,merchant:u.searchParams.get('awinmid'),publisher:u.searchParams.get('awinaffid'),clickref:u.searchParams.get('clickref'),placement:u.searchParams.get('clickref4'),rel:a.rel,height:a.getBoundingClientRect().height,price:a.closest('li').querySelector('.guide-offer-price').textContent};})};})()`);
      assert(!actual.overflow&&actual.links.length===1&&actual.links.every(a=>a.merchant==="97025"&&a.publisher==="3044971"&&a.id===(kind==="controller"?"powerqueen_eu:7926322168028":"powerqueen_eu:7752850145500")&&a.clickref==="mps_"+locale+"_"+kind&&a.placement===(kind==="controller"?"placement_mppt_guide":"placement_shore_guide")&&a.rel.includes("sponsored")&&a.height>=44&&/€|EUR/.test(a.price)),path+": exact component offer/mobile layout "+JSON.stringify(actual));
      await evaluate(client,'window.__mpsComponentGuideMode="stale";window.dispatchEvent(new Event("focus"))');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-expansion-component-guide]").dataset.componentGuideState==="empty"&&document.querySelector("[data-expansion-component-guide]").dataset.liveOffers==="0"&&!document.querySelector("[data-expansion-component-guide] a[data-affiliate-click]")&&!document.querySelector("[data-component-guide-fallback]").hidden'));
      await evaluate(client,'window.__mpsComponentGuideMode="fresh";window.dispatchEvent(new Event("focus"))');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-expansion-component-guide]").dataset.liveOffers==="1"'));
      await evaluate(client,'window.__mpsComponentGuideMode="failed";window.dispatchEvent(new Event("focus"))');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-expansion-component-guide]").dataset.componentGuideState==="empty"&&document.querySelector("[data-expansion-component-guide]").dataset.liveOffers==="0"&&!document.querySelector("[data-expansion-component-guide] a[data-affiliate-click]")'));
      reports.push({path,exactOffers:1,staleBlocked:true,failedRefreshBlocked:true,mobileHorizontalOverflow:false});
    }
    return reports;
  }finally{await client.send("Page.removeScriptToEvaluateOnNewDocument",{identifier:fixture.identifier});}
}

async function smokeMarketSolarGuides(client) {
  const routes={sk:"/sk/sprievodca/kolko-w-solarnych-panelov/",hu:"/hu/utmutatok/hany-watt-napelem-lakoautohoz/",ro:"/ro/ghiduri/cate-panouri-solare-autorulota/",si:"/si/vodici/koliko-soncnih-panelov-avtodom/",pl:"/pl/poradnik/ile-wat-paneli-solarnych-do-kampera/",pt:"/pt/guias/quantos-watts-paineis-solares-autocaravana/"};
  const data=JSON.parse(await readFile("tests/fixtures/eu-solar-current.json","utf8"));
  Object.assign(data,JSON.parse(await readFile("tests/fixtures/local-solar-current.json","utf8")));
  data.sk=JSON.parse(await readFile("tests/fixtures/sk-solar-current.json","utf8"));
  const fixtures=Object.fromEntries(Object.entries(data).map(([m,p])=>["/data/products-"+m+".json",p]));
  const fixture=await client.send("Page.addScriptToEvaluateOnNewDocument",{source:`(() => {const prior=window.fetch.bind(window);window.__mpsSolarGuideMode="fresh";const fixtures=${JSON.stringify(fixtures)};window.fetch=(input,options)=>{const key=String(input);if(!Object.hasOwn(fixtures,key))return prior(input,options);const value=fixtures[key];value.generatedAt=window.__mpsSolarGuideMode==="stale"?"2020-01-01T00:00:00Z":new Date().toISOString();return Promise.resolve(new Response(JSON.stringify(value),{headers:{"Content-Type":"application/json"}}));};})()`});
  try {
    await client.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:3,mobile:true,screenWidth:390,screenHeight:844});
    const reports=[];
    for(const [locale,path] of Object.entries(routes)){
      const count=["pl","pt"].includes(locale)?2:3,merchant=locale==="pl"?"121776":locale==="pt"?"125820":"38934";
      await client.send("Page.navigate",{url:origin+path});
      await waitFor(async()=>await evaluate(client,`location.pathname===${JSON.stringify(path)}&&document.querySelector('[data-sk-solar-guide],[data-solar-guide-market]')?.dataset.liveOffers===${JSON.stringify(String(count))}`));
      const actual=await evaluate(client,`(()=>{const root=document.querySelector('[data-sk-solar-guide],[data-solar-guide-market]');return {overflow:document.documentElement.scrollWidth>innerWidth+2,links:[...root.querySelectorAll('a[data-affiliate-click]')].map(a=>{const u=new URL(a.href);return {id:a.dataset.productId,merchant:u.searchParams.get('awinmid'),publisher:u.searchParams.get('awinaffid'),clickref:u.searchParams.get('clickref'),placement:u.searchParams.get('clickref4'),rel:a.rel,height:a.getBoundingClientRect().height,price:a.closest('li').querySelector('.guide-offer-price').textContent};})};})()`);
      assert(!actual.overflow&&actual.links.length===count&&new Set(actual.links.map(a=>a.id)).size===count&&actual.links.every(a=>a.merchant===merchant&&a.publisher==="3044971"&&a.clickref==="mps_"+locale+"_solar_panel"&&a.placement==="placement_solar_guide"&&a.rel.includes("sponsored")&&a.height>=44&&(locale==="pl"?/zł|PLN/.test(a.price):/€|EUR/.test(a.price))),path+": exact solar guide offers/mobile layout "+JSON.stringify(actual));
      await evaluate(client,'window.__mpsSolarGuideMode="stale";window.dispatchEvent(new Event("focus"))');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-sk-solar-guide],[data-solar-guide-market]").dataset.liveOffers==="0"&&!document.querySelector("[data-sk-solar-guide],[data-solar-guide-market]").querySelector("a[data-affiliate-click]")&&!document.querySelector("[data-sk-solar-fallback]").hidden'));
      reports.push({path,exactOffers:count,staleBlocked:true,mobileHorizontalOverflow:false});
    }
    return reports;
  }finally{await client.send("Page.removeScriptToEvaluateOnNewDocument",{identifier:fixture.identifier});}
}

async function smokeExpansionNavigation(client) {
  const reports = [];
  for (const width of [390, 1280]) {
    await client.send("Emulation.setDeviceMetricsOverride", {
      width, height: 844, deviceScaleFactor: width === 390 ? 3 : 1,
      mobile: width === 390, screenWidth: width, screenHeight: 844,
    });
    for (const market of ["pt", "ro", "si"]) {
      await client.send("Page.navigate", { url: `${origin}/${market}/` });
      await waitFor(async () => await evaluate(client,
        `document.readyState === "complete" && Boolean(document.querySelector('.expansion-nav .language-select'))`));
      const actual = await evaluate(client, `(() => {
        const nav = document.querySelector('.expansion-nav');
        const header = document.querySelector('header.site-header');
        const brand = header.querySelector('.brand').getBoundingClientRect();
        const navRect = nav.getBoundingClientRect();
        const links = [...nav.querySelectorAll('a.header-link:not(.language-switch)')];
        const visibleLinks = links.filter(link => getComputedStyle(link).display !== 'none');
        const linkRects = visibleLinks.map(link => link.getBoundingClientRect());
        const gaps = linkRects.slice(1).map((rect, index) => rect.left - linkRects[index].right);
        const hero = document.querySelector('.hero');
        const heroHeading = hero.querySelector('h1').getBoundingClientRect();
        return {
          viewport: innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          layout: getComputedStyle(nav).display,
          visibleLinks: visibleLinks.length,
          minLinkGap: gaps.length ? Math.min(...gaps) : null,
          brandToNavGap: navRect.left - brand.right,
          languageVisible: nav.querySelector('.language-select').getBoundingClientRect().width > 0,
          heroHeight: hero.getBoundingClientRect().height,
          heroColumns: getComputedStyle(hero).gridTemplateColumns.trim().split(/\s+/).length,
          heroHeadingWidth: heroHeading.width,
        };
      })()`);
      assert(actual.viewport === width, `${market}: header viewport mismatch`);
      assert(actual.scrollWidth <= width + 2, `${market}: header horizontal overflow`);
      assert(actual.layout === "flex", `${market}: expansion header links are inline with no spacing`);
      assert(actual.languageVisible && actual.brandToNavGap >= 8, `${market}: language selector overlaps brand`);
      if (width === 1280) {
        assert(actual.visibleLinks === 3 && actual.minLinkGap >= 18,
          `${market}: desktop guide/method/about links touch (${actual.minLinkGap}px gap)`);
        assert(actual.heroColumns === 1, `${market}: unused second hero grid column takes space`);
        assert(actual.heroHeadingWidth >= 740,
          `${market}: hero headline remains squeezed into ${actual.heroHeadingWidth}px`);
        assert(actual.heroHeight <= 700,
          `${market}: hero keeps calculator below the fold (${actual.heroHeight}px)`);
      } else {
        assert(actual.visibleLinks === 0, `${market}: mobile header should prioritize language selector`);
        assert(actual.heroColumns === 1, `${market}: mobile hero uses multiple columns`);
      }
      reports.push({ market, width, spacedNavigation: true, heroHeight: actual.heroHeight });
    }
  }
  return reports;
}

async function smokeMarket(client, market) {
  const pageUrl = `${origin}${market.route}`;
  await client.send("Page.navigate", { url: pageUrl });
  await waitFor(async () => await evaluate(client, `document.readyState === "complete" && Boolean(document.querySelector("#setup-form"))`));
  await waitFor(async () => await evaluate(client, `document.querySelectorAll("[data-appliance-card]").length > 0`));
  await delay(150);

  const initial = await evaluate(client, `(() => ({
    lang: document.documentElement.lang,
    width: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    canonical: document.querySelector('link[rel="canonical"]')?.href || null,
    robots: document.querySelector('meta[name="robots"]')?.content || "",
    hreflangs: Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map((node) => node.hreflang),
    guideHref: document.querySelector('a[href="${market.guide}"]')?.getAttribute("href") || null,
    hoursInputMode: document.querySelector("[data-hours]")?.inputMode || null,
    quantityInputMode: document.querySelector("[data-quantity]")?.inputMode || null
  }))()`);

  assert(initial.lang === market.lang, `${market.locale}: expected document lang ${market.lang}, got ${initial.lang}`);
  assert(initial.width === 390, `${market.locale}: expected 390px viewport, got ${initial.width}`);
  assert(initial.scrollWidth <= initial.width + 2, `${market.locale}: homepage overflows horizontally`);
  assert(initial.canonical === `https://mypowersetup.com${market.canonical}`, `${market.locale}: canonical mismatch ${initial.canonical}`);
  assert(!/noindex/i.test(initial.robots), `${market.locale}: public homepage unexpectedly contains noindex`);
  for (const hreflang of expectedHreflangs) assert(initial.hreflangs.includes(hreflang), `${market.locale}: missing ${hreflang} hreflang`);
  assert(initial.guideHref === market.guide, `${market.locale}: guide hub link is missing`);
  assert(initial.hoursInputMode === "decimal", `${market.locale}: hours inputmode is ${initial.hoursInputMode}`);
  assert(initial.quantityInputMode === "numeric", `${market.locale}: quantity inputmode is ${initial.quantityInputMode}`);

  await evaluate(client, `document.querySelector("[data-next]").click()`);
  await waitFor(async () => await evaluate(client, `document.querySelector('[data-step="2"]').hidden === false`));
  const stepTwo = await evaluate(client, `(() => {
    for (const id of ["fridge", "laptop"]) {
      const checkbox = document.querySelector('[data-appliance-card="' + id + '"] input[name="appliance"]');
      if (!checkbox) throw new Error("Missing appliance " + id);
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return {
      selected: document.querySelector("#selected-count")?.textContent,
      daily: document.querySelector("#live-consumption")?.textContent,
      scrollWidth: document.documentElement.scrollWidth,
      width: window.innerWidth
    };
  })()`);
  assert(Number(stepTwo.selected) === 2, `${market.locale}: expected 2 selected appliances, got ${stepTwo.selected}`);
  assert(stepTwo.daily && !/^0(?:\D|$)/.test(stepTwo.daily), `${market.locale}: daily consumption did not update: ${stepTwo.daily}`);
  assert(stepTwo.scrollWidth <= stepTwo.width + 2, `${market.locale}: step 2 overflows horizontally`);

  await evaluate(client, `document.querySelector("#setup-form").requestSubmit()`);
  await waitFor(async () => await evaluate(client, `document.querySelector('[data-step="3"]').hidden === false`));
  await waitFor(async () => await evaluate(client, `document.querySelectorAll("#recommendation-groups .product-card").length > 0`), 120);

  const result = await evaluate(client, `(() => ({
    featuredLinks: document.querySelectorAll("#featured-recommendations [data-affiliate-click]").length,
    featuredBeforeMetrics: document.querySelector("#featured-recommendations").getBoundingClientRect().bottom <= document.querySelector("#result-grid").getBoundingClientRect().top,
    featuredAfterVerdict: document.querySelector("#featured-recommendations").getBoundingClientRect().top >= document.querySelector("#result-verdict").getBoundingClientRect().bottom,
    productCards: document.querySelectorAll("#recommendation-groups .product-card").length,
    productGroups: document.querySelectorAll("#recommendation-groups .product-group").length,
    firstAffiliateHref: document.querySelector("#recommendation-groups [data-affiliate-click]")?.href || null,
    firstAffiliateRel: document.querySelector("#recommendation-groups [data-affiliate-click]")?.rel || null,
    recommendationHeading: document.querySelector("#product-heading")?.textContent?.trim() || null,
    scrollWidth: document.documentElement.scrollWidth,
    width: window.innerWidth
  }))()`);
  assert(result.featuredLinks > 0 && result.featuredBeforeMetrics && result.featuredAfterVerdict,
    `${market.locale}: verified purchase CTA must be immediately below the verdict, above technical result cards`);
  assert(result.productCards > 0 && result.productGroups > 0, `${market.locale}: no verified product recommendations rendered`);
  assert(result.firstAffiliateHref?.startsWith("https://"), `${market.locale}: recommendation has no HTTPS affiliate destination`);
  assert(result.firstAffiliateRel?.includes("sponsored"), `${market.locale}: affiliate link is missing rel=sponsored`);
  assert(Boolean(result.recommendationHeading), `${market.locale}: recommendation heading is empty`);
  assert(result.scrollWidth <= result.width + 2, `${market.locale}: result view overflows horizontally`);

  // Exercise the new controls on the existing mobile Builder journey only.
  if (["cs","sk","pl"].includes(market.lang)) {
    const ready = await evaluate(client, 'document.querySelectorAll("#caravan-buyer-checklist .is-ready a.caravan-buying-plan-link[data-affiliate-click]").length');
    if(ready > 0) {
      await waitFor(async()=>await evaluate(client,'Boolean(document.querySelector(".caravan-shopping-workspace"))'));
      const shopping = await evaluate(client, `(() => {
        const panel=document.querySelector(".caravan-shopping-workspace"), meter=panel.querySelector("progress");
        const checks=[...document.querySelectorAll(".caravan-shopping-check input")];
        const before=meter.value;
        panel.querySelector(".caravan-shopping-next").click();
        const focused=document.activeElement?.classList.contains("caravan-buying-plan-link");
        checks[0].click();const after=meter.value;
        const marked=checks[0].closest("li").classList.contains("is-shopping-done");
        checks[0].click();
        return {count:checks.length,before,after,marked,focused,reset:meter.value,overflow:document.documentElement.scrollWidth>innerWidth+2};
      })()`);
      assert(shopping.count===ready && shopping.before===0 && shopping.after===1 && shopping.marked && shopping.focused && shopping.reset===0 && !shopping.overflow,`${market.locale}: shopping workspace controls or mobile layout broken`);
    }
  }

  const guideResponse = await fetch(`${origin}${market.guide}`);
  assert(guideResponse.ok, `${market.locale}: guide hub returned HTTP ${guideResponse.status}`);
  const guideHtml = await guideResponse.text();
  assert(guideHtml.includes(`<html lang="${market.lang}"`), `${market.locale}: guide hub language is wrong`);
  assert(/rel="canonical"/.test(guideHtml), `${market.locale}: guide hub is missing canonical`);

  return {
    locale: market.locale,
    selectedAppliances: Number(stepTwo.selected),
    productGroups: result.productGroups,
    productCards: result.productCards,
    horizontalOverflow: false,
  };
}


// Browser exercises the actual top-of-page customer path, not only static HTML
// or the already-existing manual calculator. All four shortcuts must delegate
// to canonical editable usage profiles and render a fresh purchase-safe result.
async function smokeCaravanScenarioEntries(client) {
  const cases = [
    { id: "weekend", selected: 4, days: "2", season: "summer" },
    { id: "family", selected: 5, days: "2", season: "summer" },
    { id: "work", selected: 5, days: "2", season: "shoulder" },
    { id: "comfort", selected: 7, days: "3", season: "shoulder" },
  ];
  const reports = [];
  for (const sample of cases) {
    await client.send("Page.navigate", { url: origin + "/" });
    await waitFor(async () => await evaluate(client,
      'document.readyState === "complete" && document.querySelectorAll("[data-usage-profile]").length === 4'));
    const start = await evaluate(client, `(() => ({
      scenarioCount: document.querySelectorAll("[data-caravan-profile]").length,
      width: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      hasEntryScript: !!document.querySelector('script[src*="caravan-entry.js"]'),
      hasEntryCss: !!document.querySelector('link[href*="caravan-entry.css"]'),
      cards: [...document.querySelectorAll("[data-caravan-profile]")].map((card) => {
        const box = card.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height };
      })
    }))()`);
    assert(start.scenarioCount === 4, "CZ caravan scenario count must be four");
    assert(start.hasEntryScript && start.hasEntryCss, "CZ caravan entry assets are missing");
    assert(start.scrollWidth <= start.width + 2, "CZ caravan hero overflows mobile screen");
    // At the real 390px mobile viewport these must be two rows, not four
    // vertically stacked choices that bury the calculator entry.
    assert(start.cards.length === 4 &&
      Math.abs(start.cards[0].y - start.cards[1].y) < 2 &&
      Math.abs(start.cards[2].y - start.cards[3].y) < 2 &&
      start.cards[2].y > start.cards[0].y &&
      start.cards.every(card => card.width >= 120 && card.height >= 44),
      "CZ caravan hero must present accessible, compact 2×2 mobile choices");

    await evaluate(client, `document.querySelector('[data-caravan-profile="${sample.id}"]').click()`);
    await waitFor(async () => await evaluate(client,
      `document.querySelector('[data-step="2"]').hidden === false && document.querySelector('[data-usage-profile="${sample.id}"]').getAttribute("aria-pressed") === "true"`));
    const prepared = await evaluate(client, `(() => ({
      selected: Number(document.querySelector("#selected-count").textContent),
      dailyText: document.querySelector("#live-consumption").textContent,
      autonomy: document.querySelector('input[name="autonomyDays"]:checked')?.value,
      season: document.querySelector('input[name="season"]:checked')?.value,
      width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth
    }))()`);
    assert(prepared.selected === sample.selected, `CZ ${sample.id}: selected appliance count ${prepared.selected}`);
    assert(prepared.autonomy === sample.days, `CZ ${sample.id}: autonomy mismatch`);
    assert(prepared.season === sample.season, `CZ ${sample.id}: season mismatch`);
    assert(prepared.dailyText && !/^0(?:\\D|$)/.test(prepared.dailyText), `CZ ${sample.id}: no consumption`);
    assert(prepared.scrollWidth <= prepared.width + 2, `CZ ${sample.id}: step 2 overflow`);

    await evaluate(client, 'document.querySelector("#setup-form").requestSubmit()');
    await waitFor(async () => await evaluate(client,
      'document.querySelector(\'[data-step="3"]\').hidden === false'));
    // Wait for the dedicated CZ result-focus next-paint callback: the result
    // headline and its first offer region must replace the form in the viewport.
    await waitFor(async () => await evaluate(client,
      '(() => { const heading=document.querySelector(".result-heading"); const top=heading?.getBoundingClientRect().top; return Number.isFinite(top) && top >= -6 && top <= 80; })()'));
    const result = await evaluate(client, `(() => ({
      hasSizing: document.querySelector("#result-grid").children.length >= 4,
      featuredFirst: document.querySelector("#featured-recommendations").getBoundingClientRect().top <
        document.querySelector("#result-grid").getBoundingClientRect().top,
      hasProductSection: Boolean(document.querySelector("#product-recommendations")),
      hasShare: Boolean(document.querySelector("#result-share")),
      offersVisibleIfPresent: !document.querySelector("#featured-recommendations .featured-picks") ||
        document.querySelector("#featured-recommendations .featured-picks").getBoundingClientRect().top < window.innerHeight,
      width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth
    }))()`);
    assert(result.hasSizing && result.featuredFirst && result.hasProductSection && result.hasShare,
      `CZ ${sample.id}: result, early offers or share flow missing`);
    assert(result.offersVisibleIfPresent, `CZ ${sample.id}: verified product offers remain below mobile viewport`);
    assert(result.scrollWidth <= result.width + 2, `CZ ${sample.id}: result overflow`);
    reports.push({ scenario: sample.id, applianceCount: prepared.selected,
      autonomyDays: sample.days, season: sample.season, resultReady: true, overflow: false });
  }
  return reports;
}

async function smokeFridgeEstimator(client) {
  const reports = [];
  for (const [guide,target] of [["/pruvodce/spotreba-kompresorove-lednice/","/kalkulacky/vydrz-baterie/"],["/sk/sprievodca/spotreba-kompresorovej-chladnicky/","/sk/kalkulacky/vydrz-baterie/"],["/pl/poradnik/zuzycie-lodowki-kompresorowej/","/pl/kalkulatory/czas-pracy-akumulatora/"]]) {
    await client.send("Page.navigate", { url: origin + guide });
    await waitFor(async () => await evaluate(client, 'document.readyState === "complete" && !document.querySelector("[data-fridge-form]")?.hidden'));
    await evaluate(client, 'document.querySelector("[data-fridge-form]").requestSubmit()');
    const result = await evaluate(client, '(() => {const a=document.querySelector("[data-fridge-handoff]");return {href:a.getAttribute("href"),visible:!a.hidden,overflow:document.documentElement.scrollWidth>innerWidth+2};})()');
    assert(result.visible && result.href === target+"?mps_from=fridge-estimate&dailyWh=680" && !result.overflow,"fridge estimate handoff "+guide);
    await evaluate(client, '(() => {const f=document.querySelector("[data-fridge-form]");f.elements.namedItem("otherWh").value="200";f.dispatchEvent(new Event("input",{bubbles:true}));})()');
    assert(await evaluate(client,'document.querySelector("[data-fridge-result]").hidden && !document.querySelector("[data-fridge-handoff]").hasAttribute("href")'),"fridge estimate stale link");
    await evaluate(client, 'document.querySelector("[data-fridge-form]").requestSubmit()');
    await evaluate(client, 'document.querySelector("[data-fridge-handoff]").click()');
    await waitFor(async () => await evaluate(client,'location.pathname === '+JSON.stringify(target)+' && document.querySelector("[data-calculator-form]")?.elements.namedItem("dailyWh").value === "780" && !document.querySelector("[data-calculator-result]").hidden'));
    const result2 = await evaluate(client,'(() => {const f=document.querySelector("[data-calculator-form]");return {battery:f.elements.namedItem("batteryCapacityAh").value,voltage:f.elements.namedItem("systemVoltage").value,chemistry:f.elements.namedItem("batteryType").value,overflow:document.documentElement.scrollWidth>innerWidth+2};})()');
    assert(result2.battery==="100" && result2.voltage==="12" && result2.chemistry==="lifepo4" && !result2.overflow,"fridge estimate changed battery defaults");
    reports.push({guide,target,dailyWh:780,staleCleared:true});
  }
  return reports;
}

async function smokeBatteryUpgrade(client, source = "/kalkulacky/vydrz-baterie/", target = "/kalkulacky/kapacita-baterie/", daysLabel = "2 dny") {
  // Browser-prove the measurable next step: invalidation, exact input transfer,
  // mobile navigation, and the explicitly selected three-day receiving assumption.
  await client.send("Page.navigate", { url: origin + source });
  await waitFor(async () => await evaluate(client,
    'document.readyState === "complete" && Boolean(document.querySelector("[data-calculator-handoff]"))'));

  const invalidated = await evaluate(client,
    '(function(){ const form=document.querySelector("[data-calculator-form]"); for (const [name,value] of Object.entries({batteryCapacityAh:"150",systemVoltage:"24",batteryType:"lead",dailyWh:"1200"})){ const field=form.elements.namedItem(name); if(!field) throw new Error("missing "+name); field.value=value; field.dispatchEvent(new Event("change",{bubbles:true})); } return {resultHidden:document.querySelector("[data-calculator-result]").hidden, staleNoticeVisible:!document.querySelector("[data-calculator-stale]").hidden}; })()');
  assert(invalidated.resultHidden && invalidated.staleNoticeVisible,
    "battery result was not invalidated after changing the form");

  await evaluate(client, 'document.querySelector("[data-calculator-form]").requestSubmit()');
  await waitFor(async () => await evaluate(client,
    '(function(){ const link=document.querySelector("[data-calculator-handoff]"); return Boolean(link && !link.hidden && !document.querySelector("[data-calculator-result]").hidden); })()'));

  const goal = await evaluate(client, '(()=>{const panel=document.querySelector("[data-runtime-goal]"); const select=panel.querySelector("[data-runtime-goal-days]"); const initial=select.value; select.value="3"; select.dispatchEvent(new Event("change",{bubbles:true})); return {visible:!panel.hidden,initial,days:select.value,ah:panel.querySelector("[data-runtime-goal-ah]").textContent,wh:panel.querySelector("[data-runtime-goal-wh]").textContent,delta:panel.querySelector("[data-runtime-goal-delta]").textContent};})()');
  assert(goal.visible && goal.initial === "2" && goal.days === "3", "runtime goal selection missing");
  assert(parseInt(goal.ah.replace(/\s/g,""),10) === 350 && parseInt(goal.wh.replace(/\s/g,""),10) === 8300 && parseInt(goal.delta.replace(/\s/g,""),10) === 200, "runtime goal sizing mismatch");
  const outgoing = await evaluate(client,
    '(function(){ const link=document.querySelector("[data-calculator-handoff]"); return {href:link.getAttribute("href"),label:link.textContent.trim(),width:window.innerWidth,scrollWidth:document.documentElement.scrollWidth}; })()');
  const destination = new URL(outgoing.href, origin);
  assert(destination.origin === origin && destination.pathname === target,
    "battery upgrade has wrong destination");
  for (const [key,value] of Object.entries({
    mps_from:"battery-autonomy",dailyWh:"1200",systemVoltage:"24",batteryType:"lead",autonomyDays:"3"
  })) assert(destination.searchParams.get(key) === value, "battery handoff lost "+key);
  assert(outgoing.label.length > 10, "battery upgrade CTA missing");
  assert(outgoing.scrollWidth <= outgoing.width + 2, "battery autonomy overflows mobile screen");

  await evaluate(client, 'document.querySelector("[data-calculator-handoff]").click()');
  await waitFor(async () => await evaluate(client,
    '(function(){ const form=document.querySelector("[data-calculator-form]"); return location.pathname === ' + JSON.stringify(target) + ' && Boolean(form) && form.elements.namedItem("dailyWh").value === "1200" && form.elements.namedItem("systemVoltage").value === "24" && form.elements.namedItem("batteryType").value === "lead"; })()'));

  const incoming = await evaluate(client,
    '(function(){ const form=document.querySelector("[data-calculator-form]"); return {days:form.elements.namedItem("autonomyDays").value,resultVisible:!document.querySelector("[data-calculator-result]").hidden,width:window.innerWidth,scrollWidth:document.documentElement.scrollWidth}; })()');
  assert(incoming.days === "3", "destination silently changed required days of autonomy");
  assert(incoming.resultVisible, "receiving battery sizing result did not render");
  assert(incoming.scrollWidth <= incoming.width + 2, "receiving capacity form overflows mobile screen");
  return {
    source,
    destination: destination.pathname,
    preserved: ["dailyWh", "systemVoltage", "batteryType", "autonomyDays"],
    editableAutonomyDays: Number(incoming.days),
    staleResultInvalidated: true,
    mobileHorizontalOverflow: false,
  };
}


async function smokeFridgeGuideHandoff(client) {
  const guidePath = "/pruvodce/spotreba-kompresorove-lednice/";
  const destination = "/kalkulacky/vydrz-baterie/";
  const cases = [
    { dailyWh: "270", measuredWh: 268 },
    { dailyWh: "560", measuredWh: 557 },
    { dailyWh: "270", measuredWh: 268, community: true },
  ];
  const communitySearch = "?utm_source=reddit&utm_medium=community&utm_campaign=cz_technical_help&utm_content=fridge-help-01";
  for (const { dailyWh, measuredWh, community = false } of cases) {
    await client.send("Page.navigate", { url: origin + guidePath + (community ? communitySearch : "") });
    await waitFor(async () => await evaluate(client, 'document.readyState === "complete" && document.querySelectorAll("a[href*=\\"mps_from=fridge-guide\\"]").length === 2'));
    const link = await evaluate(client,
      '(function(){ const a=Array.from(document.querySelectorAll("a[href]")).find(a=>a.href.includes("mps_from=fridge-guide") && a.href.includes("dailyWh=' + dailyWh + '")); return a && {href:a.getAttribute("href"),width:innerWidth,scrollWidth:document.documentElement.scrollWidth}; })()');
    assert(link && link.href.includes("dailyWh=" + dailyWh), "measured fridge scenario link missing");
    assert(link.scrollWidth <= link.width + 2, "fridge guide overflows 390px");
    assert(Number(dailyWh) >= measuredWh && Number(dailyWh) - measuredWh < 10,
      "fridge case was not rounded conservatively to form step");
    await evaluate(client,
      '(function(){ Array.from(document.querySelectorAll("a[href]")).find(a=>a.href.includes("mps_from=fridge-guide") && a.href.includes("dailyWh=' + dailyWh + '")).click(); })()');
    await waitFor(async () => await evaluate(client,
      '(function(){ const f=document.querySelector("[data-calculator-form]"); return location.pathname==="/kalkulacky/vydrz-baterie/" && f?.elements.namedItem("dailyWh").value==="' + dailyWh + '" && !document.querySelector("[data-calculator-result]").hidden; })()'));
    const arrival = await evaluate(client,
      '(function(){ const f=document.querySelector("[data-calculator-form]"); return {dailyWh:f.elements.namedItem("dailyWh").value,capacity:f.elements.namedItem("batteryCapacityAh").value,voltage:f.elements.namedItem("systemVoltage").value,chemistry:f.elements.namedItem("batteryType").value,note:f.querySelector("[role=status]")?.textContent||"",search:location.search,width:innerWidth,scrollWidth:document.documentElement.scrollWidth}; })()');
    assert(arrival.dailyWh === dailyWh && arrival.capacity === "100"
      && arrival.voltage === "12" && arrival.chemistry === "lifepo4",
      "guide handoff silently changed unverified battery parameters");
    assert(arrival.note.includes("lednice"), "guide scenario prefill notice missing");
    assert(arrival.scrollWidth <= arrival.width + 2, "receiving battery form overflows 390px");
    if (community) {
      const utm = new URLSearchParams(arrival.search);
      assert(utm.get("utm_source") === "reddit" && utm.get("utm_medium") === "community"
        && utm.get("utm_campaign") === "cz_technical_help"
        && utm.get("utm_content") === "fridge-help-01",
        "community attribution did not survive guide-to-calculator navigation");
    }
  }
  return { source: guidePath, destination, measuredDailyWh: [268,557],
    roundedFormDailyWh: [270,560], communityAttributionPreserved: true, untouchedBatteryFields: true,
    mobileHorizontalOverflow: false };
}


async function smokeMpptBuyerMatches(client) {
  // A small reviewed SKU fixture exercises the actual browser, offer expiry,
  // DOM, tracking attributes and click path deterministically. Loading the
  // 1.6MB production catalog is tested separately from this mobile UI test.
  const stub = [
    "(() => {",
    "  const realFetch = window.fetch.bind(window);",
    "  window.__mpsMpptMockMode = 'fresh';",
    "  window.__mpsMpptMockCalls = 0;",
    "  window.__mpsMpptUnhandled = [];",
    "  window.addEventListener('unhandledrejection', event => window.__mpsMpptUnhandled.push(String(event.reason)));",
    "  window.fetch = (input, options) => {",
    "    if (!['/data/products.json','/data/calculator-offers-cz.json'].includes(String(input))) return realFetch(input, options);",
    "    window.__mpsMpptMockCalls++;",
    "    const page = 'https://www.vselektro.eu/solarni-regulator-victron-energy-mppt-smartsolar-100v-50a/';",
    "    const affiliate = new URL('https://ehub.cz/system/scripts/click.php?a_aid=f34c86c8&a_bid=f897865f');",
    "    affiliate.searchParams.set('desturl', page);",
    "    const instant = new Date().toISOString();",
    "    const product = { id:'vselektro:victron-smartsolar-100-50', name:'Victron MPPT SmartSolar 100/50',",
    "      merchant:'vselektro', category:'controller', available:window.__mpsMpptMockMode === 'fresh',",
    "      staleSource:false, priceCzk:4990, priceCurrency:'CZK', verifiedAt:'2026-10-13',",
    "      offerObservedAt:instant, productUrl:page, affiliateUrl:affiliate.href,",
    "      specs:{ currentA:50, maxPvVocV:100, maxPvIscA:60, systemVoltagesV:[12,24],",
    "        maxPvWattsBySystemVoltage:{12:700,24:1400} } };",
    "    return Promise.resolve({ok:true, json:async()=>({ schemaVersion:1, generatedAt:instant,",
    "      sources:{vselektro:{status:'ok'}}, products:[product] })});",
    "  };",
    "})();",
  ].join("\n");
  await client.send("Page.addScriptToEvaluateOnNewDocument", { source: stub });
  await client.send("Page.navigate", { url: origin + "/kalkulacky/mppt-regulator/" });
  await waitFor(async () => await evaluate(client,
    'document.readyState === "complete" && Boolean(document.querySelector("[data-calculator-intent=mppt-sizing] [data-calculator-form]"))'));
  const before = await evaluate(client, '(() => { const root=document.querySelector("[data-calculator-landing]"); const p=root.querySelector("[data-mppt-buyers]"); return {hidden:p.hidden,links:p.querySelectorAll("a[data-affiliate-click]").length,result:!root.querySelector("[data-calculator-result]").hidden,overflow:document.documentElement.scrollWidth>innerWidth+2}; })()');
  assert(before.hidden && before.links === 0 && before.result && !before.overflow,
    "MPPT preview must not show unverified offers or horizontally overflow");

  await evaluate(client, 'document.querySelector("[data-calculator-intent=mppt-sizing] [data-calculator-form]").requestSubmit()');
  try {
    await waitFor(async () => await evaluate(client,
      '(() => { const p=document.querySelector("[data-mppt-buyers]"); const note=p.querySelector("[data-mppt-offer-fallback]"); return !p.hidden && (note.hidden || !note.textContent.startsWith("Ověřujeme")); })()'), 200);
  } catch {
    const debug = await evaluate(client, '(() => { const p=document.querySelector("[data-mppt-buyers]"); const form=document.querySelector("[data-calculator-form]"); return {url:location.href,readyState:document.readyState,buyerHidden:p?.hidden,buyerState:p?.dataset.buyerFetchState,generation:p?.dataset.buyerGeneration,mockMode:window.__mpsMpptMockMode,mockCalls:window.__mpsMpptMockCalls,unhandled:window.__mpsMpptUnhandled,fallback:p?.querySelector("[data-mppt-offer-fallback]")?.textContent,metric:document.querySelector("[data-result-controller-amps]")?.textContent,formPresent:Boolean(form),scripts:[...document.querySelectorAll("script[src]")].map(s=>s.src)}; })()');
    throw new Error("MPPT_BUYER_BROWSER_DIAGNOSTIC:" + JSON.stringify(debug) +
      ":JS_EXCEPTIONS:" + JSON.stringify(client.exceptions.slice(-5)));
  }
  const after = await evaluate(client, '(() => { const p=document.querySelector("[data-mppt-buyers]"); const links=[...p.querySelectorAll("a[data-affiliate-click]")]; return {links:links.map(x=>({id:x.dataset.productId,source:x.dataset.source,merchant:x.dataset.merchant,href:x.href,expiry:Number(x.dataset.offerExpiresAt)})),fallbackHidden:p.querySelector("[data-mppt-offer-fallback]").hidden,result:!document.querySelector("[data-calculator-result]").hidden,overflow:document.documentElement.scrollWidth>innerWidth+2}; })()');
  assert(after.result && !after.overflow, "MPPT result must be visible without mobile horizontal overflow");
  for (const link of after.links) {
    assert(/^vselektro:victron-smartsolar-100-(20|30|50)$/.test(link.id), "unapproved MPPT candidate in live browser");
    assert(link.merchant === "vselektro" && link.source === "mppt-calculator-match",
      "MPPT candidate has wrong measurement attribution");
    assert(link.href.startsWith("https://ehub.cz/system/scripts/click.php?") && Number.isFinite(link.expiry),
      "MPPT candidate lacks exact affiliate guard and expiry");
  }
  assert(after.fallbackHidden === (after.links.length > 0),
    "MPPT missing-feed fallback and real offer links must be mutually exclusive");
  assert(after.links.length === 1 && after.links[0].id === "vselektro:victron-smartsolar-100-50",
    "confirmed fresh 400Wp/12V input must show the exact reviewed 100/50");
  await evaluate(client, 'window.__mpsMpptMockMode = "stale"; document.querySelector("[data-calculator-form]").requestSubmit()');
  await waitFor(async () => await evaluate(client,
    '(() => { const p=document.querySelector("[data-mppt-buyers]"); return !p.hidden && !p.querySelector("[data-mppt-offer-fallback]").hidden && p.querySelectorAll("a[data-affiliate-click]").length===0; })()'));
  await evaluate(client, '(() => { const input=document.querySelector("#panelWatts"); input.value="900"; input.dispatchEvent(new Event("input",{bubbles:true})); })()');
  const invalidated = await evaluate(client, '(() => { const root=document.querySelector("[data-calculator-landing]"); const offers=root.querySelector("[data-mppt-buyers]"); return {hidden:offers.hidden,links:offers.querySelectorAll("a[data-affiliate-click]").length,resultHidden:root.querySelector("[data-calculator-result]").hidden,staleNotice:!document.querySelector("[data-calculator-stale]").hidden}; })()');
  assert(invalidated.hidden && invalidated.links === 0 && invalidated.resultHidden && invalidated.staleNotice,
    "MPPT input change must invalidate result and all previous product offers");
  return { route: "/kalkulacky/mppt-regulator/", candidates: after.links.length, freshOrFallback: true,
    previewPurchaseLinks: 0, staleOffersCleared: true, mobileHorizontalOverflow: false };
}



// Local synthetic time fixture for the existing verified product. The date
// adjustment is only for repeatable browser tests; no source or tracking calls.
async function smokeMarketDcdcBuyers(client){
  const routes={sk:"/sk/kalkulacky/dc-dc-nabijacka/",pl:"/pl/kalkulatory/ladowarka-dc-dc/",hu:"/hu/kalkulatorok/dc-dc-tolto/"};
  const fixtures={};for(const locale of Object.keys(routes))fixtures[`/data/dcdc-calculator-offers-${locale}.json`]=JSON.parse(await readFile(`data/dcdc-calculator-offers-${locale}.json`,"utf8"));
  // Retain every real offer/merchant field except timing in this fixture;
  // synthetic timestamps here never enter production JSON.
  const fixture=await client.send("Page.addScriptToEvaluateOnNewDocument",{source:`(()=>{const f=${JSON.stringify(fixtures)},prior=window.fetch.bind(window);window.__mpsDcdcFixture="fresh";window.__mpsDcdcFetches=[];window.fetch=(input,options)=>{const k=String(input);if(!Object.hasOwn(f,k))return prior(input,options);const value=structuredClone(f[k]);window.__mpsDcdcFetches.push(window.__mpsDcdcFixture);value.generatedAt=new Date(Date.now()-(window.__mpsDcdcFixture==="stale"?73*3600000:0)).toISOString();for(const p of value.products)p.evidence.stockVerifiedAt=new Date().toISOString().slice(0,10);return Promise.resolve(new Response(JSON.stringify(value),{headers:{"Content-Type":"application/json"}}));};})()`});
  try{
    await client.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:3,mobile:true,screenWidth:390,screenHeight:844});
    const reports=[];for(const [locale,path] of Object.entries(routes)){
      await client.send("Page.navigate",{url:origin+path});
      await waitFor(async()=>await evaluate(client,`location.pathname===${JSON.stringify(path)}&&document.readyState==="complete"&&!!document.querySelector('[data-calculator-form]')`));
      assert(await evaluate(client,'!document.querySelector("[data-dcdc-buyers] a[data-affiliate-click]")'),path+" unsupported initial preview must not show a buy link");
      await evaluate(client,'(()=>{const f=document.querySelector("[data-calculator-form]");f.elements.namedItem("targetDriveHours").value="2";f.elements.namedItem("spareAlternatorCurrentA").value="90";f.dispatchEvent(new Event("input",{bubbles:true}));f.requestSubmit()})()');
      await waitFor(async()=>await evaluate(client,'document.querySelector("[data-dcdc-buyers]").dataset.liveOffers==="1"'));
      const actual=await evaluate(client,`(()=>{const root=document.querySelector('[data-dcdc-buyers]'),a=root.querySelector('a[data-affiliate-click]'),u=new URL(a.href);return {overflow:document.documentElement.scrollWidth>innerWidth+2,id:a.dataset.productId,merchant:a.dataset.merchant,awinmid:u.searchParams.get('awinmid'),awinaffid:u.searchParams.get('awinaffid'),clickref:u.searchParams.get('clickref'),placement:u.searchParams.get('clickref4'),rel:a.rel,price:root.querySelector('.dcdc-product-price').textContent,merchantLabel:root.querySelector('.dcdc-product-merchant').textContent};})()`);
      assert(!actual.overflow&&actual.id==="butler-victron-orion-xs-12-12-50"&&actual.merchant==="butler_technik"&&actual.awinmid==="31291"&&actual.awinaffid==="3044971"&&actual.clickref===`mps_${locale}_dc_charger`&&actual.placement==="placement_dcdc_calculator"&&actual.rel.includes("sponsored")&&actual.price.includes("GBP")&&actual.merchantLabel==="Butler Technik",path+": exact Butler mobile buyer "+JSON.stringify(actual));
      await evaluate(client,'(()=>{const f=document.querySelector("[data-calculator-form]");f.elements.namedItem("spareAlternatorCurrentA").value="30";f.dispatchEvent(new Event("input",{bubbles:true}));f.requestSubmit()})()');
      const empty={sk:"Pre zadané napätie a prúdový limit nemáme čerstvú overenú ponuku. Nezvyšujte limit len kvôli nákupu.",pl:"Nie mamy aktualnej zweryfikowanej oferty dla podanego napięcia i limitu prądu. Nie zwiększaj limitu tylko po to, aby kupić produkt.",hu:"A megadott feszültséghez és áramkorláthoz jelenleg nincs friss, ellenőrzött ajánlat. Ne növeld a korlátot csak a vásárlás miatt."}[locale];
      await waitFor(async()=>await evaluate(client,`document.querySelector("[data-dcdc-buyers]").dataset.liveOffers==="0"&&!document.querySelector("[data-dcdc-buyers] a[data-affiliate-click]")&&document.querySelector("[data-dcdc-offer-fallback]").textContent===${JSON.stringify(empty)}`));
      await evaluate(client,'(()=>{window.__mpsDcdcFixture="stale";const f=document.querySelector("[data-calculator-form]");f.elements.namedItem("spareAlternatorCurrentA").value="90";f.dispatchEvent(new Event("input",{bubbles:true}));f.requestSubmit()})()');
      await waitFor(async()=>await evaluate(client,`window.__mpsDcdcFetches.includes("stale")&&document.querySelector("[data-dcdc-buyers]").dataset.liveOffers==="0"&&!document.querySelector("[data-dcdc-buyers] a[data-affiliate-click]")&&document.querySelector("[data-dcdc-offer-fallback]").textContent===${JSON.stringify(empty)}`));
      reports.push({path,exactOffers:1,tightLimitBlocked:true,staleBlocked:true,mobileHorizontalOverflow:false});
    }return reports;
  }finally{await client.send("Page.removeScriptToEvaluateOnNewDocument",{identifier:fixture.identifier});}
}

async function smokeMarketBatteryBuyers(client) {
 const fixtures=JSON.parse(await readFile("tests/fixtures/market-battery-calculator-offers.json","utf8"));
 const reports=[];
 for(const [market,path,currency] of [["sk","/sk/kalkulacky/kapacita-baterie/","EUR"],["pl","/pl/kalkulatory/pojemnosc-akumulatora/","EUR"],["hu","/hu/kalkulatorok/akkumulator-kapacitas/","EUR"]]){
  await client.send("Page.addScriptToEvaluateOnNewDocument",{source:`(() => {const prior=window.fetch.bind(window);window.__mpsBatteryFixtureMode="fresh";window.fetch=(input,options)=>{if(String(input)!=="/data/battery-calculator-offers-${market}.json")return prior(input,options);const payload=${JSON.stringify(fixtures[market])};payload.generatedAt=window.__mpsBatteryFixtureMode==="fresh"?new Date().toISOString():"2020-01-01T00:00:00Z";return Promise.resolve({ok:true,json:async()=>payload});};})()`});
  await client.send("Page.navigate",{url:origin+path});
  await waitFor(async()=>await evaluate(client,'document.readyState==="complete" && Boolean(document.querySelector("[data-battery-buyers]"))'));
  assert(await evaluate(client,'document.querySelector("[data-battery-buyers]").hidden && !document.querySelector("[data-battery-buyers] a")'),"no preview links");
  for(const voltage of ["12","24"]){
   await evaluate(client,'(() => {const f=document.querySelector("[data-calculator-form]");f.elements.namedItem("dailyWh").value="300";f.elements.namedItem("autonomyDays").value="2";f.elements.namedItem("systemVoltage").value="'+voltage+'";f.elements.namedItem("batteryType").value="lifepo4";f.dispatchEvent(new Event("input",{bubbles:true}));f.requestSubmit();})()');
   await waitFor(async()=>await evaluate(client,'document.querySelector("[data-battery-buyers]").dataset.buyerFetchState==="shown" && !document.querySelector("[data-battery-offer-list]").hidden'));
   const found=await evaluate(client,'(() => {const p=document.querySelector("[data-battery-buyers]");return {links:[...p.querySelectorAll("a[data-affiliate-click]")].map(a=>({id:a.dataset.productId,merchant:a.dataset.merchant,source:a.dataset.source,href:a.href,text:a.parentElement.textContent,price:a.closest("li").querySelector(".battery-offer-price").textContent})),overflow:document.documentElement.scrollWidth>innerWidth+2};})()');
   assert(found.links.length>=1&&found.links.length<=3&&!found.overflow,"market battery offers "+market+" "+voltage);
   const matching=new Set(fixtures[market].products.filter(p=>p.specs.voltageV===Number(voltage)&&p.priceCurrency===currency).map(p=>p.id));
   assert(found.links.every(p=>matching.has(p.id)&&p.source==="battery-calculator-match"&&p.href.includes("mps_"+market+"_battery")),"wrong market/voltage/placement");
   assert(found.links.every(p=>p.text.includes(voltage+" V LiFePO₄")&&/€|\bEUR\b/.test(p.price)&&!/(?:PLN|zł|HUF|Ft)/.test(p.price)),"wrong display currency");
   if(["pl","hu"].includes(market))assert(found.links.length===(voltage==="12"?1:2)&&found.links.every(p=>{const u=new URL(p.href);return p.merchant==="powerqueen_eu"&&u.origin==="https://www.awin1.com"&&u.searchParams.get("awinmid")==="97025"&&u.searchParams.get("awinaffid")==="3044971"&&u.searchParams.get("clickref")==="mps_"+market+"_battery"&&u.searchParams.get("clickref4")==="placement_battery_calculator";}),market+" must show exact reviewed Power Queen cards and tracked placement");
  }
  await evaluate(client,'(() => {const f=document.querySelector("[data-calculator-form]");f.elements.namedItem("batteryType").value="lead";f.dispatchEvent(new Event("input",{bubbles:true}));f.requestSubmit();})()');
  await waitFor(async()=>await evaluate(client,'!document.querySelector("[data-battery-offer-fallback]").hidden && !document.querySelector("[data-battery-buyers] a")'));
  await evaluate(client,'(() => {const f=document.querySelector("[data-calculator-form]");f.elements.namedItem("batteryType").value="lifepo4";window.__mpsBatteryFixtureMode="stale";f.dispatchEvent(new Event("input",{bubbles:true}));f.requestSubmit();})()');
  await waitFor(async()=>await evaluate(client,'!document.querySelector("[data-battery-offer-fallback]").hidden && !document.querySelector("[data-battery-buyers] a")'));
  await evaluate(client,'(() => {const f=document.querySelector("[data-calculator-form]");f.dispatchEvent(new Event("input",{bubbles:true}));})()');
  assert(await evaluate(client,'document.querySelector("[data-battery-buyers]").hidden && !document.querySelector("[data-battery-buyers] a")'),"stale link after edit");
  reports.push({market,voltages:[12,24],currency,agmBlocked:true,staleBlocked:true});
 }
 return reports;
}
async function smokeBatteryBuyerMatches(client) {
  const path = "/kalkulacky/kapacita-baterie/";
  const fixture = [
    "(() => {",
    " window.__batteryFeedMode='fresh';",
    " const prior=window.fetch.bind(window);",
    " window.fetch=(input,options)=>{",
    "  if(!['/data/products.json','/data/calculator-offers-cz.json'].includes(String(input))) return prior(input,options);",
    "  const at=new Date().toISOString();",
    "  const specs=[['sunstone-slpo12-100n','/lifepo4-baterie-12v-100ah-sunstone-power-slpo12-100n/',100],",
    "    ['sunstone-slpo12-200n','/lifepo4-baterie-12v-200ah-slpo12-200n-hc200a-sunstone-power/',200]];",
    "  const products=specs.map(([suffix,path,ah])=>{",
    "   const productUrl='https://www.vselektro.eu'+path;",
    "   const url=new URL('https://ehub.cz/system/scripts/click.php?a_aid=f34c86c8&a_bid=f897865f');",
    "   url.searchParams.set('desturl',productUrl);",
    "   return {id:'vselektro:'+suffix,name:'Sunstone '+ah+'Ah',merchant:'vselektro',",
    "    category:'battery',available:window.__batteryFeedMode==='fresh',",
    "    staleSource:false,verifiedAt:'2026-10-13',offerObservedAt:at,",
    "    priceCzk:9999,priceCurrency:'CZK',productUrl,affiliateUrl:url.href,",
    "    specs:{voltageV:12,batteryType:'lifepo4',capacityAh:ah,bmsContinuousCurrentA:ah}};",
    "  });",
    "  return Promise.resolve({ok:true,json:async()=>({schemaVersion:1,generatedAt:at,sources:{vselektro:{status:'ok'}},products})});",
    " };",
    "})();",
  ].join("\n");
  await client.send("Page.addScriptToEvaluateOnNewDocument", { source: fixture });
  await client.send("Page.navigate", { url: origin + path });
  await waitFor(async () => await evaluate(client,
    'document.readyState === "complete" && Boolean(document.querySelector("[data-calculator-intent=battery-capacity] [data-calculator-form]"))'));
  const before = await evaluate(client, '(() => { const p=document.querySelector("[data-battery-buyers]"); return {hidden:p.hidden,links:p.querySelectorAll("a[data-affiliate-click]").length,overflow:document.documentElement.scrollWidth>innerWidth+2}; })()');
  assert(before.hidden && before.links === 0 && !before.overflow,
    "preview cannot expose buyer links or overflow");

  await evaluate(client, '(() => { const f=document.querySelector("[data-calculator-form]"); const wh=f.elements.namedItem("dailyWh"); wh.value="300"; wh.dispatchEvent(new Event("input",{bubbles:true})); f.elements.namedItem("systemVoltage").value="12"; f.requestSubmit(); })()');
  try {
    await waitFor(async () => await evaluate(client,
      '(() => { const p=document.querySelector("[data-battery-buyers]"); const f=p.querySelector("[data-battery-offer-fallback]"); return !p.hidden && (f.hidden || !f.textContent.startsWith("Ověřujeme")); })()'));
  } catch {
    const details = await evaluate(client,'(() => {const p=document.querySelector("[data-battery-buyers]");return {state:p.dataset.buyerFetchState,hidden:p.hidden,text:p.querySelector("[data-battery-offer-fallback]").textContent,battery:document.querySelector("[data-result-battery-ah]").textContent};})()');
    throw new Error("BATTERY_BUYER_SMOKE_TIMEOUT:"+JSON.stringify(details));
  }
  const shown = await evaluate(client, '(() => { const p=document.querySelector("[data-battery-buyers]"); return {links:[...p.querySelectorAll("a[data-affiliate-click]")].map(a=>({id:a.dataset.productId,source:a.dataset.source,merchant:a.dataset.merchant,href:a.href,expiry:Number(a.dataset.offerExpiresAt)})),capacity:document.querySelector("[data-result-battery-ah]").textContent,fallbackHidden:p.querySelector("[data-battery-offer-fallback]").hidden,overflow:document.documentElement.scrollWidth>innerWidth+2}; })()');
  assert(shown.capacity === "80 Ah" && shown.links.length === 2 && shown.fallbackHidden && !shown.overflow,
    "300Wh/day for 2 days must show only single >=80Ah approved fresh 12V batteries: " + JSON.stringify(shown));
  for (const item of shown.links) {
    assert(/^vselektro:sunstone-slpo12-(100n|200n)$/.test(item.id));
    assert(item.source === "battery-calculator-match" && item.merchant === "vselektro");
    assert(item.href.startsWith("https://ehub.cz/system/scripts/click.php?") && Number.isFinite(item.expiry));
  }
  // A chemistry change or 24V must never surface 12V LiFePO4 purchase links.
  for (const [key,value] of [["batteryType","lead"],["batteryType","lifepo4"],["systemVoltage","24"]]) {
    await evaluate(client, '(() => { const f=document.querySelector("[data-calculator-form]");const e=f.elements.namedItem("'+key+'");e.value="'+value+'";e.dispatchEvent(new Event("change",{bubbles:true}));if("'+value+'"!=="lifepo4")f.requestSubmit(); })()');
    if (value === "lifepo4") continue;
    await waitFor(async () => await evaluate(client,
      '(() => {const p=document.querySelector("[data-battery-buyers]");return !p.hidden && !p.querySelector("[data-battery-offer-fallback]").hidden && p.querySelectorAll("a[data-affiliate-click]").length===0;})()'));
  }
  await evaluate(client, '(() => {const f=document.querySelector("[data-calculator-form]");const e=f.elements.namedItem("systemVoltage");e.value="12";e.dispatchEvent(new Event("change",{bubbles:true}));window.__batteryFeedMode="stale";f.requestSubmit();})()');
  await waitFor(async () => await evaluate(client,
    '(() => {const p=document.querySelector("[data-battery-buyers]");return !p.hidden && !p.querySelector("[data-battery-offer-fallback]").hidden && p.querySelectorAll("a[data-affiliate-click]").length===0;})()'));
  await evaluate(client, '(() => {const f=document.querySelector("[data-calculator-form]");const e=f.elements.namedItem("dailyWh");e.value="900";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
  const cleared = await evaluate(client, '(() => {const p=document.querySelector("[data-battery-buyers]");return p.hidden && p.querySelectorAll("a[data-affiliate-click]").length===0 && document.querySelector("[data-calculator-result]").hidden;})()');
  assert(cleared,"edited inputs must invalidate previous result and every old purchase link");
  return {route:path,approvedFreshOffers:shown.links.length,agmBlocked:true,voltage24Blocked:true,
    expiredFeedBlocked:true,staleResultCleared:true,mobileHorizontalOverflow:false};
}


function findChrome() {
  const candidates = [process.env.CHROME_BIN, "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"].filter(Boolean);
  for (const candidate of candidates) {
    const result = spawnSync(candidate, ["--version"], { encoding: "utf8" });
    if (result.status === 0) return candidate;
  }
  throw new Error(`PUBLIC_MOBILE_SMOKE_CHROME_NOT_FOUND:${candidates.join(",")}`);
}

function captureDiagnostics(child) {
  let output = "";
  const append = (chunk) => {
    output += String(chunk);
    if (output.length > 12000) output = output.slice(-12000);
  };
  child.stdout?.on("data", append);
  child.stderr?.on("data", append);
  return () => output.trim();
}

async function cleanupProfile(directory) {
  try {
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch (error) {
    console.warn(`Public mobile smoke passed; temporary Chrome profile cleanup was skipped: ${error?.code || error?.message || error}`);
  }
}

async function waitForHttp(url, child, diagnostics, label, attempts = 60) {
  for (let index = 0; index < attempts; index += 1) {
    if (child.exitCode !== null) throw new Error(`PUBLIC_MOBILE_SMOKE_${label}_EXITED:${child.exitCode}:${diagnostics()}`);
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await delay(100);
  }
  throw new Error(`PUBLIC_MOBILE_SMOKE_${label}_TIMEOUT:${url}:${diagnostics()}`);
}

async function waitForDevToolsPort(directory, child, diagnostics, attempts = 120) {
  const path = `${directory}/DevToolsActivePort`;
  for (let index = 0; index < attempts; index += 1) {
    if (child.exitCode !== null) throw new Error(`PUBLIC_MOBILE_SMOKE_CHROME_EXITED:${child.exitCode}:${diagnostics()}`);
    try {
      const [portText] = (await readFile(path, "utf8")).trim().split(/\r?\n/);
      const port = Number(portText);
      if (Number.isInteger(port) && port > 0) return port;
    } catch {}
    await delay(100);
  }
  throw new Error(`PUBLIC_MOBILE_SMOKE_DEVTOOLS_PORT_TIMEOUT:${path}:${diagnostics()}`);
}

async function waitForChromeTarget(port, child, diagnostics, attempts = 80) {
  for (let index = 0; index < attempts; index += 1) {
    if (child.exitCode !== null) throw new Error(`PUBLIC_MOBILE_SMOKE_CHROME_EXITED:${child.exitCode}:${diagnostics()}`);
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (response.ok) {
        const targets = await response.json();
        const target = targets.find((item) => item.type === "page" && item.webSocketDebuggerUrl);
        if (target) return target;
      }
    } catch {}
    await delay(100);
  }
  throw new Error(`PUBLIC_MOBILE_SMOKE_CHROME_TARGET_TIMEOUT:${port}:${diagnostics()}`);
}

async function waitFor(predicate, attempts = 80) {
  for (let index = 0; index < attempts; index += 1) {
    if (await predicate()) return;
    await delay(100);
  }
  throw new Error("PUBLIC_MOBILE_SMOKE_CONDITION_TIMEOUT");
}

async function evaluate(cdp, expression) {
  const response = await cdp.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
  if (response.exceptionDetails) throw new Error(`PUBLIC_MOBILE_SMOKE_EVALUATION_FAILED:${response.exceptionDetails.text || "unknown"}`);
  return response.result?.value;
}

function assert(condition, message) {
  if (!condition) throw new Error(`PUBLIC_MOBILE_SMOKE_ASSERT:${message}`);
}

function waitForExit(child) {
  if (child.exitCode !== null || child.signalCode !== null) return Promise.resolve();
  return new Promise((resolve) => child.once("exit", resolve));
}
