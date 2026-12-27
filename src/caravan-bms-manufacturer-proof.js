// Reviewed manufacturer-backed continuous operating evidence, never inferred from Ah,
// merchant copy, generic currentA or a BMS marketing label. Restricted to the
// exact approved CZ/SK/PL local SKU/variant, source campaign and country currency.
// Victron SuperPack NG technical data recommends 0.5C for continuous use;
// its higher 2C maximum can be thermal/SoC limited and is NOT used for sizing.
// https://www.victronenergy.com/media/pg/Lithium_SuperPack_NG/en/technical-data.html
// https://www.victronenergy.com/media/pg/Lithium_SuperPack_NG/en/operation.html
const MANUFACTURER_EVIDENCE = "https://www.victronenergy.com/media/pg/Lithium_SuperPack_NG/en/technical-data.html";
const LEGACY_MANUFACTURER_EVIDENCE = "https://www.victronenergy.com/upload/documents/Datasheet-12%2C8V-%26-25%2C6-Lithium-SuperPack-EN.pdf";
const REVIEWED = Object.freeze({
  // 2026-12-10: both Padabo localized family tables identify exact CEB105BF
  // and CEB280BF variants. The shared feed description parses 1344Wh and
  // a generic 300A short-duration value for BOTH. Neither is the 280Ah rating.
  // Manufacturer exact pages: 105Ah/1344Wh/150A and 280Ah/3584Wh/250A.
  // No positive evidence for the CZ snapshot lacking voltage and energy.
  "padabo_sk:107546_32892": {
    merchant:"padabo_sk",currency:"EUR",bid:"7aed5c13",requirePrice:true,
    name:"Lítiová batéria Caratec CEB kapacita 105 Ah",url:"https://www.padabo.sk/litiova-bateria-caratec-ceb_z107546/",
    model:"CEB105BF",voltageV:12,capacityAh:105,continuousDischargeA:150,
    caratecUnitWh:1344,dischargeKind:"manufacturer_max_continuous",evidenceUrl:"https://www.caratec.de/caratec-ceb105bf-lithiumbatterie-105ah-mit-bt-und-heizung.html",
  },
  "padabo_sk:107546_32889": {
    merchant:"padabo_sk",currency:"EUR",bid:"7aed5c13",requirePrice:true,
    name:"Lítiová batéria Caratec CEB kapacita 280 Ah",url:"https://www.padabo.sk/litiova-bateria-caratec-ceb_z107546/",
    model:"CEB280BF",voltageV:12,capacityAh:280,continuousDischargeA:250,
    caratecUnitWh:3584,dischargeKind:"manufacturer_max_continuous",evidenceUrl:"https://www.caratec.de/caratec-ceb280bf-lithiumbatterie-280ah-mit-bt-und-heizung.html",
  },
  "padabo_pl:107546_32892": {
    merchant:"padabo_pl",currency:"PLN",bid:"95d61abf",requirePrice:true,
    name:"Bateria litowa Caratec CEB pojemność 105 Ah",url:"https://www.padabo.pl/bateria-litowa-caratec-ceb_z107546/",
    model:"CEB105BF",voltageV:12,capacityAh:105,continuousDischargeA:150,
    caratecUnitWh:1344,dischargeKind:"manufacturer_max_continuous",evidenceUrl:"https://www.caratec.de/caratec-ceb105bf-lithiumbatterie-105ah-mit-bt-und-heizung.html",
  },
  "padabo_pl:107546_32889": {
    merchant:"padabo_pl",currency:"PLN",bid:"95d61abf",requirePrice:true,
    name:"Bateria litowa Caratec CEB pojemność 280 Ah",url:"https://www.padabo.pl/bateria-litowa-caratec-ceb_z107546/",
    model:"CEB280BF",voltageV:12,capacityAh:280,continuousDischargeA:250,
    caratecUnitWh:3584,dischargeKind:"manufacturer_max_continuous",evidenceUrl:"https://www.caratec.de/caratec-ceb280bf-lithiumbatterie-280ah-mit-bt-und-heizung.html",
  },
  // OLDER (non-NG) 12.8V/200Ah SuperPack, BAT512120705, from Victron's
  // legacy manufacturer datasheet. 70A is the MAX CONTINUOUS discharge,
  // NOT 200A based on Ah and NOT the 100A (10-second) peak.
  // Source dealer families each explicitly list the 200Ah variant; unlike
  // their shared 100Ah pages, this variant maps to the 12.8V/200Ah model.
  // The shared seller description says "100A" for the *100Ah high-current*
  // sibling: it must never be inherited by this 200Ah offer.
  // The manufacturer warns that capacitive inverter inrush can disconnect
  // the BMS even when the nominal continuous sizing is below 70A.
  "svetkaravanu:26965_28369": {
    merchant:"svetkaravanu",currency:"CZK",bid:"38137ac4",requirePrice:true,
    name:"Baterie Victron Energy LiFePO Lithium SuperPack 12,8 V kapacita 200 Ah",
    url:"https://www.svetkaravanu.cz/baterie-victron-energy-lifepo-lithium-superpack-12-8-v_z26965/",
    model:"BAT512120705",voltageV:12,capacityAh:200,continuousDischargeA:70,
    dischargeKind:"manufacturer_max_continuous",evidenceUrl:LEGACY_MANUFACTURER_EVIDENCE,
  },
  "padabo_sk:26965_28369": {
    merchant:"padabo_sk",currency:"EUR",bid:"7aed5c13",requirePrice:true,
    name:"Batéria Victron Energy LiFePO Lithium SuperPack 12,8 V kapacita 200 Ah",
    url:"https://www.padabo.sk/bateria-victron-energy-lifepo-lithium-superpack-12-8-v_z26965/",
    model:"BAT512120705",voltageV:12,capacityAh:200,continuousDischargeA:70,
    dischargeKind:"manufacturer_max_continuous",evidenceUrl:LEGACY_MANUFACTURER_EVIDENCE,
  },
  "padabo_pl:26965_28369": {
    merchant:"padabo_pl",currency:"PLN",bid:"95d61abf",requirePrice:true,
    name:"Bateria Victron Energy LiFePO Lithium SuperPack 12,8 V pojemność 200 Ah",
    url:"https://www.padabo.pl/bateria-victron-energy-lifepo-lithium-superpack-12-8-v_z26965/",
    model:"BAT512120705",voltageV:12,capacityAh:200,continuousDischargeA:70,
    dischargeKind:"manufacturer_max_continuous",evidenceUrl:LEGACY_MANUFACTURER_EVIDENCE,
  },
  // Sunstone's dedicated 200A SLPO12-200N variant and manufacturer product
  // specification state "Constant current discharge: 200A" (distinct from
  // the separate peak field). Do NOT transfer this to plain 200N or 200M.
  // https://www.sunstonepower.com/downloads/157.html
  // https://www.sunstonepower.com/LiFePO4_Battery/137.html
  "vselektro:sunstone-slpo12-200n": {
    merchant:"vselektro", currency:"CZK", bid:"f897865f",
    name:"LiFePO4 Baterie 12V/200Ah, SLPO12-200N HC200A Sunstone Power",
    url:"https://www.vselektro.eu/lifepo4-baterie-12v-200ah-slpo12-200n-hc200a-sunstone-power/",
    model:"SLPO12-200N(200A) HC200A",voltageV:12,capacityAh:200,continuousDischargeA:200,
    evidenceUrl:"https://www.sunstonepower.com/LiFePO4_Battery/137.html",
  },

  // Approved CZ SvětKaravanů live feed contains these same exact two
  // manufacturer-part-number SuperPack NG 100Ah models as Padabo SK/PL.
  // Use Victron's 50A recommended sustained 0.5C, not the 2C 10min maximum.
  "svetkaravanu:107356_32721": {
    merchant:"svetkaravanu",currency:"CZK",bid:"38137ac4",
    name:"Baterie Victron Energy LiFePO Lithium SuperPack 12,8 V NG kapacita 100 Ah",
    url:"https://www.svetkaravanu.cz/baterie-victron-energy-lifepo-lithium-superpack-12-8-v-ng_z107356/",
    model:"BAT512110740",voltageV:12,capacityAh:100,continuousDischargeA:50,
  },
  "svetkaravanu:107358": {
    merchant:"svetkaravanu",currency:"CZK",bid:"38137ac4",
    name:"Baterie Victron Energy LiFePO Lithium SuperPack 25,6V/100Ah NG",
    url:"https://www.svetkaravanu.cz/baterie-victron-energy-lifepo-lithium-superpack-25-6v-100ah-ng_z107358/",
    model:"BAT524110740",voltageV:24,capacityAh:100,continuousDischargeA:50,
  },
  "padabo_sk:107356_32721": {
    merchant:"padabo_sk",currency:"EUR",bid:"7aed5c13",
    name:"Batéria Victron Energy LiFePO Lithium SuperPack 12,8V NG kapacita 100 Ah",
    url:"https://www.padabo.sk/bateria-victron-energy-lifepo-lithium-superpack-12-8v-ng_z107356/",
    model:"BAT512110740",voltageV:12,capacityAh:100,continuousDischargeA:50,
  },
  "padabo_sk:107358": {
    merchant:"padabo_sk",currency:"EUR",bid:"7aed5c13",
    name:"Batéria Victron Energy LiFePO Lithium SuperPack 25,6V/100Ah NG",
    url:"https://www.padabo.sk/bateria-victron-energy-lifepo-lithium-superpack-25-6v-100ah-ng_z107358/",
    model:"BAT524110740",voltageV:24,capacityAh:100,continuousDischargeA:50,
  },
  "padabo_pl:107356_32721": {
    merchant:"padabo_pl",currency:"PLN",bid:"95d61abf",
    name:"Akumulator Victron Energy LiFePO Lithium SuperPack 12,8 V NG pojemność 100 Ah",
    url:"https://www.padabo.pl/akumulator-victron-energy-lifepo-lithium-superpack-12-8-v-ng_z107356/",
    model:"BAT512110740",voltageV:12,capacityAh:100,continuousDischargeA:50,
  },
  "padabo_pl:107358": {
    merchant:"padabo_pl",currency:"PLN",bid:"95d61abf",
    name:"Bateria Victron Energy LiFePO Lithium SuperPack 25,6 V/100 Ah NG",
    url:"https://www.padabo.pl/bateria-victron-energy-lifepo-lithium-superpack-25-6-v-100-ah-ng_z107358/",
    model:"BAT524110740",voltageV:24,capacityAh:100,continuousDischargeA:50,
  },
});

