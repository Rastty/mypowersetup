import { readCommunityAttribution } from "./community-attribution.js";

// Narrow, explicit micro-calculator handoffs. A valid linked calculation should
// never require re-entering the same Wh, DC voltage, or battery chemistry.
// No synthetic appliance loads or hidden inverter assumptions are invented.
const ROUTES = Object.freeze({
  cs: Object.freeze({ "voltage-system": "/kalkulacky/12v-nebo-24v/", "battery-autonomy": "/kalkulacky/vydrz-baterie/", "battery-capacity": "/kalkulacky/kapacita-baterie/", "solar-sizing": "/kalkulacky/solarni-panely/", "mppt-sizing": "/kalkulacky/mppt-regulator/" }),
  sk: Object.freeze({ "voltage-system": "/sk/kalkulacky/12v-alebo-24v/", "battery-autonomy": "/sk/kalkulacky/vydrz-baterie/", "battery-capacity": "/sk/kalkulacky/kapacita-baterie/", "solar-sizing": "/sk/kalkulacky/solarne-panely/", "mppt-sizing": "/sk/kalkulacky/mppt-regulator/" }),
  pl: Object.freeze({ "voltage-system": "/pl/kalkulatory/12v-czy-24v/", "battery-autonomy": "/pl/kalkulatory/czas-pracy-akumulatora/", "battery-capacity": "/pl/kalkulatory/pojemnosc-akumulatora/", "solar-sizing": "/pl/kalkulatory/panele-solarne/", "mppt-sizing": "/pl/kalkulatory/regulator-mppt/" }),
  hu: Object.freeze({ "battery-capacity": "/hu/kalkulatorok/akkumulator-kapacitas/", "solar-sizing": "/hu/kalkulatorok/napelem-teljesitmeny/", "mppt-sizing": "/hu/kalkulatorok/mppt-szabalyozo/" }),
});
const NEXT_INTENT = Object.freeze({ "voltage-system": "battery-capacity", "battery-autonomy": "battery-capacity", "battery-capacity": "solar-sizing", "solar-sizing": "mppt-sizing" });
const INPUT_KEYS = Object.freeze({ "battery-capacity": "dailyWh", "solar-sizing": "dailyWh", "mppt-sizing": "panelWatts" });

 // Wh-only handoff from the factual fridge guide to an existing CZ battery
 // runtime calculator. 268/557 Wh measured daily values are intentionally
 // rounded UP to the receiving form's 10 Wh step (270/560 Wh), never down.
 // Battery size, voltage and chemistry remain visible, editable defaults.
const FRIDGE_GUIDE_SOURCE = "fridge-guide";
const FRIDGE_GUIDE_WH = Object.freeze([270, 560]);
const FRIDGE_BATTERY_PATH = ROUTES.cs["battery-autonomy"];
const FRIDGE_ESTIMATE_SOURCE = "fridge-estimate";
const FRIDGE_CAPACITY_SOURCE = "fridge-capacity";
const FRIDGE_SOLAR_SOURCE = "fridge-solar";
const TRIP_SOURCES = Object.freeze({"trip-battery":"battery-capacity","trip-solar":"solar-sizing"});

// Transfer the highest actual planned daily load, rounded UP to the receiving
// form's step. This is a conservative starting input, not a component size,
// trip-wide autonomy assumption or compatibility decision.
export function buildTripSizingUrl({locale,kind,rows} = {}) {
  const source = kind === "battery" ? "trip-battery" : kind === "solar" ? "trip-solar" : null;
  const route = source && ["cs","sk","pl"].includes(locale) && ROUTES[locale][TRIP_SOURCES[source]];
  if (!route || !Array.isArray(rows) || rows.length < 1 || rows.length > 7 ||
      rows.some(row=>!Number.isSafeInteger(row?.loadWh)||row.loadWh<0||row.loadWh>20000)) return null;
  const wh = validSizingNumber(Math.ceil(Math.max(...rows.map(row=>row.loadWh))/10)*10,50,20000);
  return wh === null ? null : route+"?"+new URLSearchParams({mps_from:source,dailyWh:String(wh)});
}

function applyTripSizingPrefill({form,intent,locale,pathname,params}) {
  const source=params.get("mps_from");
  if (!["cs","sk","pl"].includes(locale)||TRIP_SOURCES[source]!==intent||ROUTES[locale][intent]!==pathname) return null;
  if (params.getAll("mps_from").length!==1||params.getAll("dailyWh").length!==1||
      [...params.keys()].some(key=>!["mps_from","dailyWh"].includes(key))) return null;
  const wh=validSizingNumber(params.get("dailyWh"),50,20000);
  const field=form?.elements?.namedItem?.("dailyWh");
  if(wh===null||!field||typeof field.value!=="string")return null;
  field.value=String(wh);
  return Object.freeze({from:source,values:Object.freeze({dailyWh:String(wh)})});
}

