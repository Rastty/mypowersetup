import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { calculateLanding, getCalculatorIntent } from "../src/calculator-landing.js";
import { calculateBatteryAutonomy, calculateControllerSizing, calculateSetup } from "../src/engine.js";
import { calculateDcCable } from "../src/dc-cable.js";

test("battery-capacity landing reuses the canonical engine without formula drift", () => {
  const calculation = calculateLanding("battery-capacity", {
    dailyWh: 900,
    autonomyDays: 2,
    batteryType: "lifepo4",
    systemVoltage: "auto",
  }, "cs");

  const direct = calculateSetup(calculation.engineInput);
  assert.deepEqual(calculation.engineResult, direct);
  assert.equal(calculation.result.dailyWh, 900);
  assert.equal(calculation.result.batteryWh, 2600);
  assert.equal(calculation.result.systemVoltage, 24);
  assert.equal(calculation.result.batteryAh, 110);
});

test("battery-capacity landing preserves explicit voltage and canonical warning", () => {
  const calculation = calculateLanding("battery-capacity", {
    dailyWh: 900,
    autonomyDays: 2,
    batteryType: "lifepo4",
    systemVoltage: "12",
  }, "cs");

  assert.equal(calculation.result.batteryWh, 2600);
  assert.equal(calculation.result.systemVoltage, 12);
  assert.equal(calculation.result.batteryAh, 220);
  assert.ok(calculation.result.warnings.some((warning) => warning.includes("24V")));
});

test("battery-capacity landing applies battery chemistry through the canonical catalog", () => {
  const calculation = calculateLanding("battery-capacity", {
    dailyWh: 900,
    autonomyDays: 2,
    batteryType: "lead",
    systemVoltage: "auto",
  }, "cs");

  assert.equal(calculation.result.batteryWh, 4200);
  assert.equal(calculation.result.systemVoltage, 24);
  assert.equal(calculation.result.batteryAh, 180);
  assert.equal(calculation.result.assumptions.usableDepthPercent, 50);
});

test("battery-autonomy landing is the canonical inverse battery planning calculation", () => {
  const calculation = calculateLanding("battery-autonomy", {
    batteryCapacityAh: 100,
    systemVoltage: 12,
    batteryType: "lifepo4",
    dailyWh: 600,
  }, "cs");
  const direct = calculateBatteryAutonomy({
    batteryCapacityAh: 100,
    systemVoltage: 12,
    batteryType: "lifepo4",
    dailyWh: 600,
    locale: "cs",
  });

  assert.deepEqual(calculation.result, direct);
  assert.equal(calculation.result.nominalWh, 1200);
  assert.equal(calculation.result.usableWh, 960);
  assert.equal(calculation.result.planningWh, 835);
  assert.equal(calculation.result.autonomyDays, 1.4);
  assert.equal(calculation.result.autonomyHours, 33);
  assert.equal(calculation.result.usableDepthPercent, 80);
  assert.equal(calculation.result.batteryMarginPercent, 15);
});

test("battery-autonomy preserves the same chemistry assumptions as battery sizing", () => {
  const lifepo4 = calculateLanding("battery-autonomy", { batteryCapacityAh: 100, systemVoltage: 12, batteryType: "lifepo4", dailyWh: 600 }, "cs").result;
  const lead = calculateLanding("battery-autonomy", { batteryCapacityAh: 100, systemVoltage: 12, batteryType: "lead", dailyWh: 600 }, "cs").result;
  assert.equal(lifepo4.usableDepthPercent, 80);
  assert.equal(lead.usableDepthPercent, 50);
  assert.ok(lifepo4.autonomyDaysRaw > lead.autonomyDaysRaw);
});

