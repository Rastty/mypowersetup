import {compareTripUpgrades,buildTripShareText,tripEditorialExample,readTripEditorialExample} from "./trip-energy-planner.js?v=20261208-winter1-scenarios2";
import {copyText} from "./share.js?v=20260822-url1";
import {buildTripSizingUrl} from "./calculator-handoff.js?v=20261208-trip1";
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
 const upgradeLabels={
  cs:{title:"Co změnit, aby energie stačila?",good:"V tomto denním modelu není nutný nákup další kapacity. Ověřte ještě průběh uvnitř dne a elektrické limity.",intro:"Porovnáváme vždy jedinou změnu, ostatní vstupy ponecháváme. U větší baterie předpokládáme stejné počáteční procento nabití. Nejde o ceny, doporučení konkrétního výrobku ani potvrzení kompatibility.",start:"Start s plnou baterií",saving:"Snížit denní spotřebu o",solar:"Přidat panely",battery:"Zvětšit jmenovitou kapacitu",yes:"Denní cíl splněn",no:"Denní cíl nesplněn",min:"Minimum včetně startu",missing:"Nepokrytá energie",solarLink:"Ověřit dimenzování soláru →",batteryLink:"Ověřit velikost baterie →",none:"Žádná z těchto jednotlivých změn nestačí. Zkuste upravit více vstupů nebo naplánovat další dobíjení."},
  sk:{title:"Čo zmeniť, aby energia stačila?",good:"V tomto dennom modeli nie je nutný nákup ďalšej kapacity. Overte ešte priebeh počas dňa a elektrické limity.",intro:"Porovnávame vždy jedinú zmenu, ostatné vstupy ponechávame. Pri väčšej batérii predpokladáme rovnaké počiatočné percento nabitia. Nejde o ceny, odporúčanie konkrétneho výrobku ani potvrdenie kompatibility.",start:"Štart s plnou batériou",saving:"Znížiť dennú spotrebu o",solar:"Pridať panely",battery:"Zväčšiť menovitú kapacitu",yes:"Denný cieľ splnený",no:"Denný cieľ nesplnený",min:"Minimum vrátane štartu",missing:"Nepokrytá energia",solarLink:"Overiť dimenzovanie soláru →",batteryLink:"Overiť veľkosť batérie →",none:"Žiadna z týchto jednotlivých zmien nestačí. Skúste upraviť viac vstupov alebo naplánovať ďalšie nabíjanie."},
  pl:{title:"Co zmienić, aby wystarczyło energii?",good:"W tym modelu dobowym nie trzeba kupować dodatkowej pojemności. Sprawdź jeszcze przebieg w ciągu dnia i limity elektryczne.",intro:"Porównujemy zawsze jedną zmianę, pozostałe dane bez zmian. Przy większym akumulatorze zakładamy ten sam początkowy procent naładowania. To nie są ceny, rekomendacje konkretnych produktów ani potwierdzenie zgodności.",start:"Start z pełnym akumulatorem",saving:"Zmniejszyć dzienne zużycie o",solar:"Dodać panele",battery:"Zwiększyć pojemność znamionową",yes:"Cel dobowy spełniony",no:"Cel dobowy niespełniony",min:"Minimum wraz ze startem",missing:"Brakująca energia",solarLink:"Sprawdź dobór paneli →",batteryLink:"Sprawdź pojemność akumulatora →",none:"Żadna z tych pojedynczych zmian nie wystarcza. Zmień kilka danych lub zaplanuj dodatkowe ładowanie."}
 }[locale];
 const sizingLabels={
  cs:{total:"Nový celkový rozměr",transfer:"Do kalkulačky převezmeme nejvyšší denní spotřebu",next:"Nový výpočet, nikoli potvrzení kompatibility."},
  sk:{total:"Nová celková veľkosť",transfer:"Do kalkulačky prevezmeme najvyššiu dennú spotrebu",next:"Nový výpočet, nie potvrdenie kompatibility."},
  pl:{total:"Nowa wartość całkowita",transfer:"Do kalkulatora przeniesiemy najwyższe dobowe zużycie",next:"Nowe obliczenie, nie potwierdzenie zgodności."}
 }[locale];
 function renderUpgrades(comparison, data){
  const area=root.querySelector("[data-trip-upgrades]"), t=upgradeLabels;
  area.replaceChildren();
  add(area,"h4",t.title);
  if(!comparison.baseline.belowReserve&&comparison.baseline.totalUnservedWh===0){add(area,"p",t.good);return;}
  add(area,"p",t.intro);
  const grid=add(area,"div","","trip-upgrade-grid");
  for(const option of comparison.options){
   const {kind,amount,plan,meetsGoal}=option;
   const card=add(grid,"article","","trip-day-result");
   const name=kind==="start"?t.start:kind==="saving"?t.saving+" "+fmt(amount,"%"):t[kind]+" +"+fmt(amount,kind==="solar"?"Wp":"Wh");
   add(card,"h5",name);
   add(card,"p",meetsGoal?t.yes:t.no,meetsGoal?"trip-ok":"trip-low");
   const dl=add(card,"dl","");
   for(const [key,value] of [[t.min,fmt(plan.minimumPct,"%")],[t.missing,fmt(plan.totalUnservedWh,"Wh")]]){add(dl,"dt",key);add(dl,"dd",value);}
   if(kind==="battery"||kind==="solar"){
    const total=kind==="battery"?plan.capacityWh:Number(data.panelWp)+amount;
    add(dl,"dt",sizingLabels.total);add(dl,"dd",fmt(total,kind==="battery"?"Wh":"Wp"));
    const href=meetsGoal?buildTripSizingUrl({locale,kind,rows:plan.rows}):null;
    if(href){
     const peak=Math.ceil(Math.max(...plan.rows.map(row=>row.loadWh))/10)*10;
     add(card,"small",sizingLabels.transfer+": "+fmt(peak,"Wh")+". "+sizingLabels.next);
     const link=add(card,"a",t[kind+"Link"],"trip-upgrade-link");link.href=href;
    }
   }
  }
  if(!comparison.options.some(option=>option.meetsGoal))add(area,"p",t.none);
 }
 const shareCopy={
 cs:{copy:"Zkopírovat výsledek a odkaz",done:"Výsledek zkopírován. Můžete jej vložit do zprávy nebo diskuse.",fallback:"Automatické kopírování se nezdařilo. Zkopírujte označený text ručně.",hint:"Sdílíte jen modelové energetické údaje a odkaz, nikoli osobní údaje."},
 sk:{copy:"Skopírovať výsledok a odkaz",done:"Výsledok skopírovaný. Môžete ho vložiť do správy alebo diskusie.",fallback:"Automatické kopírovanie zlyhalo. Skopírujte označený text ručne.",hint:"Zdieľate iba modelové energetické údaje a odkaz, nie osobné údaje."},
 pl:{copy:"Kopiuj wynik i link",done:"Wynik skopiowany. Możesz wkleić go do wiadomości lub dyskusji.",fallback:"Kopiowanie automatyczne nie powiodło się. Skopiuj zaznaczony tekst ręcznie.",hint:"Udostępniasz wyłącznie modelowe dane energetyczne i link, nie dane osobowe."}
 }[locale];
 const shareArea=add(result,"section","","trip-share");
 const shareButton=add(shareArea,"button",shareCopy.copy);shareButton.type="button";shareButton.dataset.tripShare="";
 add(shareArea,"small",shareCopy.hint);
 const shareStatus=add(shareArea,"p","");shareStatus.setAttribute("role","status");shareStatus.dataset.tripShareStatus="";
 const shareFallback=add(shareArea,"textarea","");shareFallback.readOnly=true;shareFallback.hidden=true;shareFallback.setAttribute("aria-label",shareCopy.copy);
 let shareText=null;
 function trackTrip(event,params={}){window.MyPowerSetupAnalytics?.track(event,params);}
 shareButton.addEventListener("click",async()=>{
  const text=shareText;if(!text||result.hidden)return;
  trackTrip("trip_share_requested");
  let copied=false;try{copied=await copyText(text);}catch{}
  if(shareText!==text||result.hidden)return;
  shareStatus.textContent=copied?shareCopy.done:shareCopy.fallback;
  shareFallback.hidden=copied;
  if(copied){shareFallback.value="";trackTrip("trip_share_copied");}else{shareFallback.value=text;shareFallback.focus();shareFallback.select();}
 });
 result.addEventListener("click",event=>{
  const link=event.target.closest?.(".trip-upgrade-link");if(!link||result.hidden)return;
  const source=new URL(link.href,location.origin).searchParams.get("mps_from");
  if(["trip-battery","trip-solar"].includes(source))trackTrip("trip_upgrade_continue",{upgrade_kind:source.slice(5)});
 });
 function clear(){result.hidden=true;error.hidden=true;shareText=null;shareStatus.textContent="";shareFallback.hidden=true;shareFallback.value="";}
 function showDays(){for(let i=0;i<fields.length;i++){fields[i].hidden=i>=Number(count.value);fields[i].disabled=i>=Number(count.value);}clear();}
 function write(key,value){root.querySelector('[data-trip-value="'+key+'"]').textContent=value;}
 function add(parent,tag,value,cls){const node=document.createElement(tag);node.textContent=value;if(cls)node.className=cls;parent.append(node);return node;}
 form.addEventListener("input",clear);form.addEventListener("change",clear);count.addEventListener("change",showDays);
 form.addEventListener("submit",event=>{
  event.preventDefault();clear();const data=Object.fromEntries(new FormData(form));
  const days=Array.from({length:Number(count.value)},(_,i)=>Object.fromEntries(["loadWh","sunHours","driveWh","shoreWh"].map(k=>[k,data[k+"-"+i]])));
  const comparison=compareTripUpgrades({...data,days});if(!comparison){error.hidden=false;return;}const plan=comparison.baseline;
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
  renderUpgrades(comparison,data);
  shareText=buildTripShareText({...data,days},locale);
  shareButton.disabled=!shareText;
  trackTrip("trip_calculation_completed",{goal_met:!plan.belowReserve&&plan.totalUnservedWh===0});
  result.hidden=false;const heading=root.querySelector("[data-trip-heading]");heading.focus({preventScroll:true});heading.scrollIntoView({block:"start"});
 });
 const exampleCopy={
  cs:{label:"Načíst modelový příklad",none:"Víkend bez dobíjení",solar:"Víkend: 200 Wp",winterNone:"Zima bez dobíjení",winterSolar:"Zima: 400 Wp, slabé slunce",winterDrive:"Zima: 600 Wh z jízdy 2. den",notice:"Načten modelový příklad: 100 Ah při 12,8 V, 550 Wh denně, dva dny. Upravte hodnoty a potvrďte výpočet. Nejde o předpověď ani ověření instalace.",winterNotice:"Zimní model: 200 Ah při 12,8 V, 1 050 Wh denně, dva dny. Zohledněte skutečnou dostupnou kapacitu a zadejte jen energii, kterou baterie smí přijmout podle výrobce. Nejde o předpověď ani bezpečnostní posouzení. Upravte hodnoty a potvrďte výpočet."},
  sk:{label:"Načítať modelový príklad",none:"Víkend bez dobíjania",solar:"Víkend: 200 Wp",winterNone:"Zima bez dobíjania",winterSolar:"Zima: 400 Wp, slabé slnko",winterDrive:"Zima: 600 Wh z jazdy 2. deň",notice:"Načítaný modelový príklad: 100 Ah pri 12,8 V, 550 Wh denne, dva dni. Upravte hodnoty a potvrďte výpočet. Nejde o predpoveď ani overenie inštalácie.",winterNotice:"Zimný model: 200 Ah pri 12,8 V, 1 050 Wh denne, dva dni. Zohľadnite dostupnú kapacitu a zadajte len energiu, ktorú batéria smie prijať podľa výrobcu. Nejde o predpoveď ani posúdenie bezpečnosti. Upravte hodnoty a potvrďte výpočet."},
  pl:{label:"Wczytaj przykład",none:"Weekend bez ładowania",solar:"Weekend: 200 Wp",winterNone:"Zima bez ładowania",winterSolar:"Zima: 400 Wp, słabe słońce",winterDrive:"Zima: 600 Wh z jazdy w 2. dniu",notice:"Wczytano przykład: 100 Ah przy 12,8 V, 550 Wh dziennie, dwa dni. Zmień wartości i potwierdź obliczenie. To nie prognoza ani potwierdzenie instalacji.",winterNotice:"Model zimowy: 200 Ah przy 12,8 V, 1 050 Wh dziennie, dwa dni. Uwzględnij dostępną pojemność i podaj tylko energię, którą akumulator może przyjąć zgodnie z instrukcją producenta. To nie prognoza ani ocena bezpieczeństwa. Zmień wartości i zatwierdź obliczenie."}
 }[locale];
 const scenarioCopy={"cs":{"family":"Rodina: 3 dny, solár a jízda","remote":"Práce: 2 dny bez dobíjení","comfort":"Komfort: 3 dny bez dobíjení","notice":"Model z průvodce: upravte skutečnou spotřebu, kapacitu a využitelné dobíjení. Potvrďte výpočet. Nejde o předpověď ani ověření instalace."},"sk":{"family":"Rodina: 3 dni, solár a jazda","remote":"Práca: 2 dni bez dobíjania","comfort":"Komfort: 3 dni bez dobíjania","notice":"Model z návodu: upravte spotrebu, kapacitu a využiteľné dobíjanie. Potvrďte výpočet. Nejde o predpoveď ani overenie inštalácie."},"pl":{"family":"Rodzina: 3 doby, panele i jazda","remote":"Praca: 2 doby bez ładowania","comfort":"Komfort: 3 doby bez ładowania","notice":"Model z poradnika: zmień zużycie, pojemność i użyteczną energię ładowania. Zatwierdź obliczenie. To nie prognoza ani potwierdzenie instalacji."}}[locale];
 const examples=document.createElement("fieldset");examples.dataset.tripExamples="";
 add(examples,"legend",exampleCopy.label);
 const controls=add(examples,"div","","trip-fields");
 const exampleNotice=add(examples,"p","");exampleNotice.setAttribute("role","status");
 function loadExample(id){
  const example=tripEditorialExample(id);if(!example)return;
  for(const key of ["capacityWh","startPct","reservePct","panelWp","efficiency"])form.elements.namedItem(key).value=String(example[key]);
  count.value=String(example.days.length);
  for(const [i,day] of example.days.entries())for(const [key,value] of Object.entries(day))form.elements.namedItem(key+"-"+i).value=String(value);
  showDays();exampleNotice.textContent=id.startsWith("winter-")?exampleCopy.winterNotice:id.startsWith("weekend-")?exampleCopy.notice:scenarioCopy.notice;
 }
 for(const [id,label] of [["weekend-no-charge",exampleCopy.none],["weekend-solar",exampleCopy.solar],["winter-no-charge",exampleCopy.winterNone],["winter-low-sun",exampleCopy.winterSolar],["winter-drive",exampleCopy.winterDrive],["family-three-days",scenarioCopy.family],["remote-cloudy",scenarioCopy.remote],["comfort-no-charge",scenarioCopy.comfort]]){
  const button=add(controls,"button",label);button.type="button";button.dataset.tripExample=id;
  button.addEventListener("click",()=>loadExample(id));
 }
 form.prepend(examples);
 const initialExample=readTripEditorialExample(location.search);
 if(initialExample)loadExample(initialExample);else showDays();
 form.hidden=false;
}
