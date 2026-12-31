import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicizeExpansionHtml} from '../src/expansion-publication.js';
import {renderPortugalPrivateContentPage} from '../src/private-content-pt.js';
import {renderRomaniaPrivateContentPage} from '../src/private-content-ro.js';
import {renderSloveniaPrivateContentPage} from '../src/private-content-si.js';

const products=[
  ['powerqueen_eu:7752841953500',12,10],
  ['powerqueen_eu:7752846115036',12,20],
  ['powerqueen_eu:8354785984732',12,40],
  ['powerqueen_eu:7752850145500',24,20],
];
// The exact original German product pages identify the same single Shopify IDs
// and variants; English translations for the 12 V models currently contradict
// the manufacturer's technical specifications. Only the 24 V offer is promoted.
const technicalSources={
 'powerqueen_eu:7752841953500':'https://www.ipowerqueen.de/products/power-queen-14-6v-10a-lifepo4-ladegerat-anderson',
 'powerqueen_eu:7752846115036':'https://www.ipowerqueen.de/products/power-queen-14-6v-20a-lifepo4-ladegerat-anderson',
 'powerqueen_eu:8354785984732':'https://www.ipowerqueen.de/products/power-queen-14-6v-40a-lifepo4-ladegerat'
};
const routes=[
 ['pt','/pt/guias/carregador-230v-bateria-autocaravana/','escolha-10-20-40a',renderPortugalPrivateContentPage],
 ['ro','/ro/ghiduri/incarcator-230v-baterie-autorulota/','alegere-10-20-40a',renderRomaniaPrivateContentPage],
 ['si','/si/vodici/230v-polnilnik-baterije-avtodom/','izbira-10-20-40a',renderSloveniaPrivateContentPage],
];
test('230V guides use exact existing locale catalog products and calculator, with no tracking URL in editorial copy',()=>{
 for(const [lang,route,id,render] of routes){
  const html=publicizeExpansionHtml(render(route),lang,route);
  assert.equal(html,readFileSync(route.slice(1)+'index.html','utf8'));
  const section=html.split('id="'+id+'"')[1]?.split('<h2>')[0];
  assert.ok(section,lang);
  const c=JSON.parse(readFileSync('data/products-'+lang+'.json','utf8'));
  for(const [sku,voltage,current] of products){
    const p=c.products.find(x=>x.id===sku);
    assert.ok(p,sku);assert.equal(p.category,'shore_charger');
    assert.equal(p.specs.voltageV,voltage);assert.equal(p.specs.currentA,current);
    assert.deepEqual(p.specs.chargingBatteryTypes,['lifepo4']);
    const affiliate=new URL(p.affiliateUrl);
    assert.equal(affiliate.searchParams.get('awinmid'),'97025');
    assert.equal(affiliate.searchParams.get('awinaffid'),'3044971');
    assert.equal(affiliate.searchParams.get('ued'),p.productUrl);
    assert.ok(section.includes('href="'+(technicalSources[sku]||p.productUrl)+'"'),sku);
    if(technicalSources[sku])assert.ok(!section.includes('href="'+p.productUrl+'"'),sku);
  }
  assert.ok(section.includes('href="/'+lang+'/#calculator-preview"'));
  assert.ok(!section.includes('awin1.com'));
  assert.ok(section.includes('584 W'));
  assert.ok(section.includes('25,6 V'));
  assert.ok(section.includes('1 h 43 min'));
  assert.ok(html.includes('"dateModified":"2026-12-31"'));
 }
});
test('shore comparison net current and power arithmetic',()=>{
 assert.equal(60/(10-5),12);
 assert.equal(60/(20-5),4);
 assert.equal(Math.round(60/(40-5)*60),103);
 assert.equal(60/20,3);
 assert.equal(14.6*40,584);
 assert.equal(29.2*20,584);
});
