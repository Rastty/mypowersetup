import test from "node:test";
import assert from "node:assert/strict";
import {planTripEnergy,compareTripUpgrades,buildTripShareText,tripEditorialExample,readTripEditorialExample} from "../src/trip-energy-planner.js";
const defaults={capacityWh:1280,startPct:80,reservePct:20,panelWp:200,efficiency:75,days:[{loadWh:550,sunHours:2,driveWh:0,shoreWh:0},{loadWh:550,sunHours:1,driveWh:300,shoreWh:0},{loadWh:550,sunHours:4,driveWh:0,shoreWh:600}]};
test("trip ledger caps surplus, preserves daily order and tracks minimum",()=>{const p=planTripEnergy(defaults);assert.deepEqual(p.rows.map(r=>r.endWh),[774,674,1280]);assert.equal(p.totalSpillWh,44);assert.equal(p.minimumWh,674);assert.equal(p.totalUnservedWh,0);assert.equal(p.belowReserve,false);});
test("unserved demand is retained even after later recharge and starting reserve is checked",()=>{const p=planTripEnergy({...defaults,startPct:10,days:[{loadWh:550,sunHours:0,driveWh:0,shoreWh:0},{loadWh:0,sunHours:0,driveWh:0,shoreWh:1280}]});assert.equal(p.totalUnservedWh,422);assert.equal(p.endWh,1280);assert.equal(p.belowReserve,true);assert.equal(p.minimumWh,0);for(const invalid of [{capacityWh:""},{days:[]},{days:Array(8).fill(defaults.days[0])},{efficiency:95}])assert.equal(planTripEnergy({...defaults,...invalid}),null);});

test("an adequate trip does not push an unnecessary hardware upgrade",()=>{
 const c=compareTripUpgrades(defaults);assert.equal(c.options.length,0);assert.equal(c.baseline.belowReserve,false);
});
test("isolated upgrades respect the daily model and do not imply solar helps without sunlight",()=>{
 const raw={...defaults,days:[{loadWh:700,sunHours:0,driveWh:0,shoreWh:0},{loadWh:700,sunHours:0,driveWh:0,shoreWh:0}]};
 const c=compareTripUpgrades(raw);
 assert.equal(c.baseline.totalUnservedWh,376);
 const solar=c.options.find(x=>x.kind==="solar");assert.equal(solar.plan.totalUnservedWh,376);assert.equal(solar.meetsGoal,false);
 const battery=c.options.find(x=>x.kind==="battery"&&x.amount===1280);assert.equal(battery.plan.minimumWh,648);assert.equal(battery.meetsGoal,true);
 const start=c.options.find(x=>x.kind==="start");assert.equal(start.plan.totalUnservedWh,120);assert.equal(start.meetsGoal,false);
 assert.equal(raw.capacityWh,1280);assert.equal(raw.days[0].loadWh,700);
});
test("start below reserve cannot be cured by solar alone; invalid and bounded inputs remain safe",()=>{
 const c=compareTripUpgrades({...defaults,startPct:10,panelWp:4900,capacityWh:49800});
 assert.ok(c.options.every(x=>!["solar","battery"].includes(x.kind)));
 assert.equal(compareTripUpgrades({...defaults,capacityWh:""}),null);
 const low=compareTripUpgrades({...defaults,startPct:10});
 assert.ok(low.options.filter(x=>x.kind==="solar").every(x=>!x.meetsGoal));
});

test("trip sharing includes real daily inputs, recalculated output, limitations and only fixed local URLs",()=>{
 for(const [locale,path] of [["cs","/pruvodce/schema-elektroinstalace-karavanu/"],["sk","/sk/sprievodca/schema-elektroinstalacie-karavanu/"],["pl","/pl/poradnik/schemat-instalacji-elektrycznej-kampera/"]]){
  const text=buildTripShareText({...defaults,secret:"not shared",url:"https://evil.example"},locale);
  assert.ok(text.endsWith("https://mypowersetup.com"+path+"#trip-planner"));
  assert.match(text,/550 Wh/);assert.match(text,/674|52[,.]66/);
  assert.doesNotMatch(text,/not shared|evil.example|utm_|affiliate/);
 }
 assert.equal(buildTripShareText({...defaults,capacityWh:0},"cs"),null);
 assert.equal(buildTripShareText(defaults,"hu"),null);
 const low=buildTripShareText({...defaults,days:[{loadWh:2000,sunHours:0,driveWh:0,shoreWh:0}]},"cs");
 assert.match(low,/976 Wh/);assert.match(low,/Denní cíl nesplněn/);
});

test("fixed weekend examples reproduce the editorial comparison and never accept arbitrary electrical values",()=>{
 const none=planTripEnergy(tripEditorialExample("weekend-no-charge"));
 const solar=planTripEnergy(tripEditorialExample("weekend-solar"));
 assert.equal(none.endWh,180);assert.equal(none.belowReserve,true);
 assert.equal(solar.endWh,780);assert.equal(solar.belowReserve,false);
 assert.equal(readTripEditorialExample("?trip_example=weekend-solar&utm_source=solar-expert"),"weekend-solar");
 assert.equal(readTripEditorialExample("?trip_example=weekend-solar&trip_example=weekend-no-charge"),null);
 assert.equal(readTripEditorialExample("?trip_example=unknown"),null);
 assert.equal(tripEditorialExample("__proto__"),null);
 const fresh=tripEditorialExample("weekend-solar");fresh.days[0].loadWh=0;
 assert.equal(tripEditorialExample("weekend-solar").days[0].loadWh,550);
});

test("winter editorial scenarios match the existing guide and expose only known editable presets",()=>{
 for(const [id,endWh,below] of [["winter-no-charge",460,true],["winter-low-sun",760,false],["winter-drive",1060,false]]){
  const raw=tripEditorialExample(id),plan=planTripEnergy(raw);
  assert.equal(raw.capacityWh,2560);assert.equal(raw.days.length,2);
  assert.ok(raw.days.every(d=>d.loadWh===1050));assert.equal(plan.endWh,endWh);
  assert.equal(plan.belowReserve,below);assert.equal(plan.reserveWh,512);
  assert.equal(readTripEditorialExample("?trip_example="+id),id);
  assert.equal(readTripEditorialExample("?trip_example="+id+"&trip_example="+id),null);
 }
 const drive=tripEditorialExample("winter-drive");assert.equal(drive.days[0].driveWh,0);assert.equal(drive.days[1].driveWh,600);
});

test("family, remote work and comfort examples reproduce guide assumptions and stay editable",()=>{
 for(const [id,capacity,days,load,end,below] of [["family-three-days",2560,3,875,1435,false],["remote-cloudy",2560,2,1050,460,true],["comfort-no-charge",5120,3,1395,935,true]]){
  const raw=tripEditorialExample(id),plan=planTripEnergy(raw);
  assert.equal(raw.capacityWh,capacity);assert.equal(raw.days.length,days);assert.ok(raw.days.every(d=>d.loadWh===load));assert.equal(plan.endWh,end);assert.equal(plan.belowReserve,below);assert.equal(readTripEditorialExample("?trip_example="+id),id);assert.equal(readTripEditorialExample("?trip_example="+id+"&trip_example="+id),null);
 }
});
