// Presentation only; callers pass already eligible offers. No electrical gate,
// affiliate URL or timing calculation lives here. Exact feed SKU photos 2026-11-29.
const PHOTOS=Object.freeze({
 "padabo_hu:106299":"https://data.svetkaravanu.cz/data/tmp/102/1/187901_102.jpg?1759387751_1",
 "vselektro:victron-orion-tr-12-12-18-isolated":"https://vselektro.eu/nabijecka-dc-dc-orion-tr-smart-12-12-18a-124331--0-wm0.png",
 "vselektro:victron-orion-tr-12-12-30-isolated":"https://vselektro.eu/nabijecka-dc-dc-orion-tr-smart-12-12-30a-32199--0-wm0.png",
 "vselektro:victron-orion-tr-12-12-30-nonisolated":"https://vselektro.eu/nabijecka-dc-dc-orion-tr-smart-12-12-30a-neizolovana-100611--0-wm0.jpg",
 "vselektro:victron-orion-xs-12-12-50-nonisolated":"https://vselektro.eu/nabijecka-dc-dc-orion-xs-smart-12-12-50a-neizolovana-21519--0-wm0.jpg",
 "padabo_sk:26963_28360":"https://data.svetkaravanu.cz/data/tmp/102/7/160247_102.jpg?1704380286_1",
 "padabo_pl:26963_28360":"https://data.svetkaravanu.cz/data/tmp/102/7/160247_102.jpg?1704380286_1",
 "padabo_sk:101357":"https://data.svetkaravanu.cz/data/tmp/102/2/163152_102.jpg?1717083863_1",
 "padabo_pl:101357":"https://data.svetkaravanu.cz/data/tmp/102/2/163152_102.jpg?1717083863_1",
 "padabo_sk:107361":"https://data.svetkaravanu.cz/data/tmp/102/3/191123_102.jpg?1772883027_1",
 "padabo_pl:107361":"https://data.svetkaravanu.cz/data/tmp/102/3/191123_102.jpg?1772883027_1",
 "padabo_sk:107371":"https://data.svetkaravanu.cz/data/tmp/102/9/191149_102.jpg?1772981004_1",
 "padabo_pl:107371":"https://data.svetkaravanu.cz/data/tmp/102/9/191149_102.jpg?1772981004_1"
});
const COPY=Object.freeze({
 hu:{merchant:"Padabo.hu",number:"hu-HU",lowest:"A megjelenített ajánlatok legalacsonyabb ára",output:"Névleges kimeneti áram",voltage:"Bemenet → akkumulátor",needed:"Pótlandó töltés",time:"Ideális minimális menetidő",target:"Célként megadott menetidő",fit:"A cél az ideális modellben elérhető",slow:"A cél hosszabb menetidőt igényel",note:"Az ideális becslés nem kompatibilitási igazolás. Ellenőrizd a tényleges bemeneti áramot, a generátort, BMS-t, töltési profilt, földelést, vezetékeket és biztosítékokat. Partnerlink."},
 cs:{merchant:"VSelektro.eu",number:"cs-CZ",lowest:"Nejnižší cena ze zobrazených",output:"Výstupní proud",voltage:"Vstup → baterie",needed:"Doplnit do baterie",time:"Ideální minimum jízdy",target:"Váš cílový čas",fit:"Cíl možný v ideálním modelu",slow:"Cíl vyžaduje delší jízdu",note:"Ideální odhad předpokládá stálý plný proud. Ověřte skutečný vstupní proud, alternátor, BMS, nabíjecí profil, uzemnění, kabely a jištění. Affiliate odkaz."},
 sk:{merchant:"Padabo.sk",number:"sk-SK",lowest:"Najnižšia cena zo zobrazených",output:"Výstupný prúd",voltage:"Vstup → batéria",needed:"Doplniť do batérie",time:"Ideálne minimum jazdy",target:"Váš cieľový čas",fit:"Cieľ možný v ideálnom modeli",slow:"Cieľ vyžaduje dlhšiu jazdu",note:"Ideálny odhad predpokladá stály plný prúd. Overte skutočný vstupný prúd, alternátor, BMS, nabíjací profil, uzemnenie, káble a istenie. Affiliate odkaz."},
 pl:{merchant:"Padabo.pl",number:"pl-PL",lowest:"Najniższa cena spośród pokazanych",output:"Prąd wyjściowy",voltage:"Wejście → akumulator",needed:"Do uzupełnienia",time:"Idealny minimalny czas jazdy",target:"Twój czas docelowy",fit:"Cel możliwy w idealnym modelu",slow:"Cel wymaga dłuższej jazdy",note:"Idealne oszacowanie zakłada stały pełny prąd. Sprawdź rzeczywisty prąd wejściowy, alternator, BMS, profil ładowania, uziemienie, przewody i zabezpieczenia. Link afiliacyjny."}
});
export function appendDcdcPhoto(item,offer){
 const url=Object.hasOwn(PHOTOS,offer.id)?PHOTOS[offer.id]:null;
 if(!url)return;
 const img=item.ownerDocument.createElement("img");
 img.className="dcdc-product-photo";img.width=112;img.height=112;img.loading="lazy";img.decoding="async";img.referrerPolicy="no-referrer";img.alt=offer.name;
 img.addEventListener("error",()=>img.remove(),{once:true});item.append(img);img.src=url;
}
export function appendDcdcFacts(item,{locale,offer,result,amps,input,output,hours,meets,lowest,showLowest}){
 const c=COPY[locale],n=new Intl.NumberFormat(c.number,{maximumFractionDigits:2}),doc=item.ownerDocument;
 const add=(parent,tag,value,cls)=>{const el=doc.createElement(tag);el.textContent=value;if(cls)el.className=cls;parent.append(el);return el;};
 add(item,"small",offer.merchant==="butler_technik"?"Butler Technik":c.merchant,"dcdc-product-merchant");
 if(showLowest&&offer.priceCzk===lowest)add(item,"small",c.lowest,"dcdc-product-lowest");
 add(item,"strong",meets?c.fit:c.slow,"dcdc-product-status "+(meets?"dcdc-product-ideal":"dcdc-product-slow"));
 const facts=doc.createElement("dl");facts.className="dcdc-product-facts";
 const metric=(label,value)=>{const e=doc.createElement("div");add(e,"dt",label);add(e,"dd",value);facts.append(e);};
 metric(c.output,n.format(amps)+" A");
 metric(c.voltage,input+" → "+output+" V");
 metric(c.needed,n.format(result.batteryCapacityAh*result.replenishPercent/100)+" Ah");
 metric(c.time,"≥ "+n.format(hours)+" h");
 metric(c.target,n.format(result.targetDriveHours)+" h");
 item.append(facts);add(item,"small",c.note,"dcdc-product-note");
}
