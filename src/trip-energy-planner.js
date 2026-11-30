// Daily net energy ledger, not an hourly SOC simulation or electrical design.
function numeric(value,min,max,step=1){
 if(value==null||String(value).trim()==="")return null;
 const n=Number(value);
 return Number.isFinite(n)&&n>=min&&n<=max&&Math.abs(n/step-Math.round(n/step))<1e-8?n:null;
}
export function planTripEnergy(raw={}){
 const capacityWh=numeric(raw.capacityWh,100,50000),startPct=numeric(raw.startPct,0,100),reservePct=numeric(raw.reservePct,0,100),panelWp=numeric(raw.panelWp,0,5000),efficiency=numeric(raw.efficiency,50,90,5);
 if([capacityWh,startPct,reservePct,panelWp,efficiency].includes(null)||!Array.isArray(raw.days)||raw.days.length<1||raw.days.length>7)return null;
 const reserveWh=capacityWh*reservePct/100;
 let balanceWh=capacityWh*startPct/100,minimumWh=balanceWh,totalUnservedWh=0,totalSpillWh=0;
 const rows=[];
 for(const day of raw.days){
  const loadWh=numeric(day.loadWh,0,20000),sunHours=numeric(day.sunHours,0,8,.5),driveWh=numeric(day.driveWh,0,20000),shoreWh=numeric(day.shoreWh,0,20000);
  if([loadWh,sunHours,driveWh,shoreWh].includes(null))return null;
  const solarWh=panelWp*sunHours*efficiency/100;
  const netWh=solarWh+driveWh+shoreWh-loadWh;
  const rawEnd=balanceWh+netWh,unservedWh=Math.max(0,-rawEnd),spillWh=Math.max(0,rawEnd-capacityWh);
  const endWh=Math.min(capacityWh,Math.max(0,rawEnd));
  rows.push(Object.freeze({startWh:balanceWh,loadWh,solarWh,driveWh,shoreWh,netWh,endWh,endPct:endWh/capacityWh*100,belowReserve:endWh<reserveWh,unservedWh,spillWh}));
  balanceWh=endWh;minimumWh=Math.min(minimumWh,endWh);totalUnservedWh+=unservedWh;totalSpillWh+=spillWh;
 }
 return Object.freeze({capacityWh,reserveWh,minimumWh,minimumPct:minimumWh/capacityWh*100,endWh:balanceWh,endPct:balanceWh/capacityWh*100,totalUnservedWh,totalSpillWh,belowReserve:minimumWh<reserveWh,rows:Object.freeze(rows)});
}
