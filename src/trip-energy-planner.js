// Daily net energy ledger, not an hourly SOC simulation or electrical design.
function numeric(value,min,max,step=1){
 if(value==null||String(value).trim()==="")return null;
 const n=Number(value);
 return Number.isFinite(n)&&n>=min&&n<=max&&Math.abs(n/step-Math.round(n/step))<1e-8?n:null;
}
export function planTripEnergy(raw={}){
 const capacityWh=numeric(raw.capacityWh,100,50000),startPct=numeric(raw.startPct,0,100),reservePct=numeric(raw.reservePct,0,100),panelWp=numeric(raw.panelWp,0,5000),efficiency=numeric(raw.efficiency,50,90,5);
 if([capacityWh,startPct,reservePct,panelWp,efficiency].includes(null)||!Array.isArray(raw.days)||raw.days.length<1||raw.days.length>7)return null;
 const reserveWh=capacityWh*reservePct/100;
 let balanceWh=capacityWh*startPct/100,minimumWh=balanceWh,totalUnservedWh=0,totalSpillWh=0;
 const rows=[];
 for(const day of raw.days){
  const loadWh=numeric(day.loadWh,0,20000),sunHours=numeric(day.sunHours,0,8,.5),driveWh=numeric(day.driveWh,0,20000),shoreWh=numeric(day.shoreWh,0,20000);
  if([loadWh,sunHours,driveWh,shoreWh].includes(null))return null;
  const solarWh=panelWp*sunHours*efficiency/100;
  const netWh=solarWh+driveWh+shoreWh-loadWh;
  const rawEnd=balanceWh+netWh,unservedWh=Math.max(0,-rawEnd),spillWh=Math.max(0,rawEnd-capacityWh);
  const endWh=Math.min(capacityWh,Math.max(0,rawEnd));
  rows.push(Object.freeze({startWh:balanceWh,loadWh,solarWh,driveWh,shoreWh,netWh,endWh,endPct:endWh/capacityWh*100,belowReserve:endWh<reserveWh,unservedWh,spillWh}));
  balanceWh=endWh;minimumWh=Math.min(minimumWh,endWh);totalUnservedWh+=unservedWh;totalSpillWh+=spillWh;
 }
 return Object.freeze({capacityWh,reserveWh,minimumWh,minimumPct:minimumWh/capacityWh*100,endWh:balanceWh,endPct:balanceWh/capacityWh*100,totalUnservedWh,totalSpillWh,belowReserve:minimumWh<reserveWh,rows:Object.freeze(rows)});
}

/** Compare isolated, explicitly hypothetical changes using the same daily ledger.
 * No price, SKU, physical installation or hourly energy availability is inferred.
 */
export function compareTripUpgrades(raw={}){
 const baseline=planTripEnergy(raw);
 if(!baseline)return null;
 const meets=p=>!p.belowReserve&&p.totalUnservedWh===0;
 if(meets(baseline))return Object.freeze({baseline,options:Object.freeze([])});
 const options=[];
 const add=(kind,amount,changes)=>{
  const plan=planTripEnergy({...raw,...changes});
  if(!plan)return;
  options.push(Object.freeze({kind,amount,plan,meetsGoal:meets(plan)}));
 };
 if(Number(raw.startPct)<100)add("start",100,{startPct:100});
 for(const pct of [10,20]){
  const days=raw.days.map(day=>({...day,loadWh:Math.ceil(Number(day.loadWh)*(100-pct)/100)}));
  if(days.some((day,i)=>day.loadWh<Number(raw.days[i].loadWh)))add("saving",pct,{days});
 }
 for(const wp of [200,400]){
  if(Number(raw.panelWp)+wp<=5000)add("solar",wp,{panelWp:Number(raw.panelWp)+wp});
 }
 for(const wh of [640,1280]){
  if(Number(raw.capacityWh)+wh<=50000)add("battery",wh,{capacityWh:Number(raw.capacityWh)+wh});
 }
 return Object.freeze({baseline,options:Object.freeze(options)});
}

