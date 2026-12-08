// Reuse the Core editorial RSS pattern; explicit locale allowlists, no synthetic publication dates.
export const editorialFeeds = Object.freeze({
  "cs": {
    "path": "/feed.xml",
    "hub": "/pruvodce/",
    "language": "cs-CZ",
    "title": "MyPowerSetup – průvodci energií v karavanu",
    "description": "Praktické výpočty a průvodce pro baterie, solární panely a dobíjení v karavanu. Kurátorovaný přehled stávajících článků."
  },
  "sk": {
    "path": "/sk/feed.xml",
    "hub": "/sk/sprievodca/",
    "language": "sk-SK",
    "title": "MyPowerSetup – elektrina v karavane",
    "description": "Praktické výpočty a návody pre batérie, solárne panely a dobíjanie v karavane. Výber existujúcich článkov."
  },
  "pl": {
    "path": "/pl/feed.xml",
    "hub": "/pl/poradnik/",
    "language": "pl-PL",
    "title": "MyPowerSetup – prąd w kamperze",
    "description": "Praktyczne obliczenia i poradniki o akumulatorach, panelach i ładowaniu w kamperze. Wybór istniejących artykułów."
  }
});
export const localizedEntries = Object.freeze({
  "cs": [
    {
      "route": "/pruvodce/kapacita-baterie-do-karavanu/",
      "title": "Baterie do karavanu: kolik Ah a jakou LiFePO4 vybrat?",
      "description": "Spočítejte potřebnou kapacitu baterie do karavanu a zjistěte, zda dává smysl 100, 150 nebo 200 Ah LiFePO4. BMS, zima, nabíjení a kompatibilita."
    },
    {
      "route": "/pruvodce/lifepo4-100ah-nebo-200ah-karavan/",
      "title": "LiFePO₄ 100 vs. 200 Ah do karavanu | MyPowerSetup",
      "description": "LiFePO4 100 vs. 200 Ah do karavanu: reálná využitelná energie, orientační výdrž lednice, omezení BMS, rozměry, hmotnost a kdy se vyplatí větší baterie."
    },
    {
      "route": "/pruvodce/lifepo4-baterie-zima-karavan/",
      "title": "LiFePO4 v zimě v karavanu: nabíjení, BMS a vyhřívání",
      "description": "LiFePO4 baterie v karavanu v zimě: kdy se nesmí nabíjet, jak hlídat BMS, MPPT a DC-DC, kdy pomůže vyhřívání a kolik energie může spotřebovat."
    },
    {
      "route": "/pruvodce/kolik-w-solarnich-panelu/",
      "title": "Solární panel na karavan: kolik W a jakou sadu?",
      "description": "Spočítejte, kolik W solárních panelů potřebujete na karavan, a vyberte správnou sadu: panel, MPPT, kabeláž a baterii podle reálné spotřeby."
    },
    {
      "route": "/pruvodce/jak-vybrat-mppt-regulator/",
      "title": "MPPT regulátor pro karavan: 20, 30 nebo 40 A?",
      "description": "Jak vybrat MPPT regulátor pro karavan: 20, 30 nebo 40 A podle výkonu panelů a 12/24 V. Ověřte Voc, Isc, rezervu a profil baterie."
    },
    {
      "route": "/pruvodce/jak-vybrat-dc-dc-nabijecku/",
      "title": "DC–DC nabíječka do karavanu: 20, 30 nebo 50 A?",
      "description": "Jak vybrat DC–DC nabíječku 20, 30 nebo 50 A do karavanu. LiFePO4, chytrý alternátor, 12/24 V, vstupní proud, kabeláž a pojistky."
    },
    {
      "route": "/pruvodce/jak-vybrat-nabijecku-230-v/",
      "title": "Nabíječka 230 V do karavanu: 10, 20 nebo 30 A?",
      "description": "Jak vybrat 10, 20 nebo 30A nabíječku 230 V do karavanu podle baterie, LiFePO4/AGM, BMS, času na přípojce, kabeláže a výkonu kempu."
    },
    {
      "route": "/pruvodce/jak-velky-menic-do-karavanu/",
      "title": "Měnič do karavanu: 300, 1000 nebo 2000 W?",
      "description": "Jak vybrat měnič do karavanu: 300, 1000 nebo 2000 W podle souběhu spotřebičů, rozběhové špičky, baterie, BMS a 12/24 V systému."
    },
    {
      "route": "/pruvodce/spotreba-kompresorove-lednice/",
      "title": "Spotřeba kompresorové lednice v karavanu za den",
      "description": "Spotřeba kompresorové lednice 12 V v karavanu: výdrž 100/200 Ah LiFePO₄ a AGM, solární panel 200–400 Wp, měření a kalkulačka."
    },
    {
      "route": "/pruvodce/schema-elektroinstalace-karavanu/",
      "title": "Schéma elektroinstalace karavanu: solár, alternátor a 230 V",
      "description": "Schéma elektroinstalace karavanu 12/24 V: tři nabíjecí větve, výpočet baterie, soláru a měniče, BMS, bezpečnost a modelové sestavy."
    },
    {
      "route": "/pruvodce/modelove-sestavy/vikend-v-karavanu/",
      "title": "Elektřina do karavanu na víkend: baterie a solár | MyPowerSetup",
      "description": "Modelová spotřeba elektřiny pro víkend v karavanu: lednice, světla, telefony a voda. Spočítejte baterii a solár z předvyplněného scénáře."
    },
    {
      "route": "/pruvodce/modelove-sestavy/zimni-karavan-spotreba/",
      "title": "Zimní karavan bez přípojky: spotřeba topení a baterie | MyPowerSetup",
      "description": "Dvě zimní noci bez přípojky s palivovým topením a běžnými spotřebiči. Model počítá elektrický odběr ventilátoru a řízení, nikoli vytápění elektřinou. 1050 Wh/den, 130 Ah (24 V), 1100 Wp."
    },
    {
      "route": "/pruvodce/modelove-sestavy/rodinna-dovolena/",
      "title": "Elektřina pro rodinnou dovolenou v karavanu",
      "description": "Model 875 Wh denně, výběr baterie, solární dobíjení a třídenní bilance."
    },
    {
      "route": "/pruvodce/modelove-sestavy/prace-z-karavanu/",
      "title": "Práce z karavanu: spotřeba notebooku, baterie a solár",
      "description": "USB-C nebo měnič, spotřeba notebooku, internet a dvoudenní energetický plán."
    },
    {
      "route": "/pruvodce/modelove-sestavy/vyssi-komfort-karavan/",
      "title": "Kávovar a notebook v karavanu: baterie, solár a měnič",
      "description": "Model 1395 Wh denně, výběr měniče, 12/24 V a tři dny mimo přípojku."
    }
  ],
  "sk": [
    {
      "route": "/sk/sprievodca/kapacita-baterie-do-karavanu/",
      "title": "Kapacita batérie do karavanu",
      "description": "Výpočet kapacity batérie podľa dennej spotreby."
    },
    {
      "route": "/sk/sprievodca/kolko-w-solarnych-panelov/",
      "title": "Koľko W solárnych panelov do karavanu?",
      "description": "Výkon panelov podľa spotreby a podmienok dobíjania."
    },
    {
      "route": "/sk/sprievodca/elektrina-v-karavane-na-vikend/",
      "title": "Elektrina v karavane na víkend",
      "description": "Model spotreby, batéria a solár na víkend."
    },
    {
      "route": "/sk/sprievodca/elektrina-rodinna-dovolenka-karavan/",
      "title": "Elektrina na rodinnú dovolenku v karavane",
      "description": "Model 875 Wh denne, kapacita batérie a možnosti dobíjania."
    },
    {
      "route": "/sk/sprievodca/praca-z-karavanu-elektrina/",
      "title": "Práca z karavanu: elektrina pre notebook",
      "description": "Model spotreby notebooku, USB-C, menič a solár."
    },
    {
      "route": "/sk/sprievodca/vyssi-komfort-karavan/",
      "title": "Kávovar a notebook v karavane",
      "description": "Výkon meniča, kapacita batérie a vyšší komfort."
    },
    {
      "route": "/sk/sprievodca/zimny-karavan-spotreba/",
      "title": "Zimný karavan: spotreba kúrenia a batérie",
      "description": "Dva dni bez prípojky s palivovým kúrením, batéria a solár."
    }
  ],
  "pl": [
    {
      "route": "/pl/poradnik/pojemnosc-akumulatora-do-kampera/",
      "title": "Pojemność akumulatora do kampera",
      "description": "Obliczenie pojemności akumulatora według zużycia energii."
    },
    {
      "route": "/pl/poradnik/ile-wat-paneli-solarnych-do-kampera/",
      "title": "Ile watów paneli solarnych do kampera?",
      "description": "Dobór mocy paneli według zużycia i warunków ładowania."
    },
    {
      "route": "/pl/poradnik/zasilanie-kampera-na-weekend/",
      "title": "Zasilanie kampera na weekend",
      "description": "Model zużycia, akumulator i panele na weekend."
    },
    {
      "route": "/pl/poradnik/zasilanie-kampera-rodzinny-urlop/",
      "title": "Zasilanie kampera na rodzinny urlop",
      "description": "Model 875 Wh na dobę, pojemność akumulatora i ładowanie."
    },
    {
      "route": "/pl/poradnik/praca-z-kampera-zasilanie-laptopa/",
      "title": "Praca z kampera: zasilanie laptopa",
      "description": "Zużycie laptopa, USB-C, przetwornica i panele."
    },
    {
      "route": "/pl/poradnik/zasilanie-kampera-wiekszy-komfort/",
      "title": "Ekspres i laptop w kamperze",
      "description": "Dobór przetwornicy, akumulatora i paneli dla większego komfortu."
    },
    {
      "route": "/pl/poradnik/zasilanie-kampera-zima/",
      "title": "Zasilanie kampera zimą",
      "description": "Dwie doby bez przyłącza, ogrzewanie paliwowe, akumulator i panele."
    }
  ]
});
export const entries = Object.freeze(localizedEntries.cs);
const origin = "https://mypowersetup.com";
export const discoveryFor = (locale = "cs") => { const f=editorialFeeds[locale]; if(!f)throw Error("Invalid feed locale"); return '<link rel="alternate" type="application/rss+xml" href="'+f.path+'" title="'+f.title+'">'; };
export const discovery = discoveryFor();
function xml(value){
 if(typeof value!=="string"||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))throw Error("Unsafe XML text");
 return value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
}
export function generateFeed(items=entries,locale="cs"){
 const f=editorialFeeds[locale];if(!f)throw Error("Invalid feed locale");
 const seen=new Set();
 const parts=items.map(({route,title,description})=>{
  if(!route.startsWith(f.hub)||! /^(?:[a-z0-9-]+\/)+$/.test(route.slice(f.hub.length))||seen.has(route)||!title||!description)throw Error("Invalid feed entry");
  seen.add(route);
  const url=origin+route;
  return '    <item>\n      <title>'+xml(title)+'</title>\n      <link>'+url+'</link>\n      <guid isPermaLink="true">'+url+'</guid>\n      <description>'+xml(description)+'</description>\n    </item>';
 });
 return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>'+xml(f.title)+'</title>\n    <link>'+origin+f.hub+'</link>\n    <atom:link href="'+origin+f.path+'" rel="self" type="application/rss+xml" />\n    <description>'+xml(f.description)+'</description>\n    <language>'+f.language+'</language>\n'+parts.join("\n")+'\n  </channel>\n</rss>\n';
}
