import {planTripEnergy} from "./trip-energy-planner.js?v=20261130-1";
const root=document.querySelector("[data-trip-planner]");
if(root){
 const form=root.querySelector("form"),result=root.querySelector("[data-trip-result]"),error=root.querySelector("[data-trip-error]"),fields=[...form.querySelectorAll("[data-trip-day]")],count=form.elements.namedItem("dayCount");
 const locale=root.dataset.locale;
 const f=new Intl.NumberFormat(locale,{maximumFractionDigits:1}),fmt=(x,u)=>f.format(x)+" "+u;
 const labels={
  cs:{day:"Den",start:"Na začátku",end:"Na konci",solar:"Solár",drive:"Jízda",shore:"Kemp",load:"Spotřeba",net:"Bilance",low:"Pod rezervou",ok:"Nad rezervou nebo na ní",unserved:"Nepokrytá energie",spill:"Nevyužitý přebytek",warning:"V některém dni chybí energie nebo klesáte pod zadanou rezervu.",good:"Na konci všech modelových dnů i na startu zůstáváte alespoň na rezervě. Průběh uvnitř dne model neověřuje."},
  sk:{day:"Deň",start:"Na začiatku",end:"Na konci",solar:"Solár",drive:"Jazda",shore:"Kemp",load:"Spotreba",net:"Bilancia",low:"Pod rezervou",ok:"Nad rezervou alebo na nej",unserved:"Nepokrytá energia",spill:"Nevyužitý prebytok",warning:"V niektorom dni chýba energia alebo klesáte pod zadanú rezervu.",good:"Na konci všetkých modelových dní aj na štarte zostávate aspoň na rezerve. Priebeh vnútri dňa model neoveruje."},
  pl:{day:"Dzień",start:"Na początku",end:"Na końcu",solar:"PV",drive:"Jazda",shore:"Kemping",load:"Zużycie",net:"Bilans",low:"Poniżej rezerwy",ok:"Na poziomie rezerwy lub wyżej",unserved:"Brakująca energia",spill:"Niewykorzystana nadwyżka",warning:"W co najmniej jednym dniu brakuje energii lub stan spada poniżej rezerwy.",good:"Na końcu wszystkich modelowych dni i na starcie pozostaje co najmniej rezerwa. Model nie sprawdza przebiegu w ciągu dnia."}
 }[locale];
 function clear(){result.hidden=true;error.hidden=true;}
 function showDays(){for(let i=0;i<fields.length;i++){fields[i].hidden=i>=Number(count.value);fields[i].disabled=i>=Number(count.value);}clear();}
 function write(key,value){root.querySelector('[data-trip-value="'+key+'"]').textContent=value;}
 function add(parent,tag,value,cls){const node=document.createElement(tag);node.textContent=value;if(cls)node.className=cls;parent.append(node);return node;}
 form.addEventListener("input",clear);form.addEventListener("change",clear);count.addEventListener("change",showDays);
 form.addEventListener("submit",event=>{
  event.preventDefault();clear();const data=Object.fromEntries(new FormData(form));
  const days=Array.from({length:Number(count.value)},(_,i)=>Object.fromEntries(["loadWh","sunHours","driveWh","shoreWh"].map(k=>[k,data[k+"-"+i]])));
  const plan=planTripEnergy({...data,days});if(!plan){error.hidden=false;return;}
  write("end",fmt(plan.endPct,"%"));write("minimum",fmt(plan.minimumPct,"%"));write("unserved",fmt(plan.totalUnservedWh,"Wh"));write("spill",fmt(plan.totalSpillWh,"Wh"));
  const status=root.querySelector("[data-trip-status]");status.textContent=plan.belowReserve||plan.totalUnservedWh>0?labels.warning:labels.good;
  const grid=root.querySelector("[data-trip-days]");grid.replaceChildren();
  for(const [i,row] of plan.rows.entries()){
   const card=document.createElement("div");card.className="trip-day-result";grid.append(card);
   const header=document.createElement("div");header.className="trip-day-head";card.append(header);add(header,"strong",labels.day+" "+(i+1));add(header,"strong",fmt(row.endPct,"%"));
   const meter=document.createElement("meter");meter.min=0;meter.max=100;meter.value=row.endPct;meter.setAttribute("aria-label",labels.day+" "+(i+1)+" "+labels.end);card.append(meter);
   add(card,"small",row.belowReserve?labels.low:labels.ok,row.belowReserve?"trip-low":"trip-ok");
   const dl=document.createElement("dl");card.append(dl);
   for(const [k,v] of [[labels.start,row.startWh],[labels.solar,row.solarWh],[labels.drive,row.driveWh],[labels.shore,row.shoreWh],[labels.load,row.loadWh],[labels.net,row.netWh],[labels.end,row.endWh],[labels.unserved,row.unservedWh],[labels.spill,row.spillWh]]){add(dl,"dt",k);add(dl,"dd",fmt(v,"Wh"));}
  }
  result.hidden=false;const heading=root.querySelector("[data-trip-heading]");heading.focus({preventScroll:true});heading.scrollIntoView({block:"start"});
 });
 showDays();form.hidden=false;
}
