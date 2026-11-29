// Model of electrical demand, not actual measured refrigerator consumption.
function numberInRange(value,min,max) {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}
export function estimateFridgeConsumption(input = {}) {
  if (input.mode === "measured") return measuredConsumption(input);
  if (input.mode != null && input.mode !== "estimate") return null;
  const voltage = numberInRange(input.voltage,12,24);
  const amps = numberInRange(input.amps,0.1,30);
  const duty = numberInRange(input.duty,0,100);
  const otherWh = numberInRange(input.otherWh,0,20000);
  if (![12,24].includes(voltage) || amps === null || duty === null || otherWh === null ||
      !Number.isInteger(duty) || !Number.isInteger(otherWh) ||
      Math.abs(amps * 10 - Math.round(amps * 10)) > 1e-8) return null;
  // Integer arithmetic in tenths of A, percent and 24 hours avoids upward rounding
  // a result exactly on a 10Wh step due to binary floating point noise.
  const fridgeMilliWh = voltage * Math.round(amps * 10) * 24 * duty;
  const totalMilliWh = fridgeMilliWh + otherWh * 1000;
  const handoffWh = Math.ceil(totalMilliWh / 10000) * 10;
  return Object.freeze({
    fridgeWh: fridgeMilliWh / 1000,
    totalWh: totalMilliWh / 1000,
    handoffWh: totalMilliWh >= 50000 && totalMilliWh <= 20000000 ? handoffWh : null,
  });
}

// Normalize a full-day-or-longer observation to Wh/24h. Integer milliWh
// arithmetic keeps exact transfer steps; no rounding down before sizing.
function measuredConsumption(input) {
  const hours=numberInRange(input.measuredHours,24,168);
  const energy=numberInRange(input.measuredEnergy,0,input.energyUnit==="kwh"?140:140000);
  const otherWh=numberInRange(input.otherWh,0,20000);
  if (!["wh","kwh"].includes(input.energyUnit) || hours===null || !Number.isInteger(hours) || energy===null || otherWh===null || !Number.isInteger(otherWh)) return null;
  const thousandths=Math.round(energy*1000);
  if(Math.abs(energy*1000-thousandths)>1e-6)return null;
  const milliWh=thousandths*(input.energyUnit==="kwh"?1000:1);
  const fridgeNumerator=milliWh*24;
  const totalNumerator=fridgeNumerator+otherWh*1000*hours;
  return Object.freeze({
    fridgeWh:fridgeNumerator/(1000*hours),
    totalWh:totalNumerator/(1000*hours),
    handoffWh:totalNumerator>=50000*hours&&totalNumerator<=20000000*hours?Math.ceil(totalNumerator/(10000*hours))*10:null,
  });
}