test("solar-sizing landing delegates solar and controller sizing to the canonical engine", () => {
  const calculation = calculateLanding("solar-sizing", { dailyWh: 1200, season: "summer" }, "cs");
  assert.deepEqual(calculation.engineResult, calculateSetup(calculation.engineInput));
  assert.equal(calculation.result.solarWatts, 450);
  assert.equal(calculation.result.controllerAmps, 40);
  assert.equal(calculation.result.systemVoltage, 12);
  assert.equal(calculation.result.calculation.peakSunHours, 4.5);
});

test("mppt-sizing landing reuses canonical controller sizing without formula drift", () => {
  const calculation = calculateLanding("mppt-sizing", {
    panelWatts: 400,
    systemVoltage: 12,
    batteryType: "lifepo4",
  }, "cs");
  const direct = calculateControllerSizing({ solarWatts: 400, systemVoltage: 12, batteryType: "lifepo4" });
  assert.equal(calculation.result.controllerAmps, direct.controllerAmps);
  assert.equal(calculation.result.controllerSizingVoltage, direct.controllerSizingVoltage);
  assert.equal(calculation.result.controllerMarginPercent, direct.controllerMarginPercent);
  assert.equal(calculation.result.controllerAmps, 40);
  assert.equal(calculation.result.controllerSizingVoltage, 14.6);
});

test("inverter-sizing landing delegates concurrency and surge sizing to the canonical engine", () => {
  const calculation = calculateLanding("inverter-sizing", {
    largestLoadWatts: 1200,
    otherLoadWatts: 300,
    surgeMultiplier: 1.5,
  }, "cs");
  assert.deepEqual(calculation.engineResult, calculateSetup(calculation.engineInput));
  assert.equal(calculation.result.estimatedConcurrentWatts, 1350);
  assert.equal(calculation.result.largestStartWatts, 1800);
  assert.equal(calculation.result.inverterWatts, 1800);
  assert.equal(calculation.result.systemVoltage, 24);
});

test("voltage-system landing uses canonical automatic voltage decision", () => {
  const calculation = calculateLanding("voltage-system", {
    dailyWh: 1800,
    maxAcLoadWatts: 800,
    surgeMultiplier: 1,
  }, "cs");
  assert.deepEqual(calculation.engineResult, calculateSetup(calculation.engineInput));
  assert.equal(calculation.result.dailyWh, 1800);
  assert.equal(calculation.result.batteryWh, 2600);
  assert.equal(calculation.result.inverterWatts, 1000);
  assert.equal(calculation.result.systemVoltage, 24);
});

test("voltage comparison keeps energy and peak load independent and preserves both voltage classes", () => {
  const input={voltageCompare:"1",dailyWh:900,autonomyDays:2,batteryType:"lifepo4",maxAcLoadWatts:300,dcPeakWatts:100,surgeMultiplier:1};
  const r=calculateLanding("voltage-system",input,"cs").result;
  assert.equal(r.batteryWh,2600);
  assert.equal(r.systemVoltage,24);
  assert.deepEqual(r.comparison,[{voltage:12,batteryAh:220,currentA:37},{voltage:24,batteryAh:110,currentA:19}]);
  const dc=calculateLanding("voltage-system",{...input,maxAcLoadWatts:0,dailyWh:500},"sk").result;
  assert.equal(dc.dailyWh,500);
  assert.equal(dc.inverterWatts,0);
  assert.equal(dc.systemVoltage,12);
  const large=calculateLanding("battery-capacity",{dailyWh:20000,autonomyDays:2,batteryType:"lead",systemVoltage:"24"},"pl").result;
  assert.equal(large.dailyWh,20000);
  assert.equal(large.batteryWh,92000);
});

test("cable-voltage-drop landing uses the shared canonical cable module", () => {
  const calculation = calculateLanding("cable-voltage-drop", {
    loadWatts: 500,
    oneWayLengthM: 5,
    systemVoltage: 12,
    maxDropPercent: 3,
  }, "cs");
  const direct = calculateDcCable(calculation.input);
  assert.deepEqual(calculation.result, direct);
  assert.equal(calculation.result.recommendedMm2, 25);
  assert.equal(calculation.result.currentAmps, 41.7);
  assert.equal(calculation.result.actualDropPercent, 2.43);
});

