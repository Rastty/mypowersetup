import test from "node:test";
import assert from "node:assert/strict";
import {estimateSolarCharge,compareSolarUpgrades} from "../src/solar-charge-estimator.js";
import {buildCalculatorHandoffUrl,applyCalculatorHandoffPrefill} from "../src/calculator-handoff.js";
const defaults={capacityAh:100,systemVoltage:12,batteryType:"lifepo4",from:50,to:100,panelWp:200,sunHours:4,efficiency:75,dailyWh:550,targetDays:2};
test("solar charge estimator matches article, handles deficit and rounds target upward",()=>{
 const a=estimateSolarCharge(defaults);
 assert.deepEqual([a.missingWh,a.productionWh,a.surplusWh,a.days,a.minimumWp,a.additionalWp],[640,600,50,12.8,290,90]);
 const b=estimateSolarCharge({...defaults,sunHours:2});assert.equal(b.days,null);assert.equal(b.surplusWh,-250);
 assert.equal(estimateSolarCharge({...defaults,dailyWh:600}).days,null);
 const c=estimateSolarCharge({...defaults,systemVoltage:24,capacityAh:200,batteryType:"lead",dailyWh:0});
 assert.equal(c.missingWh,2400);assert.equal(c.minimumWp,400);
 for(const input of [{to:50},{panelWp:205},{sunHours:0},{systemVoltage:36},{dailyWh:""},{efficiency:100}])assert.equal(estimateSolarCharge({...defaults,...input}),null);
 const big=estimateSolarCharge({...defaults,capacityAh:1000,targetDays:.5,sunHours:.5,dailyWh:20000});assert.ok(big.minimumWp>5000);
 for(const [locale,pathname] of [["cs","/kalkulacky/mppt-regulator/"],["sk","/sk/kalkulacky/mppt-regulator/"],["pl","/pl/kalkulatory/regulator-mppt/"]]){
  const href=buildCalculatorHandoffUrl({intent:"solar-sizing",locale,result:{solarWatts:a.minimumWp,systemVoltage:a.systemVoltage},inputs:{batteryType:a.batteryType}});
  const fields={panelWatts:{value:""},systemVoltage:{value:""},batteryType:{value:""}};
  assert.ok(applyCalculatorHandoffPrefill({form:{elements:{namedItem:k=>fields[k]}},intent:"mppt-sizing",locale,pathname,search:new URL(href,"https://mypowersetup.com").search}));
  assert.equal(fields.panelWatts.value,"290");
 }
});

test("upgrade scenarios compare current and extra Wp with conservative daily reduction",()=>{const a=compareSolarUpgrades(defaults);assert.equal(a.maxDailyWh,280);assert.equal(a.reductionWh,270);assert.deepEqual(a.options.map(x=>[x.additionalWp,x.totalWp,x.surplusWh,x.meetsTarget]),[[0,200,50,false],[100,300,350,true],[200,400,650,true],[400,600,1250,true]]);assert.equal(compareSolarUpgrades({...defaults,sunHours:1}).maxDailyWh,null);assert.equal(compareSolarUpgrades({...defaults,panelWp:4900}).options.length,2);assert.equal(compareSolarUpgrades({...defaults,panelWp:400}).reductionWh,0);assert.equal(compareSolarUpgrades({...defaults,to:50}),null);});