export function buildFridgeEstimateSolarUrl(dailyWh, locale) {
  const route = ["cs", "sk", "pl"].includes(locale) && ROUTES[locale]["solar-sizing"];
  const wh = validSizingNumber(dailyWh, 50, 20000);
  return route && wh !== null ? route + "?" + new URLSearchParams({ mps_from: FRIDGE_SOLAR_SOURCE, dailyWh: String(wh) }) : null;
}

export function buildFridgeEstimateCapacityUrl(dailyWh, locale) {
  const route = ["cs", "sk", "pl"].includes(locale) && ROUTES[locale]["battery-capacity"];
  const wh = validSizingNumber(dailyWh, 50, 20000);
  return route && wh !== null ? route + "?" + new URLSearchParams({ mps_from: FRIDGE_CAPACITY_SOURCE, dailyWh: String(wh) }) : null;
}

// A calculated estimate is separate from the two fixed measured manufacturer cases.
// Accept only a local, explicit Wh estimate; never transfer battery voltage, capacity or chemistry.
export function buildFridgeEstimateAutonomyUrl(dailyWh, locale) {
  const route = ["cs", "sk", "pl"].includes(locale) && ROUTES[locale]["battery-autonomy"];
  const wh = validSizingNumber(dailyWh, 50, 20000);
  if (!route || wh === null) return null;
  return route + "?" + new URLSearchParams({ mps_from: FRIDGE_ESTIMATE_SOURCE, dailyWh: String(wh) });
}

export function buildFridgeGuideAutonomyUrl(dailyWh) {
  const wh = validSizingNumber(dailyWh, 50, 20000);
  if (wh === null || !FRIDGE_GUIDE_WH.includes(wh)) return null;
  return FRIDGE_BATTERY_PATH +
    "?" + new URLSearchParams({ mps_from: FRIDGE_GUIDE_SOURCE, dailyWh: String(wh) });
}

function applyFridgeGuidePrefill({ form, intent, locale, pathname, params }) {
  const source = params.get("mps_from");
  const capacity = source === FRIDGE_CAPACITY_SOURCE;
  const solar = source === FRIDGE_SOLAR_SOURCE;
  const estimate = source === FRIDGE_ESTIMATE_SOURCE || capacity || solar;
  const targetIntent = solar ? "solar-sizing" : capacity ? "battery-capacity" : "battery-autonomy";
  const route = estimate && ["cs", "sk", "pl"].includes(locale)
    ? ROUTES[locale][targetIntent] : (!estimate && locale === "cs" ? FRIDGE_BATTERY_PATH : null);
  if (intent !== targetIntent || !route || pathname !== route) return null;
  if (params.getAll("mps_from").length !== 1 || params.getAll("dailyWh").length !== 1)
    return null;
  // The shared guide click tracker can carry an existing, validated community
  // UTM quartet. Keep that marketing context without accepting even one extra
  // electrical field or allowing UTM data to affect the sizing calculation.
  const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  const allowed = new Set(["mps_from", "dailyWh", ...utmKeys]);
  if ([...params.keys()].some((key) => !allowed.has(key))) return null;
  if (utmKeys.some((key) => params.has(key))) {
    if (utmKeys.some((key) => params.getAll(key).length !== 1) ||
        !readCommunityAttribution(params.toString())) return null;
  }
  const wh = validSizingNumber(params.get("dailyWh"), 50, 20000);
  if (wh === null || (!estimate && !FRIDGE_GUIDE_WH.includes(wh))) return null;
  const field = form?.elements?.namedItem?.("dailyWh");
  if (!field || typeof field.value !== "string") return null;
  field.value = String(wh);
  return Object.freeze({ from: source, values: Object.freeze({ dailyWh: String(wh) }) });
}


function validSizingNumber(value, min, max) {
  const n = Number(value);
  // Legacy handoffs use 10-unit steps; never round or clamp a
  // transferred electrical requirement because that could undersize it.
  return Number.isSafeInteger(n) && n >= min && n <= max && n % 10 === 0 ? n : null;
}

function validatedValues(destinationIntent, raw, { wholeCzVoltageWh = false } = {}) {
  const key = INPUT_KEYS[destinationIntent];
  if (!key) return null;
  const value = raw?.[key];
  let watts = null;
  if (wholeCzVoltageWh && destinationIntent === "battery-capacity") {
    // This exact route serializes canonical whole decimal Wh on both ends.
    const decimal = typeof value === "number" || typeof value === "string" ? String(value) : "";
    if (/^[1-9][0-9]{1,4}$/.test(decimal)) {
      const wholeWh = Number(decimal);
      if (wholeWh >= 50 && wholeWh <= 20000) watts = wholeWh;
    }
  } else {
    watts = validSizingNumber(value, 50, destinationIntent === "mppt-sizing" ? 5000 : 20000);
  }
  const voltage = String(raw?.systemVoltage || "");
  const batteryType = String(raw?.batteryType || "");
  if (watts === null || !["12", "24"].includes(voltage) || !["lifepo4", "lead"].includes(batteryType)) return null;
  return Object.freeze({ [key]: String(watts), systemVoltage: voltage, batteryType });
}