// Manufacturer's exact EU product page lists 200A MAXIMUM CONTINUOUS
// discharge for the *Plus* 12V 200Ah SKU (not its separate 100A sibling).
// https://www.ipowerqueen.de/en/products/power-queen-12v-200ah-plus-lifepo4-solar-battery
// The approved SK/PL catalog imports the exact same AWIN EU destination,
// so validate the separate AWIN attribution boundary without weakening the
// existing eHub merchant allowlist. Seller pricing/stock are feed snapshots,
// not a promise of a final checkout price or a completed electrical design.
const POWERQUEEN_200A = Object.freeze({
  id:"powerqueen_eu:7752838578396",
  merchant:"powerqueen_eu",
  name:"Power Queen 12V 200Ah Plus LiFePO4 Battery, Built-in 200A BMS",
  url:"https://www.ipowerqueen.de/en/products/power-queen-12v-200ah-plus-lifepo4-solar-battery",
  currency:"EUR",
  voltageV:12,capacityAh:200,
  continuousDischargeA:200,
  dischargeKind:"manufacturer_max_continuous",
  model:"Power Queen 12V 200Ah Plus",
  evidenceUrl:"https://www.ipowerqueen.de/en/products/power-queen-12v-200ah-plus-lifepo4-solar-battery",
});
// Exact approved 25.6V/200Ah model: the manufacturer's specification gives
// 200A max continuous DISCHARGE, 5120W continuous output, 400A for 5 seconds.
// Neither 400A surge nor 200Ah capacity is a continuous-discharge rating.
// https://www.ipowerqueen.de/en/products/power-queen-24v-200ah-lifepo4-solar-battery-with-200a-bms
const POWERQUEEN_24V_200A = Object.freeze({
  id:"powerqueen_eu:7881294676188",
  merchant:"powerqueen_eu",
  name:"Power Queen 24V 200Ah LiFePO4 Battery, Built-in 200A BMS",
  url:"https://www.ipowerqueen.de/en/products/power-queen-24v-200ah-lifepo4-solar-battery-with-200a-bms",
  currency:"EUR",
  voltageV:24,capacityAh:200,
  continuousDischargeA:200,
  dischargeKind:"manufacturer_max_continuous",
  model:"Power Queen 24V 200Ah",
  evidenceUrl:"https://www.ipowerqueen.de/en/products/power-queen-24v-200ah-lifepo4-solar-battery-with-200a-bms",
});
// Separate exact 25.6V/100Ah Deep Cycle model: manufacturer specifications
// list 100A MAX continuous discharge, 2560W max continuous DC output and
// 280A for five seconds. This is a distinct, lower-capacity SKU, never the
// 200Ah version, tax-exempt offer or Bluetooth model.
// https://www.ipowerqueen.de/products/power-queen-lifepo4-24v-100ah-deep-cycle-solarbatterie
const POWERQUEEN_24V_100A = Object.freeze({
  id:"powerqueen_eu:7752840380636",
  merchant:"powerqueen_eu",
  name:"Power Queen 24V 100Ah LiFePO4 Battery, Built-in 100A BMS",
  url:"https://www.ipowerqueen.de/en/products/power-queen-lifepo4-24v-100ah-deep-cycle-solar-battery",
  currency:"EUR",
  voltageV:24,capacityAh:100,
  continuousDischargeA:100,
  dischargeKind:"manufacturer_max_continuous",
  model:"Power Queen 24V 100Ah Deep Cycle",
  evidenceUrl:"https://www.ipowerqueen.de/products/power-queen-lifepo4-24v-100ah-deep-cycle-solarbatterie",
});
// Reviewed on 2026-12-08 against the exact regular (non-tax-exempt) EU product pages.
// Both models specify 100A max continuous discharge, not 200A for the 200Ah model.
const POWERQUEEN_STANDARD_200AH = Object.freeze({
  id:"powerqueen_eu:7752832352476", merchant:"powerqueen_eu",
  name:"Power Queen 12V 200Ah LiFePO4 Battery, Built-in 100A BMS",
  url:"https://www.ipowerqueen.de/en/products/power-queen-12v-200ah-lifepo4-solar-battery",
  currency:"EUR",voltageV:12,capacityAh:200,continuousDischargeA:100,
  dischargeKind:"manufacturer_max_continuous",model:"EF-528A14N-11",
  evidenceUrl:"https://www.ipowerqueen.de/en/products/power-queen-12v-200ah-lifepo4-solar-battery",
});
const POWERQUEEN_HEATED_100AH = Object.freeze({
  id:"powerqueen_eu:7896665686236", merchant:"powerqueen_eu",
  name:"Power Queen 12V 100Ah Self-Heating LiFePO4 Battery, Built-in 100A BMS",
  url:"https://www.ipowerqueen.de/en/products/power-queen-12v-100ah-self-heating-lifepo4-battery",
  currency:"EUR",voltageV:12,capacityAh:100,continuousDischargeA:100,
  dischargeKind:"manufacturer_max_continuous",model:"EA-114A14C-0D",
  evidenceUrl:"https://www.ipowerqueen.de/en/products/power-queen-12v-100ah-self-heating-lifepo4-battery",
});
// 2026-12-09: exact regular EU Dense Smart under-seat model EA-140A28B-1C.
// Manufacturer specifies 12.8 V, 320 Ah / 4096 Wh, 200 A max continuous
// discharge (not its separate 1000 A/1s surge), 2560 W max continuous DC.
// Charge 0..50 C, discharge -20..60 C; these ranges do not establish full
// output at every temperature or installation compatibility.
const POWERQUEEN_DENSE_320AH = Object.freeze({
  id:"powerqueen_eu:9382555746524",merchant:"powerqueen_eu",
  name:"Power Queen 12V 320Ah Dense Smart LiFePO4 Battery for Motorhome Under-Seat",
  url:"https://www.ipowerqueen.de/en/products/power-queen-12v-320ah-dense-smart-lifepo4-batterie-fur-wohnmobil-untersitz",
  currency:"EUR",voltageV:12,capacityAh:320,continuousDischargeA:200,
  dischargeKind:"manufacturer_max_continuous",model:"EA-140A28B-1C",
  evidenceUrl:"https://www.ipowerqueen.de/en/products/power-queen-12v-320ah-dense-smart-lifepo4-batterie-fur-wohnmobil-untersitz",
});
// Exact EU 300Ah model: the feed description compares AGM (3600Wh) to
// this LiFePO4 (3840Wh). Only this identity with this corroboration can
// correct the known first-number parser error. No generic Wh override.
const POWERQUEEN_STANDARD_300AH = Object.freeze({
  id:"powerqueen_eu:7912987918556",merchant:"powerqueen_eu",
  name:"Power Queen 12V 300Ah LiFePO4 Battery, Integrated 200A BMS",
  url:"https://www.ipowerqueen.de/en/products/power-queen-12v-300ah-lifepo4-battery-integrated-200a-bms",
  currency:"EUR",voltageV:12,capacityAh:300,continuousDischargeA:200,
  dischargeKind:"manufacturer_max_continuous",model:"EF-13CA28N-12",
  evidenceUrl:"https://www.ipowerqueen.de/en/products/power-queen-12v-300ah-lifepo4-battery-integrated-200a-bms",
});
// Group 24 Dual Purpose is NOT the Group 24 Smart deep-cycle SKU.
// Manufacturer lists 100A max continuous discharge / 1280W max DC output;
// 1000A MCA and 900A CCA in the feed describe engine cranking only.
const POWERQUEEN_DUAL_GROUP24 = Object.freeze({
  id:"powerqueen_eu:15452515238108",merchant:"powerqueen_eu",
  name:"Power Queen 12V 100Ah Dual Purpose Group 24 LiFePO4 Outboard Motor Battery",
  url:"https://www.ipowerqueen.de/en/products/power-queen-12v-100ah-dual-purpose-group-24-lifepo4-aussenbordmotor-batterie",
  currency:"EUR",voltageV:12,capacityAh:100,continuousDischargeA:100,
  dischargeKind:"manufacturer_max_continuous",model:"Power Queen 12V 100Ah Dual Purpose Group 24",
  evidenceUrl:"https://www.ipowerqueen.de/products/power-queen-12v-100ah-dual-purpose-group-24-lifepo4-aussenbordmotor-batterie",
});
const POWERQUEEN_REVIEWED = Object.freeze({
  [POWERQUEEN_DUAL_GROUP24.id]:POWERQUEEN_DUAL_GROUP24,
  [POWERQUEEN_STANDARD_300AH.id]:POWERQUEEN_STANDARD_300AH,
  [POWERQUEEN_DENSE_320AH.id]:POWERQUEEN_DENSE_320AH,
  [POWERQUEEN_STANDARD_200AH.id]:POWERQUEEN_STANDARD_200AH,
  [POWERQUEEN_HEATED_100AH.id]:POWERQUEEN_HEATED_100AH,
  [POWERQUEEN_200A.id]:POWERQUEEN_200A,
  [POWERQUEEN_24V_200A.id]:POWERQUEEN_24V_200A,
  [POWERQUEEN_24V_100A.id]:POWERQUEEN_24V_100A,
});
function exactReviewedPowerQueenSku(product) {
  if(!Object.hasOwn(POWERQUEEN_REVIEWED,product?.id))return null;
  const record=POWERQUEEN_REVIEWED[product.id];
  if (product?.id!==record.id || product?.merchant!==record.merchant
    || product.category!=="battery" || product.name!==record.name
    || product.productUrl!==record.url || product.priceCurrency!==record.currency
    || product.available!==true || product.staleSource===true
    || product.marketEligible===false
    || !Number.isFinite(product.priceCzk) || product.priceCzk<=0
    || product.specs?.voltageV!==record.voltageV
    || product.specs?.capacityAh!==record.capacityAh
    || product.specs?.batteryType!=="lifepo4"
    || product.specs?.currentA!==(record===POWERQUEEN_DUAL_GROUP24 ? 1000 : record.continuousDischargeA)) return null;
  const description=String(product.description||"");
  // For the 200Ah products require the existing corroborating live text.
  // The exact 100Ah Deep Cycle feed lacks an output-W field; its independent
  // manufacturer specification supplies the continuous limit. A missing
  // parsed W is allowed ONLY for this reviewed SKU, never a conflicting W.
  if(record===POWERQUEEN_DUAL_GROUP24){
    if (product.specs?.powerW!=null && product.specs.powerW!==1280) return null;
    if (product.specs?.capacityWh!=null && product.specs.capacityWh!==1280) return null;
    if (!/1000A MCA\s*\/\s*900A CCA/i.test(description)
      || !/Group 24/i.test(description)) return null;
  } else if(record===POWERQUEEN_DENSE_320AH){
    if(product.specs?.powerW!==2560 || product.specs?.capacityWh!==4096
      || !/4096 Wh of energy, this 12V 320Ah LiFePO4 battery/i.test(description))return null;
  } else if(record===POWERQUEEN_STANDARD_300AH){
    if(product.specs?.powerW!==2560 || ![3600,3840].includes(product.specs?.capacityWh)
      || !/AGM batteries \(3600Wh, 1C\) with a single 12V 300Ah Power Queen LiFePO4 battery \(3840Wh\)/i.test(description))return null;
  } else if(record===POWERQUEEN_STANDARD_200AH){
    if(product.specs?.powerW!==1280 || product.specs?.capacityWh!==2560
      || !/12V 200Ah LiFePO4 battery \(2560Wh\)/i.test(description))return null;
  } else if(record===POWERQUEEN_HEATED_100AH){
    if(product.specs?.powerW!=null && product.specs.powerW!==1280)return null;
    if(product.specs?.capacityWh!=null && product.specs.capacityWh!==1280)return null;
    if(!/self-heating function activates when the battery temperature drops below 0°C/i.test(description)
      || !/4P4S configurations, max\. 20480Wh energy expansion/i.test(description))return null;
  } else if(record===POWERQUEEN_24V_100A){
    if(product.specs?.powerW!=null && product.specs.powerW!==2560)return null;
    // Do not accept a replacement row if merchant identity text disappears
    // or is contradicted by a different product configuration.
    if(!/4P2S configurations, max\. 20480Wh energy expansion/i.test(description))return null;
  } else if(product.specs?.powerW!==(record.voltageV===24?5120:2560)
    || !(record.voltageV===24
      ? /continuous power output of 5120 W\b/i.test(description)
      : /maximum continuous discharge current of 200A/i.test(description)))return null;
  try {
    const affiliate=new URL(product.affiliateUrl);
    if (affiliate.origin!=="https://www.awin1.com"
      || affiliate.pathname!=="/cread.php"
      || affiliate.username || affiliate.password || affiliate.hash
      || affiliate.searchParams.size!==3
      || ["awinmid","awinaffid","ued"].some(k=>affiliate.searchParams.getAll(k).length!==1)
      || affiliate.searchParams.get("awinmid")!=="97025"
      || affiliate.searchParams.get("awinaffid")!=="3044971"
      || affiliate.searchParams.get("ued")!==record.url) return null;
  } catch {return null;}
  return record;
}

