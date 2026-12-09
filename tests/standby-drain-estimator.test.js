import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {calculateStandbyDrain} from "../src/standby-drain-estimator.js";
const input={currentMa:50,days:30,capacityAh:100,startSoc:60,floorSoc:20};
test("standby drain includes sub-50Wh daily loads and distinguishes budget from demand",()=>{
 const r=calculateStandbyDrain(input);
 assert.equal(r.dailyAh,1.2);assert.equal(r.demandAh,36);assert.equal(r.budgetAh,40);assert.equal(r.remainingBudgetAh,4);assert.ok(Math.abs(r.daysToFloor-100/3)<1e-9);assert.equal(r.exceedsBudget,false);
 const low=calculateStandbyDrain({...input,currentMa:10});
 assert.ok(Math.abs(low.demandAh-7.2)<1e-9);
 const high=calculateStandbyDrain({...input,currentMa:100,days:90});
 assert.equal(high.demandAh,216);assert.equal(high.remainingBudgetAh,0);assert.equal(high.exceedsBudget,true);
});
test("reject invalid, zero and inverted inputs",()=>{
 for(const patch of [{currentMa:0},{days:0},{days:1.5},{capacityAh:0},{floorSoc:60},{startSoc:101},{currentMa:NaN},{currentMa:"50"}])assert.equal(calculateStandbyDrain({...input,...patch}),null);
});
test("existing Czech shore guide embeds a separate progressive enhancement form",async()=>{
 const html=await readFile("pruvodce/jak-vybrat-nabijecku-230-v/index.html","utf8");
 assert.match(html,/data-standby-estimator hidden/);assert.match(html,/standby-drain-estimator\.js\?v=20261209-1/);
 for(const key of Object.keys(input))assert.match(html,new RegExp('name="'+key+'"'));
 assert.match(html,/nejméně 50 Wh za den/);assert.match(html,/není doporučený interval kontroly/);
});
