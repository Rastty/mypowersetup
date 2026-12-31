import test from "node:test";
import assert from "node:assert/strict";
import { calculateControllerSizing } from "../src/engine.js";
import { renderRomaniaPrivateContentPage } from "../src/private-content-ro.js";
import { renderSloveniaPrivateContentPage } from "../src/private-content-si.js";
import { renderPortugalPrivateContentPage } from "../src/private-content-pt.js";
import { publicizeExpansionHtml } from "../src/expansion-publication.js";
import { enhanceExpansionSearchContent, PT_SEARCH_GROWTH_ROUTES } from "../src/expansion-search-content.js";

const EXPECTED = Object.freeze([
  "/pt/guias/capacidade-bateria-autocaravana/",
  "/pt/guias/quantos-watts-paineis-solares-autocaravana/",
  "/pt/guias/lifepo4-vs-agm-autocaravana/",
  "/pt/guias/como-escolher-controlador-mppt/",
  "/pt/guias/inversor-autocaravana-potencia/",
  "/pt/guias/carregador-dc-dc-autocaravana/",
  "/pt/guias/carregador-230v-bateria-autocaravana/",
  "/pt/guias/cabos-fusiveis-12v-autocaravana/",
  "/pt/guias/consumo-frigorifico-compressor-autocaravana/",
  "/pt/guias/sistema-eletrico-completo-autocaravana/",
]);

test("Portugal growth layer targets the ten highest-intent guide routes", () => {
  assert.deepEqual([...PT_SEARCH_GROWTH_ROUTES].sort(), [...EXPECTED].sort());
});

for (const route of EXPECTED) {
  test(`${route} publishes substantial search content without breaking calculator CTA`, () => {
    const privateHtml = renderPortugalPrivateContentPage(route);
    assert.ok(privateHtml);
    const publicHtml = publicizeExpansionHtml(privateHtml, "pt", route);

    assert.doesNotMatch(publicHtml, /noindex/i);
    assert.match(publicHtml, /data-search-growth-content=/);
    assert.match(publicHtml, /data-search-faq/);
    assert.match(publicHtml, /data-search-growth-schema/);
    assert.match(publicHtml, /href="\/pt\/#calculator-preview"/);
    assert.match(publicHtml, /"@type":"Article"/);
    assert.match(publicHtml, /"@type":"FAQPage"/);
    assert.ok(publicHtml.length > privateHtml.length + 2500, `expected meaningful content expansion for ${route}`);

    const second = enhanceExpansionSearchContent(publicHtml, "pt", route);
    assert.equal(second, publicHtml, `growth content must be idempotent for ${route}`);
  });
}

test("solar guide cites the official PVGIS validation path", () => {
  const route = "/pt/guias/quantos-watts-paineis-solares-autocaravana/";
  const publicHtml = publicizeExpansionHtml(renderPortugalPrivateContentPage(route), "pt", route);
  assert.match(publicHtml, /joint-research-centre\.ec\.europa\.eu\/pvgis-online-tool_en/);
  assert.match(publicHtml, /900 Wh\/dia/);
  assert.match(publicHtml, /350 Wp/);
  assert.match(publicHtml, /500 Wp/);
  assert.match(publicHtml, /950 Wp/);
});

test("MPPT guide keeps voltage/current distinctions explicit", () => {
  const route = "/pt/guias/como-escolher-controlador-mppt/";
  const publicHtml = publicizeExpansionHtml(renderPortugalPrivateContentPage(route), "pt", route);
  assert.match(publicHtml, /Voc/);
  assert.match(publicHtml, /Isc/);
  assert.match(publicHtml, /100\/30/);
  assert.match(publicHtml, /440 W/);
  assert.match(publicHtml, /880 W/);
});

test("non-target Portugal content is unchanged by the growth layer", () => {
  const route = "/pt/guias/sistema-12v-ou-24v-autocaravana/";
  const html = renderPortugalPrivateContentPage(route);
  assert.equal(enhanceExpansionSearchContent(html, "pt", route), html);
});

test("other markets are untouched", () => {
  const html = '<html><head></head><body><aside class="cta"></aside></body></html>';
  assert.equal(enhanceExpansionSearchContent(html, "ro", "/ro/ghiduri/example/"), html);
});


test("Portugal DC-DC guide keeps smart-alternator and lithium safety evidence explicit", () => {
  const route = "/pt/guias/carregador-dc-dc-autocaravana/";
  const html = publicizeExpansionHtml(renderPortugalPrivateContentPage(route), "pt", route);
  assert.match(html, /Orion_XS_12-12-70A_DC-DC_Battery_Charger/);
  assert.match(html, /Orion-Tr_Smart_DC-DC_Charger_-_Isolated/);
  assert.match(html, /12[,.]5[^<]{0,30}15 V/);
  assert.match(html, /900 Wh/);
  assert.match(html, /12→24 V/);
});

test("localized MPPT buyer comparisons match the actual LiFePO4 sizing engine", () => {
  const cases = [[300, 12, 30], [550, 12, 50], [550, 24, 30], [400, 12, 40]];
  for (const [solarWatts, systemVoltage, expected] of cases) assert.equal(calculateControllerSizing({ solarWatts, systemVoltage, batteryType: "lifepo4" }).controllerAmps, expected);
  for (const [market, route, render] of [
    ["pt", "/pt/guias/como-escolher-controlador-mppt/", renderPortugalPrivateContentPage],
    ["ro", "/ro/ghiduri/regulator-mppt-autorulota/", renderRomaniaPrivateContentPage],
    ["si", "/si/vodici/mppt-regulator-avtodom/", renderSloveniaPrivateContentPage],
  ]) {
    const html = publicizeExpansionHtml(render(route), market, route, { home: false });
    for (const token of ["300 Wp, 12 V", "550 Wp, 12 V", "550 Wp, 24 V", "25,7 A", "47,1 A", "23,5 A", "250/60-MC4", "450/900 W", "860/1720 W", "14,6 V", "29,2 V", `href="/${market}/#calculator-preview"`, '"dateModified":"2026-12-31"']) assert.ok(html.includes(token), `${market}: ${token}`);
    assert.ok(!html.includes("41,7 A"), market);
  }
});

test("localized DC-DC guides distinguish input limits from 50A output", () => {
  for (const [market, route, render] of [
    ["pt", "/pt/guias/carregador-dc-dc-autocaravana/", renderPortugalPrivateContentPage],
    ["ro", "/ro/ghiduri/incarcator-dc-dc-autorulota/", renderRomaniaPrivateContentPage],
    ["si", "/si/vodici/dc-dc-polnilnik-avtodom/", renderSloveniaPrivateContentPage],
  ]) {
    const html = publicizeExpansionHtml(render(route), market, route, { home: false });
    for (const token of ["ORI121217040", "12→12 V", "1–50 A", "280 W", "420 W", "700 W", "338 W", "3 h 13 min", "2 h 9 min", "1 h 17 min", "2 h 40 min", "12,5 V", "90", "https://www.victronenergy.com/media/pg/Orion_XS_12-12-50A_DC-DC_battery_charger/en/technical-data.html", 'dateModified":"2026-12-26"', 'href="/' + market + '/#calculator-preview"']) {
      assert.ok(html.includes(token), market + ": " + token);
    }
    assert.ok(!html.includes("awin1.com/cread.php"), market + ": use catalog through calculator, not a static affiliate link");
  }
});
