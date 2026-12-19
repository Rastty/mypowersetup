import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { calculateLanding } from "../src/calculator-landing.js";

const page = await readFile(new URL("../kalkulacky/mppt-regulator/index.html", import.meta.url), "utf8");
const helperCode = await readFile(new URL("../src/mppt-array-helper.js", import.meta.url), "utf8");

function transfer(locale, step, values) {
  function node() {
    return { handlers:{}, addEventListener(name,fn){ this.handlers[name]=fn; } };
  }
  const input = Object.fromEntries(
    Object.entries(values).map(([k,value])=>[k,{value:String(value),checkValidity(){return true;}}]),
  );
  const target = Object.assign(node(),{
    step:String(step), value:"400",
    dispatchEvent(evt) { this.dispatched = evt.type; this.handlers[evt.type]?.(); },
    focus(){ this.focused = true; },
  });
  const form = {elements:{namedItem:()=>target}};
  const source = Object.assign(node(),{elements:{namedItem:name=>input[name]}});
  const status = {textContent:""};
  const helper = {hidden:true,querySelector:selector=>selector.includes("form")?source:status};
  const root = {dataset:{calculatorLocale:locale},querySelector:selector=>selector.includes("helper")?helper:form};
  runInNewContext(helperCode,{document:{querySelector:()=>root},Event});
  assert.equal(helper.hidden,false);
  source.handlers.submit({preventDefault(){}});
  return {target,status};
}

test("Czech main panel field accepts a whole-Wp nameplate rating and retains input bounds",()=>{
  const field = page.match(/<input\b[^>]+\bid="panelWatts"[^>]+>/)?.[0];
  assert.ok(field);
  assert.match(field,/min="50" max="5000" step="1"/);
  assert.match(page,/tabulce zaokrouhlujeme dolů na 10 Wp/);
});

test("Czech helper submits exact 465 Wp rather than selecting the rounded boundary value",()=>{
  const {target,status}=transfer("cs",1,{existing:0,count:1,watts:465});
  assert.equal(target.value,"465");
  assert.equal(target.dispatched,"input");
  assert.equal(target.focused,true);
  assert.match(status.textContent,/Přeneseno přesně 465 Wp/);
  const model = value=>calculateLanding("mppt-sizing",{panelWatts:value,systemVoltage:12,batteryType:"lifepo4"},"cs").result.controllerAmps;
  assert.equal(model(465),40);
  assert.equal(model(470),50);
});

test("only the new Czech input changes; older Czech and SK/PL still transfer as before",()=>{
  for (const locale of ["cs","sk","pl"]) {
    const {target}=transfer(locale,10,{existing:0,count:1,watts:465});
    assert.equal(target.value,"470");
  }
  for (const locale of ["sk","pl"]) {
    const {target}=transfer(locale,1,{existing:0,count:1,watts:465});
    assert.equal(target.value,"470");
  }
});

test("Czech array helper preserves exact boundaries and refuses empty or out-of-range totals",()=>{
  for (const [watts,expected] of [[49,"400"],[50,"50"],[51,"51"],[4999,"4999"],[5000,"5000"],[5001,"400"],["","400"]]) {
    const {target}=transfer("cs",1,{existing:0,count:1,watts});
    assert.equal(target.value,expected,String(watts));
    assert.equal(target.dispatched,expected==="400"?undefined:"input",String(watts));
  }
});