test("unknown calculator intents fail closed", () => {
  assert.throws(() => getCalculatorIntent("made-up"), /Unknown calculator intent/);
});

test("CZ calculator cluster remains crawlable, unique and commercially connected", async () => {
  const hub = await readFile("kalkulacky/index.html", "utf8");
  const pages = [
    ["kapacita-baterie", "battery-capacity", "/pruvodce/kapacita-baterie-do-karavanu/"],
    ["vydrz-baterie", "battery-autonomy", "/pruvodce/kapacita-baterie-do-karavanu/"],
    ["solarni-panely", "solar-sizing", "/pruvodce/kolik-w-solarnich-panelu/"],
    ["mppt-regulator", "mppt-sizing", "/pruvodce/jak-vybrat-mppt-regulator/"],
    ["vykon-menice", "inverter-sizing", "/pruvodce/jak-velky-menic-do-karavanu/"],
    ["prurez-kabelu-12v", "cable-voltage-drop", "/pruvodce/kabely-a-pojistky-12-v/"],
    ["12v-nebo-24v", "voltage-system", "/pruvodce/12-v-nebo-24-v-karavan/"],
  ];

  assert.match(hub, /<link rel="canonical" href="https:\/\/mypowersetup\.com\/kalkulacky\/">/);
  assert.doesNotMatch(hub, /noindex/i);

  const titles = new Set();
  for (const [slug, intent, guide] of pages) {
    assert.match(hub, new RegExp(`href="/kalkulacky/${slug}/"`));
    const html = await readFile(`kalkulacky/${slug}/index.html`, "utf8");
    assert.match(html, new RegExp(`<link rel="canonical" href="https://mypowersetup\\.com/kalkulacky/${slug}/">`));
    assert.match(html, new RegExp(`data-calculator-intent="${intent}"`));
    assert.match(html, /href="\/#kalkulator"/);
    assert.ok(html.includes(`href="${guide}"`), `${slug} must link its matching guide`);
    assert.match(html, /FAQPage/);
    assert.doesNotMatch(html, /noindex/i);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title);
    assert.ok(!titles.has(title), `${slug} must have a unique title`);
    titles.add(title);
  }
});

test("calculator sitemap exposes the complete live calculator cluster", async () => {
  const xml = await readFile("sitemap-calculators.xml", "utf8");
  for (const slug of [
    "",
    "kapacita-baterie/",
    "vydrz-baterie/",
    "solarni-panely/",
    "mppt-regulator/",
    "dc-dc-nabijecka/",
    "vykon-menice/",
    "prurez-kabelu-12v/",
    "jisteni-12v/",
    "12v-nebo-24v/",
  ]) {
    assert.ok(xml.includes(`<loc>https://mypowersetup.com/kalkulacky/${slug}</loc>`));
  }
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.equal(urls.length, 39, "calculator sitemap should contain 10 CZ URLs plus 29 published localized URLs");
  assert.equal(new Set(urls).size, urls.length, "calculator sitemap must not contain duplicate URLs");
});

test("calculator browser exposes a stable route-level analytics hook", async () => {
  const browser = await readFile("src/calculator-landing-browser.js", "utf8");
  assert.match(browser, /mypowersetup:calculator-result/);
  assert.match(browser, /detail: \{ intent, locale, userInitiated: true \}/);
});

test("initial SEO calculator preview does not steal focus before user submission", async () => {
  const browser = await readFile("src/calculator-landing-browser.js", "utf8");
  assert.match(browser, /resultPanel\.hidden = false;\s*\/\/[^\n]*\n\s*\/\/[^\n]*\n\s*if \(userInitiated\) \{\s*resultPanel\.focus\(\{ preventScroll: true \}\)/);
  assert.match(browser, /trackLandingView\(\);\s*render\(\);\s*\}/);
  assert.match(browser, /track\("calculation_completed", \{ source: "seo_landing" \}\)/);
});

