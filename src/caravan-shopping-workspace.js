// A view over the existing purchase-ready DOM. No new merchant links, prices,
// recommendation selection, browser storage or purchase/commission analytics.
// A fresh rendered plan resets the shopper's manual checklist.
const COPY=Object.freeze({
 cs:{title:"Vyřiďte nákup krok za krokem",progress:(n,a)=>`${n} z ${a} nákupních položek vyřízeno`,missing:n=>`${n} dalších kategorií bez nákupní možnosti`,mark:"Označit jako vyřízené",done:"Vyřízeno",next:"Další nevyřízená položka",all:"Všechny dostupné položky označeny",note:"Zaškrtněte až po vlastním vyřízení položky. Stav se při novém výpočtu resetuje; nepotvrzuje objednávku, sklad ani kompatibilitu. Každý obchod má vlastní objednávku a dopravu.",shop:i=>`Obchod ${i}`,go:n=>`Přejít na: ${n}`},
 sk:{title:"Vybavte nákup krok za krokom",progress:(n,a)=>`${n} z ${a} nákupných položiek vybavených`,missing:n=>`${n} ďalších kategórií bez nákupnej možnosti`,mark:"Označiť ako vybavené",done:"Vybavené",next:"Ďalšia nevybavená položka",all:"Všetky dostupné položky označené",note:"Začiarknite až po vlastnom vybavení položky. Stav sa pri novom výpočte resetuje; nepotvrdzuje objednávku, sklad ani kompatibilitu. Každý obchod má vlastnú objednávku a dopravu.",shop:i=>`Obchod ${i}`,go:n=>`Prejsť na: ${n}`},
 pl:{title:"Zrealizuj zakupy krok po kroku",progress:(n,a)=>`${n} z ${a} pozycji zakupowych załatwionych`,missing:n=>`${n} pozostałych kategorii bez oferty`,mark:"Oznacz jako załatwione",done:"Załatwione",next:"Następna niezałatwiona pozycja",all:"Wszystkie dostępne pozycje oznaczone",note:"Zaznacz po samodzielnym załatwieniu pozycji. Nowe obliczenie zeruje listę; nie potwierdza zamówienia, dostępności ani zgodności. Każdy sklep ma osobne zamówienie i dostawę.",shop:i=>`Sklep ${i}`,go:n=>`Przejdź do: ${n}`}
});
function element(doc,tag,cls,text){
 const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;
}
function goToRow(entry){
 if(!entry.row.isConnected||!entry.link.isConnected)return;
 entry.row.scrollIntoView({block:"start",behavior:"auto"});
 entry.link.focus({preventScroll:true});
}
export function mountCaravanShoppingWorkspace(root=document){
 const target=root.querySelector("#caravan-buyer-checklist"),locale=root.documentElement?.lang;
 if(!target||!Object.hasOwn(COPY,locale))return;
 const copy=COPY[locale],doc=target.ownerDocument;
 let mounted=null;
 const refresh=()=>{
  const section=target.querySelector(".caravan-buying-plan");
  if(section===mounted)return;
  mounted=section;
  const list=section?.querySelector(".caravan-buying-plan-rows");
  if(!list)return;
  const rows=[...list.querySelectorAll("li[data-buying-category]")];
  const entries=rows.flatMap(row=>{
   if(!row.classList.contains("is-ready"))return [];
   const link=row.querySelector('a.caravan-buying-plan-link[data-affiliate-click][data-source="caravan-plan"][data-product-id][data-merchant]');
   const quantity=Number(row.dataset.shoppingQuantity);
   if(!link||!link.dataset.productId||!link.dataset.merchant||!Number.isSafeInteger(quantity)||quantity<1)return [];
   return [{row,link,merchant:link.dataset.merchant,label:row.querySelector(".caravan-buying-plan-item strong")?.textContent?.trim()||row.dataset.buyingCategory,quantity,checked:false}];
  });
  if(!entries.length)return;
  const panel=element(doc,"section","caravan-shopping-workspace");
  const title=element(doc,"h5","caravan-shopping-title",copy.title);
  panel.append(title);
  const status=element(doc,"p","caravan-shopping-progress-text");
  const meter=element(doc,"progress","caravan-shopping-progress");meter.max=entries.length;meter.value=0;meter.setAttribute("aria-label",copy.title);
  panel.append(status,meter);
  if(rows.length>entries.length)panel.append(element(doc,"p","caravan-shopping-missing",copy.missing(rows.length-entries.length)));
  const groups=new Map();
  for(const entry of entries){
   if(!groups.has(entry.merchant))groups.set(entry.merchant,[]);
   groups.get(entry.merchant).push(entry);
  }
  // Existing store summary already supplies localized shop names and verified
  // currency-separated amounts. Do not derive another price from links.
  const sourceGroups=new Map([...section.querySelectorAll("[data-store-group]")].map(node=>[node.dataset.storeGroup,node]));
  const shopList=element(doc,"ul","caravan-shopping-shops");
  const counters=[];
  let index=0;
  for(const [merchant,items] of groups){
   index++;
   const source=sourceGroups.get(merchant);
   const name=source?.querySelector("strong")?.textContent?.trim()||copy.shop(index);
   const sourceCount=Number(source?.querySelector("span")?.textContent?.match(/^\d+/)?.[0]);
   const amount=sourceCount===items.length?source?.querySelector(".caravan-store-amount")?.textContent?.trim():null;
   const group=element(doc,"li","caravan-shopping-shop");
   const head=element(doc,"div","caravan-shopping-shop-head");
   head.append(element(doc,"strong","",name));
   const count=element(doc,"span","caravan-shopping-shop-count");
   head.append(count);group.append(head);
   if(amount)group.append(element(doc,"p","caravan-shopping-shop-amount",amount));
   const links=element(doc,"div","caravan-shopping-shop-links");
   for(const entry of items){
    const button=element(doc,"button","caravan-shopping-jump",`${entry.quantity}× ${entry.label}`);
    button.type="button";button.setAttribute("aria-label",copy.go(entry.label));button.addEventListener("click",()=>goToRow(entry));links.append(button);
    entry.jump=button;
   }
   group.append(links);shopList.append(group);counters.push({items,count});
  }
  panel.append(shopList);
  const next=element(doc,"button","caravan-shopping-next",copy.next);next.type="button";
  next.addEventListener("click",()=>{const entry=entries.find(x=>!x.checked);if(entry)goToRow(entry);});
  panel.append(next,element(doc,"p","caravan-shopping-note",copy.note));
  const update=()=>{
   const done=entries.filter(x=>x.checked).length;
   status.textContent=copy.progress(done,entries.length);meter.value=done;
   for(const {items,count} of counters)count.textContent=items.filter(x=>x.checked).length+"/"+items.length;
   next.disabled=done===entries.length;next.textContent=next.disabled?copy.all:copy.next;
  };
  for(const entry of entries){
   const label=element(doc,"label","caravan-shopping-check");
   const check=element(doc,"input");check.type="checkbox";
   check.setAttribute("aria-label",copy.mark+": "+entry.label);
   const text=element(doc,"span","",copy.mark);
   label.append(check,text);
   check.addEventListener("change",()=>{
    if(!section.isConnected)return;
    entry.checked=check.checked;text.textContent=check.checked?copy.done:copy.mark;
    entry.row.classList.toggle("is-shopping-done",check.checked);
    entry.jump.classList.toggle("is-shopping-done",check.checked);
    update();
   });
   entry.row.append(label);
  }
  section.insertBefore(panel,list);update();
 };
 refresh();
 // Other result helpers insert controls inside the section. Only observe the
 // top-level replacement, never our own mutations.
 new MutationObserver(refresh).observe(target,{childList:true});
}
if(typeof document!=="undefined")mountCaravanShoppingWorkspace(document);