function caratecRawMatches(item, specs) {
  return !item.caratecUnitWh || ([1344,item.caratecUnitWh].includes(specs?.capacityWh)
    && specs?.voltageV===12 && specs.capacityAh===item.capacityAh
    && specs.batteryType==="lifepo4" && specs.currentA===300);
}

export function knownDualPurposeContinuousDischargeLimit(product) {
  const r=POWERQUEEN_DUAL_GROUP24;
  return product?.category==="battery" && product.id===r.id
    && product.merchant===r.merchant && product.productUrl===r.url
    ? r.continuousDischargeA : null;
}

function exactBatteryEvidence(product) {
  return exactReviewedSku(product) || exactReviewedPowerQueenSku(product);
}

function exactReviewedSku(product) {
  if (product?.category !== "battery" || product.available !== true
    || !Object.hasOwn(REVIEWED,product?.id)) return null;
  const item=REVIEWED[product.id];
  if (item.caratecUnitWh && (product.staleSource===true || product.marketEligible===false
    || !caratecRawMatches(item,product.specs)
    || !/Caratec CEB/.test(product.description||""))) return null;
  if (product.merchant!==item.merchant || product.name!==item.name
    || product.productUrl!==item.url || product.priceCurrency!==item.currency
    || (item.requirePrice && !(Number.isFinite(product.priceCzk) && product.priceCzk>0))) return null;
  try {
    const affiliate=new URL(product.affiliateUrl);
    if (affiliate.origin!=="https://ehub.cz"
      || affiliate.pathname!=="/system/scripts/click.php"
      || affiliate.username || affiliate.password || affiliate.hash
      || affiliate.searchParams.size!==3
      || ["a_aid","a_bid","desturl"].some(k=>affiliate.searchParams.getAll(k).length!==1)
      || affiliate.searchParams.get("a_aid")!=="f34c86c8"
      || affiliate.searchParams.get("a_bid")!==item.bid
      || affiliate.searchParams.get("desturl")!==item.url) return null;
  } catch {return null;}
  return item;
}