test("CZ solar sizing accepts manual whole Wh and preserves canonical modeling", async () => {
  const html = await readFile(new URL("../kalkulacky/solarni-panely/index.html", import.meta.url), "utf8");
  const field = html.match(/<input\b(?=[^>]*\bid="dailyWh")[^>]*>/)?.[0];
  assert.ok(field);
  for (const attr of ['type="number"', 'inputmode="numeric"', 'min="50"', 'max="20000"', 'step="1"', 'value="1200"']) assert.ok(field.includes(attr), attr);
  for (const [dailyWh, modeledDailyWh] of [[50, 50], [831, 840], [1200, 1200], [20000, 20000]]) {
    assert.equal(calculateLanding("solar-sizing", { dailyWh, season: "summer" }, "cs").result.dailyWh, modeledDailyWh);
  }
});

test("CZ solar season comparison keeps overflow local and keyboard reachable", async () => {
  const page = await readFile(new URL("../kalkulacky/solarni-panely/index.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../kalkulacky/solarni-panely/season-comparison.css", import.meta.url), "utf8");
  assert.match(page, /href="\/kalkulacky\/solarni-panely\/season-comparison\.css\?v=[^"]+"/);
  assert.match(page, /class="calculator-table-scroll" tabindex="0" role="region" aria-label="[^"]+"><table class="calculator-reference-table" aria-labelledby="solar-season-title">/);
  assert.match(css, /@media \(max-width: 760px\)\s*\{\s*#solar-sizing-calculator > \.calculator-result\s*\{\s*min-inline-size:\s*0;/);
});

test("only the Czech voltage comparison accepts whole manual Wh and AC W", async () => {
  const values = {voltageCompare: "1", dailyWh: 831, autonomyDays: 2, batteryType: "lifepo4", maxAcLoadWatts: 305, dcPeakWatts: 100, surgeMultiplier: 1};
  const go = (locale, changed = {}) => calculateLanding("voltage-system", {...values, ...changed}, locale).result;
  const actual = go("cs");
  assert.equal(actual.dailyWh, 831);
  assert.equal(actual.maxAcLoadWatts, 305);
  assert.equal(actual.inverterWatts, go("cs", {maxAcLoadWatts: 300}).inverterWatts);
  assert.deepEqual(go("cs", {dailyWh: 830, maxAcLoadWatts: 300}), go("sk", {dailyWh: 830, maxAcLoadWatts: 300}));
  for (const locale of ["sk", "pl"]) {
    assert.throws(() => go(locale, {maxAcLoadWatts: 300}), RangeError);
    assert.throws(() => go(locale, {dailyWh: 830}), RangeError);
  }
  for (const changed of [{dailyWh: 49}, {dailyWh: 20001}, {dailyWh: 831.5}, {dailyWh: NaN}, {maxAcLoadWatts: -1}, {maxAcLoadWatts: 5001}, {maxAcLoadWatts: 305.5}, {dcPeakWatts: 101}]) {
    assert.throws(() => go("cs", changed), RangeError);
  }
  for (const limits of [{dailyWh: 50, maxAcLoadWatts: 0}, {dailyWh: 20000, maxAcLoadWatts: 5000}]) {
    assert.equal(go("cs", limits).dailyWh, limits.dailyWh);
  }
  const html = await readFile(new URL("../kalkulacky/12v-nebo-24v/index.html", import.meta.url), "utf8");
  assert.match(html, /id="dailyWh"[^>]+step="1"/);
  assert.match(html, /id="maxAcLoadWatts"[^>]+step="1"/);
  assert.match(html, /id="dcPeakWatts"[^>]+step="10"/);
});
