// Constant measured net battery drain; not a storage recommendation.
export function calculateStandbyDrain({currentMa,days,capacityAh,startSoc,floorSoc}={}){
 const values=[currentMa,days,capacityAh,startSoc,floorSoc];
 if(!values.every(Number.isFinite)||currentMa<0.1||currentMa>10000||!Number.isInteger(days)||days<1||days>365||capacityAh<1||capacityAh>5000||startSoc<0||startSoc>100||floorSoc<0||floorSoc>=startSoc)return null;
 const dailyAh=currentMa*24/1000;
 const budgetAh=capacityAh*(startSoc-floorSoc)/100;
 const demandAh=dailyAh*days;
 return {dailyAh,budgetAh,demandAh,remainingBudgetAh:Math.max(0,budgetAh-demandAh),daysToFloor:budgetAh/dailyAh,exceedsBudget:demandAh>budgetAh+1e-9};
}
function mount(){
 const root=document.querySelector("[data-standby-estimator]");
 if(!root)return;
 const form=root.querySelector("form"),result=root.querySelector("[data-standby-result]"),status=root.querySelector("[data-standby-status]");
 if(!form||!result||!status)return;
 const fmt=new Intl.NumberFormat("cs-CZ",{maximumFractionDigits:2});
 const render=()=>{
  const keys=["currentMa","days","capacityAh","startSoc","floorSoc"];
  const input=Object.fromEntries(keys.map(key=>[key,form.elements.namedItem(key).valueAsNumber]));
  const data=form.checkValidity()?calculateStandbyDrain(input):null;
  result.hidden=!data;
  if(!data){status.textContent="Zadejte platné hodnoty; počáteční nabití musí být vyšší než zvolená spodní hranice.";return;}
  for(const key of ["dailyAh","budgetAh","demandAh","remainingBudgetAh","daysToFloor"]){
   result.querySelector('[data-standby-value="'+key+'"]').textContent=fmt.format(data[key])+(key==="daysToFloor"?" dní":" Ah");
  }
  status.textContent=data.exceedsBudget?"Modelový odběr překračuje zvolený rozpočet.":"Modelový odběr nepřekračuje zvolený rozpočet. To není potvrzení bezpečného skladování.";
 };
 form.addEventListener("submit",event=>{event.preventDefault();render()});
 form.addEventListener("input",()=>{result.hidden=true;status.textContent="Vstupy změněny. Přepočítejte výsledek."});
 form.hidden=false;root.hidden=false;
 render();
}
if(typeof document!=="undefined")mount();