const SHARE_COPY=Object.freeze({
 cs:{path:"/pruvodce/schema-elektroinstalace-karavanu/",title:"MyPowerSetup – energetický plán cesty",days:"Počet dní",capacity:"Jmenovitá kapacita",start:"Počáteční nabití",reserve:"Požadovaná rezerva",solar:"Solární pole",efficiency:"Účinnost",day:"Den",load:"Spotřeba",sun:"Slunce (ekv. h)",drive:"Jízda",shore:"Kemp",end:"Konec dne",min:"Minimum včetně startu",missing:"Nepokrytá energie",good:"Denní cíl splněn",bad:"Denní cíl nesplněn",warning:"Orientační denní model, nikoli průběh uvnitř dne, předpověď výroby nebo potvrzení bezpečnosti instalace. Vlastní výpočet:"},
 sk:{path:"/sk/sprievodca/schema-elektroinstalacie-karavanu/",title:"MyPowerSetup – energetický plán cesty",days:"Počet dní",capacity:"Menovitá kapacita",start:"Počiatočné nabitie",reserve:"Požadovaná rezerva",solar:"Solárne pole",efficiency:"Účinnosť",day:"Deň",load:"Spotreba",sun:"Slnko (ekv. h)",drive:"Jazda",shore:"Kemp",end:"Koniec dňa",min:"Minimum vrátane štartu",missing:"Nepokrytá energia",good:"Denný cieľ splnený",bad:"Denný cieľ nesplnený",warning:"Orientačný denný model, nie priebeh počas dňa, predpoveď výroby alebo potvrdenie bezpečnosti inštalácie. Vlastný výpočet:"},
 pl:{path:"/pl/poradnik/schemat-instalacji-elektrycznej-kampera/",title:"MyPowerSetup – plan energii w podróży",days:"Liczba dni",capacity:"Pojemność znamionowa",start:"Początkowy stan naładowania",reserve:"Wymagany zapas",solar:"Moc paneli PV",efficiency:"Sprawność",day:"Dzień",load:"Zużycie",sun:"Słońce (równ. h)",drive:"Jazda",shore:"Kemping",end:"Koniec dnia",min:"Minimum wraz ze startem",missing:"Brakująca energia",good:"Cel dobowy spełniony",bad:"Cel dobowy niespełniony",warning:"Orientacyjny model dobowy, nie przebieg w ciągu dnia, prognoza produkcji ani potwierdzenie bezpieczeństwa instalacji. Własne obliczenie:"}
});
export function buildTripShareText(raw,locale){
 const c=Object.hasOwn(SHARE_COPY,locale)?SHARE_COPY[locale]:null,p=planTripEnergy(raw);
 if(!c||!p)return null;
 const n=new Intl.NumberFormat(locale,{maximumFractionDigits:2}),v=(x,u)=>n.format(Number(x))+" "+u;
 return [c.title,c.days+": "+p.rows.length,c.capacity+": "+v(p.capacityWh,"Wh"),c.start+": "+v(raw.startPct,"%"),c.reserve+": "+v(raw.reservePct,"%"),c.solar+": "+v(raw.panelWp,"Wp"),c.efficiency+": "+v(raw.efficiency,"%"),"",
 ...p.rows.map((row,i)=>[c.day+" "+(i+1),c.load+": "+v(row.loadWh,"Wh"),c.sun+": "+n.format(Number(raw.days[i].sunHours)),c.drive+": "+v(row.driveWh,"Wh"),c.shore+": "+v(row.shoreWh,"Wh"),c.end+": "+v(row.endPct,"%")].join(" | ")),
 "",c.min+": "+v(p.minimumPct,"%"),c.missing+": "+v(p.totalUnservedWh,"Wh"),p.belowReserve||p.totalUnservedWh>0?c.bad:c.good,"",c.warning,"https://mypowersetup.com"+c.path+"#trip-planner"].join("\n");
}

/** Fixed editorial examples, not user state, product recommendations or forecasts. */
export function tripEditorialExample(id){
 if(["family-three-days","remote-cloudy","comfort-no-charge"].includes(id)){
  const family=id==="family-three-days",comfort=id==="comfort-no-charge";
  return {capacityWh:comfort?5120:2560,startPct:100,reservePct:20,panelWp:family?400:0,efficiency:75,
   days:Array.from({length:family||comfort?3:2},(_,i)=>({loadWh:family?875:comfort?1395:1050,sunHours:family?1:0,driveWh:family&&i===1?600:0,shoreWh:0}))};
 }
 if(["winter-no-charge","winter-low-sun","winter-drive"].includes(id)){
  const solar=id==="winter-low-sun";
  return {capacityWh:2560,startPct:100,reservePct:20,panelWp:solar?400:0,efficiency:75,
   days:Array.from({length:2},(_,i)=>({loadWh:1050,sunHours:solar?.5:0,driveWh:id==="winter-drive"&&i===1?600:0,shoreWh:0}))};
 }
 if(!["weekend-no-charge","weekend-solar"].includes(id))return null;
 const solar=id==="weekend-solar";
 return {capacityWh:1280,startPct:100,reservePct:20,panelWp:solar?200:0,efficiency:75,
 days:Array.from({length:2},()=>({loadWh:550,sunHours:solar?2:0,driveWh:0,shoreWh:0}))};
}
export function readTripEditorialExample(search){
 const p=new URLSearchParams(search);
 if(p.getAll("trip_example").length!==1)return null;
 const id=p.get("trip_example");
 return tripEditorialExample(id)?id:null;
}