export function calculatorHandoffTarget(intent, locale) {
  const normalizedLocale = String(locale || "").toLowerCase();
  const nextIntent = NEXT_INTENT[intent];
  const routes = ROUTES[normalizedLocale];
  // A target route alone must never imply that the source calculator exists.
  const target = routes?.[intent] && nextIntent ? routes[nextIntent] : null;
  return target ? Object.freeze({ path: target, intent: nextIntent }) : null;
}

export function buildCalculatorHandoffUrl({ intent, locale, result, inputs, desiredAutonomyDays } = {}) {
  const destination = calculatorHandoffTarget(intent, locale);
  if (!destination) return null;
  // Reuse observed Wh, voltage and chemistry. Never infer desired days of autonomy:
  // the receiving form keeps its own explicit editable default of two days.
  const raw = destination.intent === "solar-sizing" || destination.intent === "battery-capacity"
    ? { dailyWh: result?.dailyWh, systemVoltage: result?.systemVoltage, batteryType: inputs?.batteryType }
    : { panelWatts: result?.solarWatts, systemVoltage: result?.systemVoltage, batteryType: inputs?.batteryType };
  const values = validatedValues(destination.intent, raw, { wholeCzVoltageWh: intent === "voltage-system" && locale === "cs" });
  if (!values) return null;
  // This advisor explicitly asks for autonomy; preserve it, never infer it.
  const days = Number(result?.autonomyDays);
  if (intent === "voltage-system" && (!Number.isInteger(days) || days < 1 || days > 7 || !result?.comparison)) return null;
  const explicitRuntimeDays = intent === "battery-autonomy" && desiredAutonomyDays !== undefined;
  if (desiredAutonomyDays !== undefined && (!explicitRuntimeDays || !/^[1-7]$/.test(String(desiredAutonomyDays)))) return null;
  const params = new URLSearchParams({ mps_from: intent, ...values, ...(intent === "voltage-system" ? {autonomyDays:String(days)} : explicitRuntimeDays ? {autonomyDays:String(desiredAutonomyDays)} : {}) });
  return `${destination.path}?${params.toString()}`;
}

export function applyCalculatorHandoffPrefill({ form, intent, locale, pathname, search } = {}) {
  const languageRoutes = ROUTES[String(locale || "").toLowerCase()];
  if (!languageRoutes || languageRoutes[intent] !== pathname) return null;
  let params;
  try { params = new URLSearchParams(String(search || "").replace(/^\?/, "")); } catch { return null; }
  const sourceIntent = params.get("mps_from");
  if (!sourceIntent || params.getAll("mps_from").length !== 1) return null;
  if (sourceIntent === FRIDGE_GUIDE_SOURCE || sourceIntent === FRIDGE_ESTIMATE_SOURCE || sourceIntent === FRIDGE_CAPACITY_SOURCE || sourceIntent === FRIDGE_SOLAR_SOURCE)
    return applyFridgeGuidePrefill({ form, intent, locale, pathname, params });
  if (Object.hasOwn(TRIP_SOURCES,sourceIntent)) return applyTripSizingPrefill({form,intent,locale,pathname,params});
  const expected = calculatorHandoffTarget(sourceIntent, locale);
  if (!expected || expected.intent !== intent || expected.path !== pathname) return null;
  const key = INPUT_KEYS[intent];
  const transfersDays = sourceIntent === "voltage-system" || (sourceIntent === "battery-autonomy" && params.has("autonomyDays"));
  const keys = [key, "systemVoltage", "batteryType", ...(transfersDays ? ["autonomyDays"] : [])];
  if (keys.some((name) => params.getAll(name).length !== 1)) return null;
  const raw = Object.fromEntries(keys.map((name) => [name, params.get(name)]));
  const checked = validatedValues(intent, raw, { wholeCzVoltageWh: sourceIntent === "voltage-system" && locale === "cs" });
  if (!checked) return null;
  if (transfersDays && (!/^[1-7]$/.test(raw.autonomyDays) || [...params.keys()].some(k=>!["mps_from",...keys].includes(k)))) return null;
  const values = Object.freeze({...checked,...(transfersDays?{autonomyDays:raw.autonomyDays}:{})});
  const fields = keys.map((name) => form?.elements?.namedItem?.(name));
  if (fields.some((field) => !field || typeof field.value !== "string")) return null;
  // All form fields are known on these routes; commit only after the entire
  // transferred state and the destination route pass validation.
  keys.forEach((name, index) => { fields[index].value = values[name]; });
  return Object.freeze({ from: sourceIntent, values });
}