// Add the *recommended sustained 0.5C operating current*, not the short-duration
// maximum. Require exact known product identity AND technical voltage/chemistry.
// This is a conservative purchase-screening figure, not proof of total installation.
export function addReviewedBatteryContinuousSpecs(product,specs) {
  // A lower explicitly reported continuous limit is negative evidence even
  // on a non-verified merchant row. Do not lose that restriction when its
  // parser strips unrelated unverified extras; never upgrade it to proof.
  const knownLimit=knownDualPurposeContinuousDischargeLimit(product);
  const rawContinuous=product?.specs?.bmsContinuousCurrentA;
  if (knownLimit!==null && Number.isFinite(rawContinuous)
    && rawContinuous>0 && rawContinuous<knownLimit) {
    return {...specs,bmsContinuousCurrentA:rawContinuous};
  }
  const item=exactBatteryEvidence(product);
  if (!item || (product.specs?.voltageV!=null && product.specs.voltageV!==item.voltageV)
    || (product.specs?.capacityAh!=null && product.specs.capacityAh!==item.capacityAh)
    || (product.specs?.batteryType!=null && product.specs.batteryType!=="lifepo4")
    // Explicit contradictory raw merchant metadata must NOT be silently
    // dropped by refreshCatalogProduct's parser and upgraded to proof.
    || (product.specs?.bmsContinuousCurrentA!=null
      && product.specs.bmsContinuousCurrentA!==item.continuousDischargeA)
    || specs?.voltageV!==item.voltageV
    || specs.capacityAh!==item.capacityAh || specs.batteryType!=="lifepo4"
    || !caratecRawMatches(item,specs)
    || (item===POWERQUEEN_DENSE_320AH && (specs.capacityWh!==4096 || specs.powerW!==2560 || specs.currentA!==200))
    || (item===POWERQUEEN_STANDARD_300AH && (![3600,3840].includes(specs.capacityWh) || specs.powerW!==2560 || specs.currentA!==200))
    || (specs.bmsContinuousCurrentA!=null
      && specs.bmsContinuousCurrentA!==item.continuousDischargeA)) return specs;
  return {
    ...specs,
    ...(item===POWERQUEEN_HEATED_100AH ? {capacityWh:1280} : {}),
    ...(item===POWERQUEEN_STANDARD_300AH ? {capacityWh:3840} : {}),
    ...(item.caratecUnitWh ? {capacityWh:item.caratecUnitWh} : {}),
    bmsContinuousCurrentA:item.continuousDischargeA,
    bmsEvidenceKind:item.dischargeKind || "manufacturer_recommended_sustained",
    bmsManufacturerModel:item.model,
    bmsManufacturerEvidenceUrl:item.evidenceUrl || MANUFACTURER_EVIDENCE,
  };
}

export function verifiedBatteryContinuousDischargeAmps(product) {
  const item=exactBatteryEvidence(product);
  if (!item || product.specs?.voltageV!==item.voltageV
    || product.specs?.capacityAh!==item.capacityAh
    || product.specs?.batteryType!=="lifepo4"
    || (item.caratecUnitWh && product.specs?.capacityWh!==item.caratecUnitWh)
    || (item===POWERQUEEN_STANDARD_300AH && product.specs?.capacityWh!==3840)
    || product.specs?.bmsContinuousCurrentA!==item.continuousDischargeA
    || product.specs?.bmsEvidenceKind!==(item.dischargeKind || "manufacturer_recommended_sustained")
    || product.specs?.bmsManufacturerModel!==item.model
    || product.specs?.bmsManufacturerEvidenceUrl!==(item.evidenceUrl || MANUFACTURER_EVIDENCE)) return null;
  return item.continuousDischargeA;
}
