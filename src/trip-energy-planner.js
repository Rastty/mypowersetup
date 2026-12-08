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

/** Compare isolated, explicitly hypothetical changes using the same daily ledger.
 * No price, SKU, physical installation or hourly energy availability is inferred.
 */
export function compareTripUpgrades(raw={}){
 const baseline=planTripEnergy(raw);
 if(!baseline)return null;
 const meets=p=>!p.belowReserve&&p.totalUnservedWh===0;
 if(meets(baseline))return Object.freeze({baseline,options:Object.freeze([])});
 const options=[];
 const add=(kind,amount,changes)=>{
  const plan=planTripEnergy({...raw,...changes});
  if(!plan)return;
  options.push(Object.freeze({kind,amount,plan,meetsGoal:meets(plan)}));
 };
 if(Number(raw.startPct)<100)add("start",100,{startPct:100});
 for(const pct of [10,20]){
  const days=raw.days.map(day=>({...day,loadWh:Math.ceil(Number(day.loadWh)*(100-pct)/100)}));
  if(days.some((day,i)=>day.loadWh<Number(raw.days[i].loadWh)))add("saving",pct,{days});
 }
 for(const wp of [200,400]){
  if(Number(raw.panelWp)+wp<=5000)add("solar",wp,{panelWp:Number(raw.panelWp)+wp});
 }
 for(const wh of [640,1280]){
  if(Number(raw.capacityWh)+wh<=50000)add("battery",wh,{capacityWh:Number(raw.capacityWh)+wh});
 }
 return Object.freeze({baseline,options:Object.freeze(options)});
}
