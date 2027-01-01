const RO_GROWTH_CONTENT = Object.freeze({
  "/ro/ghiduri/capacitate-baterie-autorulota/": Object.freeze({
    title: "Ce capacitate trebuie să aibă bateria unei autorulote?",
    description: "Calculează bateria unei autorulote în Wh și Ah, cu autonomie, marjă de siguranță, LiFePO4 vs AGM și alegerea între 12 V și 24 V.",
    body: `
<section data-ro-search-growth="capacitate-baterie-autorulota">
  <h2>Răspunsul scurt: începe cu Wh pe zi, nu cu Ah</h2>
  <p>O baterie de 100 Ah nu este automat „prea mică”, iar una de 300 Ah nu este automat „mai bună”. Mai întâi trebuie estimată energia consumată într-o zi. Abia apoi contează numărul de zile fără încărcare, tensiunea sistemului și partea din capacitatea nominală pe care vrei să o folosești în mod normal.</p>
  <p>MyPowerSetup folosește pentru dimensionare relația <strong>energie nominală baterie ≈ consum zilnic × zile de autonomie × 1,15 ÷ fracția utilizabilă</strong>. Modelul folosește 80% capacitate utilizabilă pentru LiFePO₄ și 50% pentru AGM/plumb. Acestea sunt ipoteze de proiectare ale calculatorului; limitele producătorului și BMS-ul bateriei reale au prioritate.</p>

  <h2>Exemplu: 830 Wh/zi și două zile de autonomie</h2>
  <p>Un frigider cu compresor poate reprezenta aproximativ 450 Wh/zi, un laptop 260 Wh, iluminatul 90 Wh și pompa de apă 30 Wh. Totalul exemplului este <strong>830 Wh/zi</strong>.</p>
  <ul>
    <li><strong>LiFePO₄:</strong> 830 × 2 × 1,15 ÷ 0,80 ≈ 2 386 Wh nominal; calculatorul rotunjește conservator la aproximativ 2 400 Wh.</li>
    <li><strong>AGM/plumb:</strong> 830 × 2 × 1,15 ÷ 0,50 ≈ 3 818 Wh nominal; calculatorul rotunjește la aproximativ 3 900 Wh.</li>
  </ul>
  <p>Conversia în Ah se face numai după ce știi tensiunea. 2 400 Wh înseamnă aproximativ 200 Ah la 12 V, dar aproximativ 100 Ah la 24 V.</p>

  <h2>Când merită luat în calcul un sistem de 24 V</h2>
  <p>Pentru aceeași putere, un sistem de 24 V cere aproximativ jumătate din curentul unui sistem de 12 V. Asta poate reduce pierderile și poate face mai realistă cablarea la puteri mari. În modul automat, MyPowerSetup trece la 24 V când bateria calculată depășește 2 400 Wh sau când invertorul necesar depășește 1 200 W.</p>
  <p>Nu este o regulă universală de instalație. Înainte de a schimba tensiunea trebuie verificate toate echipamentele: consumatori DC, MPPT, încărcător DC-DC, încărcător de la 230 V și invertor.</p>

  <h2>Ce verifici înainte să cumperi bateria</h2>
  <ul>
    <li>consumul real în Wh/zi și autonomia dorită;</li>
    <li>tensiunea nominală a sistemului;</li>
    <li>curentul maxim continuu și de vârf al BMS-ului;</li>
    <li>curentul maxim de încărcare;</li>
    <li>comportamentul la temperaturi joase;</li>
    <li>compatibilitatea cu MPPT, DC-DC și încărcătorul de 230 V;</li>
    <li>dimensiunile, masa, bornele și spațiul disponibil.</li>
  </ul>

  <h2>Nu presupune că solarul va fi disponibil în fiecare zi</h2>
  <p>Autonomia bateriei trebuie să acopere scenariul pentru care chiar vrei independență. Dacă alegi două zile de autonomie, nu presupune că în fiecare dintre ele panourile vor produce suficient sau că vei conduce destul pentru DC-DC. Vremea, umbrirea, staționarea și traseul pot reduce încărcarea.</p>
  <p>O abordare robustă este să dimensionezi bateria pentru perioada fără sursă sigură de încărcare, apoi să tratezi solarul, alternatorul și 230 V ca modalități de refacere a energiei. Astfel nu dublezi artificial beneficiul aceleiași energii în calcul.</p>

  <h2>Verifică bateria împreună cu invertorul și sursele de încărcare</h2>
  <p>Capacitatea în Wh spune câtă energie este stocată, dar nu spune cât curent poate livra bateria. Un invertor puternic poate cere un curent continuu sau de vârf pe care BMS-ul unei baterii mari, dar cu limită mică de curent, nu îl permite. Verifică împreună energia, curentul de descărcare și <a href="/ro/ghiduri/invertor-autorulota-putere/">cerința invertorului</a>.</p>
  <p>Pe partea de încărcare, adună curenții posibili de la <a href="/ro/ghiduri/regulator-mppt-autorulota/">MPPT</a>, <a href="/ro/ghiduri/incarcator-dc-dc-autorulota/">DC-DC</a> și încărcătorul de 230 V. Dacă pot funcționa simultan, bateria și BMS-ul trebuie să accepte curentul total sau sistemul trebuie configurat astfel încât să îl limiteze.</p>
  <p>După alegerea scenariului, introdu consumul în <a href="/ro/#calculator-preview">calculatorul MyPowerSetup</a> și tratează rezultatul ca cerință de sistem, nu ca recomandare de cumpărare bazată doar pe Ah.</p>

<section class="example" data-expansion-battery-guide="ro" data-live-offers="0"><h2>Trei exemple de baterii LiFePO₄ pentru alegerea corectă</h2><p>În scenariul de 830 Wh/zi pentru două zile, necesarul calculat este de circa 2.386 Wh nominal. O baterie de 12,8 V / 200 Ah și una de 25,6 V / 100 Ah stochează nominal câte 2.560 Wh. Varianta de 25,6 V / 200 Ah are 5.120 Wh; merită analizată dacă autonomia cerută este mai mare. Nu schimba tensiunea instalației doar pentru un preț mai mic. Aceste valori sunt calcule, nu măsurători ale autonomiei.</p><p>Verifică separat curentul BMS, încărcarea, dimensiunile, temperatura și instalația; nu sunt recomandări universale. Linkuri afiliate: putem primi comision. Confirmă prețul, stocul și livrarea în România la comerciant.</p><p data-battery-guide-fallback>Momentan nu avem o ofertă verificată recent.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20261230-eu1"></script></section>
</section>`,
    faq: Object.freeze([
      ["De câți Ah am nevoie în autorulotă?", "Nu există un număr universal. Calculează mai întâi consumul în Wh/zi, autonomia, chimia bateriei și tensiunea sistemului, apoi convertește energia nominală necesară în Ah."],
      ["200 Ah la 12 V înseamnă același lucru ca 200 Ah la 24 V?", "Nu. La 24 V, aceeași valoare de 200 Ah reprezintă aproximativ dublul energiei nominale față de 12 V."],
      ["Pot înlocui direct o baterie AGM cu LiFePO4?", "Nu întotdeauna. Trebuie verificate profilurile de încărcare, alternatorul sau DC-DC-ul, MPPT-ul, încărcătorul de 230 V, cablurile și limitele BMS."],
    ]),
  }),

  "/ro/ghiduri/cate-panouri-solare-autorulota/": Object.freeze({
    title: "Câte panouri solare sunt necesare pentru o autorulotă?",
    description: "Dimensionează puterea solară a autorulotei din consumul zilnic, sezon, pierderi, spațiul de pe plafon și limitele regulatorului MPPT.",
    body: `
<section data-ro-search-growth="cate-panouri-solare-autorulota">
  <h2>Puterea panourilor pornește de la consumul zilnic</h2>
  <p>Întrebarea „ajung 200 W?” nu are un răspuns corect fără consum. MyPowerSetup pornește de la Wh/zi și aplică ore solare echivalente pe sezon, 75% eficiență globală și o marjă suplimentară de 15%.</p>
  <p>Formula de planificare este <strong>Wp ≈ Wh/zi × 1,15 ÷ (ore solare echivalente × 0,75)</strong>, apoi rezultatul este rotunjit în sus. Este o estimare conservatoare, nu o promisiune de producție.</p>

  <h2>Exemplu pentru 900 Wh consumați pe zi</h2>
  <ul>
    <li><strong>Vară, 4,5 h echivalente:</strong> aproximativ 307 W calculați → circa 350 Wp după rotunjire.</li>
    <li><strong>Primăvară/toamnă, 3 h:</strong> aproximativ 460 W → circa 500 Wp.</li>
    <li><strong>Iarnă, 1,5 h:</strong> aproximativ 920 W → circa 950 Wp.</li>
  </ul>
  <p>Valorile sezoniere din calculator sunt ipoteze generale. Pentru un loc și o lună concrete din România sau din țara în care călătorești, compară rezultatul cu <a href="https://joint-research-centre.ec.europa.eu/pvgis-online-tool_en" rel="external noopener">PVGIS al Comisiei Europene</a>.</p>

  <h2>Plafonul autorulotei poate deveni limita reală</h2>
  <p>Puterea calculată trebuie să încapă fizic. Măsoară zona liberă dintre trape, antene, aer condiționat și alte echipamente. Umbra parțială poate reduce producția mult mai mult decât sugerează simpla suprafață ocupată.</p>
  <p>Dacă necesarul calculat nu încape, nu presupune că un panou mai mic va produce aceeași energie. Redu consumul sau combină sursele: solar la staționare, DC-DC în mers și 230 V atunci când este disponibil.</p>

  <h2>Serie, paralel și limitele MPPT</h2>
  <p>Panourile legate în serie adună tensiunile, iar cele legate în paralel adună curenții. De aceea puterea totală în Wp nu este suficientă pentru alegerea regulatorului. Trebuie verificate Voc și Isc pentru configurația reală și limita de tensiune a MPPT-ului inclusiv la temperaturi scăzute.</p>

  <h2>Producția trebuie comparată cu bateria și celelalte surse</h2>
  <p>Un sistem solar nu trebuie judecat doar după Wp. Întreabă câtă energie trebuie refăcută zilnic și câtă rezervă are bateria. Dacă stai mai multe zile pe loc, solarul devine sursa principală de refacere. Dacă conduci zilnic, un <a href="/ro/ghiduri/incarcator-dc-dc-autorulota/">DC-DC dimensionat corect</a> poate acoperi o parte importantă din consum.</p>
  <p>O baterie mare poate masca temporar un solar insuficient, dar nu rezolvă bilanțul energetic pe termen lung. Invers, un câmp solar mare nu ajută mult dacă bateria sau MPPT-ul nu pot accepta curentul disponibil.</p>

  <h2>Umbra și orientarea schimbă rezultatul real</h2>
  <p>Un panou umbrit de trapă, antenă sau aer condiționat poate limita producția unei părți mai mari din ansamblu, în funcție de construcția panoului și de legarea șirurilor. Lasă distanță față de obiectele care creează umbră și gândește traseul cablurilor înainte de fixarea panourilor.</p>
  <p>Pentru că autorulota nu stă mereu orientată optim, calculul trebuie privit ca o țintă de proiectare. Verificarea în PVGIS ajută cu resursa solară locală, dar nu poate cunoaște umbra reală de pe plafonul tău.</p>

  <h2>Greșeli frecvente la dimensionarea solarului</h2>
  <ul>
    <li>alegerea panourilor înainte de calcularea consumului în Wh/zi;</li>
    <li>folosirea aceleiași producții estimate pentru vară și iarnă;</li>
    <li>ignorarea suprafeței, umbrelor și spațiului pentru service;</li>
    <li>verificarea Wp fără Voc și Isc;</li>
    <li>dimensionarea MPPT-ului fără tensiunea bateriei;</li>
    <li>presupunerea că panourile vor produce permanent puterea nominală;</li>
    <li>ignorarea DC-DC-ului și a încărcării de la 230 V în bilanțul complet.</li>
  </ul>
  <p>Pornește cu <a href="/ro/#calculator-preview">calculatorul MyPowerSetup</a>, apoi verifică configurația finală împreună cu ghidul pentru <a href="/ro/ghiduri/regulator-mppt-autorulota/">regulatorul MPPT</a>.</p>
<section class="example" id="solar-panel-comparison" data-solar-guide-market="ro" data-live-offers="0">
<h2>Panou flexibil sau pliabil: 100 Wp, două moduri de utilizare</h2><p>Dacă plafonul este aglomerat sau parchezi des la umbră, compară masa, dimensiunile și limitele electrice, nu doar puterea nominală. Iată două modele concrete de la ALLPOWERS.</p>
<div role="region" aria-label="Panou flexibil sau pliabil: 100 Wp, două moduri de utilizare" tabindex="0" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th scope="col">Caracteristică</th><th scope="col">SF100 flexibil</th><th scope="col">SE100 pliabil</th></tr></thead><tbody><tr><th scope="row">Putere nominală</th><td>100 Wp</td><td>100 Wp</td></tr><tr><th scope="row">Dimensiuni deschis</th><td>100,78 × 57,98 cm</td><td>105 × 58,7 cm</td></tr><tr><th scope="row">Masă</th><td>2,39 kg</td><td>3,8 kg</td></tr><tr><th scope="row">Tensiune în gol (Voc)</th><td>30,6 V</td><td>24,48 V</td></tr><tr><th scope="row">Curent de scurtcircuit (Isc)</th><td>4,58 A</td><td>5,33 A</td></tr></tbody></table></div>
<p>SF100 este cu 1,41 kg mai ușor și are profil redus; poate fi potrivit pentru un suport corespunzător. SE100 are suport reglabil, iar pliat măsoară aproximativ 58,7 × 58,7 cm; poți așeza panoul la soare când autorulota rămâne la umbră. Depozitează-l în siguranță în timpul mersului. Datele sunt ale producătorului, nu măsurători proprii. <a href="https://iallpowers.eu/products/allpowers-sf100-flexible-solar-panel-100w">fișa SF100</a> · <a href="https://iallpowers.eu/products/solax-se100">fișa SE100</a>.</p>
<h3>400 Wp pe plafon sau 100 Wp pe sol?</h3><p>La 4,5 ore solare echivalente și randament de 75%, un panou de 100 Wp produce în model aproximativ 338 Wh/zi, iar 400 Wp aproximativ 1.350 Wh. La 3 ore, valorile devin 225 și 900 Wh. Pentru consumul de 900 Wh/zi de mai sus, 400 Wp la trei ore acoperă doar consumul modelat, fără marja de 15%. Patru SF100 cântăresc 9,56 kg și acoperă circa 2,34 m² fără spațiu de montaj sau distanțe. Panoul mobil nu înlocuiește automat un ansamblu fix.</p>
<p>Tensiunea nominală a bateriei nu este Voc-ul panoului. Înainte de cumpărare, verifică Voc la rece, Isc, limitele MPPT sau ale intrării solare a stației, conectorii, montajul și curentul de încărcare. Comparația nu este o schemă de instalare sau o garanție de producție. <a href="/ro/#calculator-preview">Calculează puterea necesară pentru consumul tău →</a></p>
<h3>Compară panoul individual cu setul de patru</h3><p>Ofertele provin din ultima actualizare reușită a catalogului, în EUR, fără costurile instalării. Linkurile sunt afiliate; putem primi comision din cumpărături. Confirmă prețul actual, stocul și livrarea în România la comerciant.</p>
<p data-sk-solar-fallback>Momentan nu avem o ofertă verificată recent. Comparația tehnică rămâne disponibilă.</p>
<script type="module" src="/src/sk-solar-guide-offers.js?v=20261231-eu2"></script>
</section>
</section>`,
    faq: Object.freeze([
      ["Sunt suficienți 200 W de panouri pentru autorulotă?", "Pot fi suficienți pentru un consum redus și condiții bune de vară, dar dimensionarea corectă pornește de la Wh/zi și sezon."],
      ["Pot folosi același calcul solar pentru vară și iarnă?", "Nu este recomandat. Producția disponibilă diferă mult după sezon, locație, orientare și umbrire."],
      ["Aleg întâi panourile sau MPPT-ul?", "Poți estima întâi puterea solară necesară, dar configurația finală de panouri și MPPT trebuie verificată împreună pentru Wp, Voc, Isc și tensiunea bateriei."],
    ]),
  }),

  "/ro/ghiduri/lifepo4-sau-agm-autorulota/": Object.freeze({
    title: "LiFePO4 sau AGM în autorulotă?",
    description: "Compară LiFePO4 și AGM pentru autorulotă după energie utilizabilă, capacitate, masă, încărcare, BMS și compatibilitatea instalației.",
    body: `
<section data-ro-search-growth="lifepo4-sau-agm-autorulota">
  <h2>Compară energia utilizabilă, nu doar Ah</h2>
  <p>Două baterii de 100 Ah nu oferă neapărat aceeași rezervă practică. Pentru dimensionare contează tensiunea, energia nominală, cât din ea este planificat să fie folosit și dacă sistemul de încărcare este compatibil.</p>
  <p>MyPowerSetup folosește ca ipoteză conservatoare <strong>80% capacitate utilizabilă pentru LiFePO₄ și 50% pentru AGM/plumb</strong>. Fișa tehnică și BMS-ul modelului real rămân referința finală.</p>

  <h2>Același consum poate cere capacități nominale foarte diferite</h2>
  <p>În exemplul cu 830 Wh/zi, două zile de autonomie și 15% rezervă, modelul cere aproximativ 2,4 kWh nominal în LiFePO₄ și aproximativ 3,9 kWh în AGM/plumb. Diferența se vede apoi în Ah, masă și spațiul ocupat.</p>
  <p>Pentru o autorulotă, masa este importantă deoarece fiecare kilogram de instalație intră în sarcina utilă a vehiculului. Compară masa reală din fișele produselor, nu doar tehnologia bateriei.</p>

  <h2>Trecerea la LiFePO4 nu este automat plug-and-play</h2>
  <p>Verifică toate sursele de încărcare: alternator sau releu existent, DC-DC, regulator solar și încărcător de 230 V. Confirmă tensiunile de încărcare și curentul maxim acceptat de BMS. La unele baterii, încărcarea la temperaturi joase trebuie blocată sau gestionată de BMS.</p>
  <p>Un sistem care a funcționat cu AGM poate necesita schimbări chiar dacă noua baterie încape în același loc.</p>

  <h2>Când AGM poate rămâne o alegere rezonabilă</h2>
  <p>AGM poate avea sens într-o instalație mică, folosită rar, deja compatibilă și unde costul inițial este mai important decât masa sau energia utilizabilă. Alegerea corectă nu este o tehnologie „câștigătoare”, ci soluția care acoperă consumul și încărcarea reală fără compromisuri inutile.</p>

  <h2>Costul real nu este doar prețul bateriei</h2>
  <p>Compară costul întregii conversii. O baterie LiFePO₄ poate cere un DC-DC nou, alt profil de încărcare la 230 V, modificări ale regulatorului solar sau cabluri și protecții diferite. Invers, o baterie AGM cu capacitate nominală mai mare poate ocupa mai mult spațiu și poate adăuga masă pentru aceeași energie planificată ca utilizabilă.</p>
  <p>Înainte de cumpărare, compară două configurații complete care oferă aceeași autonomie. Abia atunci vezi dacă diferența de preț inițial compensează masa, capacitatea utilizabilă, viteza de încărcare și modificările necesare instalației.</p>

  <h2>Temperatura și încărcarea trebuie tratate separat</h2>
  <p>Nu confunda posibilitatea de descărcare la rece cu posibilitatea de încărcare la rece. Limitele diferă de la un model la altul, iar unele baterii LiFePO₄ folosesc BMS-ul pentru a bloca încărcarea în condiții nepotrivite. Dacă autorulota este folosită iarna, verifică explicit limitele din fișa tehnică și locul fizic al bateriei.</p>
  <p>Pentru AGM, verifică de asemenea tensiunile și compensarea de temperatură cerute de producător. Nu copia setările unei alte baterii doar pentru că are aceeași tensiune nominală.</p>

<section class="example" data-expansion-component-guide="ro" data-component-kind="winter_battery" data-live-offers="0"><h2>Merită autoîncălzirea iarna? Două baterii concrete de 100 Ah</h2><p>Pentru modelul standard producătorul indică încărcarea între 0 și 50 °C. Varianta cu autoîncălzire necesită cel puțin 15 A de la sursa de încărcare pentru a încălzi celulele și oprește încălzirea la +5 °C. Într-o dimineață rece, un panou solar slab poate să nu pornească încălzirea. Verifică temperatura bateriei, nu doar pe cea a aerului.</p><p>Ambele au nominal 12,8 V × 100 Ah = 1 280 Wh. Cu 80% utilizare planificată rezultă 1 024 Wh; la 600 Wh/zi, două zile înseamnă 1 200 Wh. O singură baterie nu este suficientă nici înainte de pierderi. Este un exemplu de calcul, nu un test la frig sau o garanție de autonomie. Încălzirea nu mărește capacitatea nominală. Standardul poate fi suficient într-un compartiment temperat; dacă bateria poate îngheța, confirmă protecția la încărcare, curentul necesar încălzirii și manualul modelului.</p><p>Fișe ale producătorului: <a href="https://www.ipowerqueen.de/en/products/power-queen-12v-100ah-lifepo4-deep-cycle-battery" rel="nofollow noopener">Power Queen 100 Ah Deep Cycle</a> · <a href="https://www.ipowerqueen.de/en/products/power-queen-12v-100ah-self-heating-lifepo4-battery" rel="nofollow noopener">Power Queen 100 Ah Self-Heating</a>.</p><p><strong>Linkuri de afiliere: putem primi comision dacă achiziționezi. Verifică prețul final în EUR, livrarea în România și disponibilitatea în coș.</strong> <a href="https://www.ipowerqueen.de/en/pages/shipping-policy" rel="nofollow noopener">Condiții de livrare în UE</a>.</p><p data-component-guide-fallback>Nu avem momentan o ofertă suficient de recentă și verificată. Compară fișele celor două modele.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20261231-cold-eu"></script></section>
  <h2>Checklist înainte de conversia AGM → LiFePO4</h2>
  <ul>
    <li>calculează necesarul real în Wh, nu cumpăra după Ah existenți;</li>
    <li>confirmă tensiunea sistemului și curentul continuu/pic cerut de invertor;</li>
    <li>verifică limita de descărcare și de încărcare a BMS-ului;</li>
    <li>verifică alternatorul și <a href="/ro/ghiduri/incarcator-dc-dc-autorulota/">încărcătorul DC-DC</a>;</li>
    <li>verifică profilul <a href="/ro/ghiduri/regulator-mppt-autorulota/">MPPT-ului</a> și al încărcătorului de 230 V;</li>
    <li>verifică funcționarea la temperaturi joase;</li>
    <li>compară masa, dimensiunile, bornele și fixarea;</li>
    <li>confirmă cablurile și siguranțele pentru curenții reali.</li>
  </ul>
  <p>Folosește <a href="/ro/#calculator-preview">calculatorul MyPowerSetup</a> pentru a compara energia necesară înainte să alegi chimia bateriei.</p>


  <h2>Puterea PV admisă depinde și de tensiunea bateriei</h2>
  <p>Același model de regulator poate avea o putere fotovoltaică nominală diferită la 12 V și la 24 V, deoarece limita de curent de încărcare rămâne aceeași. De aceea nu este suficient să spui „am un MPPT de 30 A” fără să precizezi tensiunea bateriei și puterea panourilor.</p>
  <p>După ce calculatorul estimează curentul necesar, verifică în fișa modelului concret puterea PV permisă, tensiunea maximă Voc și curentul maxim Isc. Toate aceste limite trebuie respectate simultan.</p>

  <h2>Isc și protecția nu se verifică din puterea în Wp</h2>
  <p>Două configurații cu aceeași putere totală pot avea curenți de scurtcircuit foarte diferiți. În paralel, Isc-urile șirurilor se adună. Verifică limita de intrare a regulatorului și cerințele de protecție ale producătorului; nu deduce siguranțele doar din puterea nominală a panourilor.</p>
  <p>La cablurile dintre panouri și MPPT contează curentul, lungimea, temperatura și căderea de tensiune. Pe partea bateriei, dimensionează cablul pentru curentul maxim de încărcare al regulatorului.</p>

  <h2>Checklist înainte de cumpărarea MPPT-ului</h2>
  <ul>
    <li>tensiunea nominală a bateriei: 12 V sau 24 V;</li>
    <li>puterea totală Wp a configurației finale;</li>
    <li>Voc maxim al șirului inclusiv la temperatură scăzută;</li>
    <li>Isc maxim al configurației serie/paralel;</li>
    <li>curentul de încărcare cerut pe partea bateriei;</li>
    <li>puterea PV admisă la tensiunea bateriei alese;</li>
    <li>profil de încărcare compatibil cu bateria și BMS-ul;</li>
    <li>cabluri, siguranțe și montaj conform manualului.</li>
  </ul>
  <p>Leagă alegerea de ghidul pentru <a href="/ro/ghiduri/cate-panouri-solare-autorulota/">dimensionarea panourilor solare</a> și de <a href="/ro/#calculator-preview">calculatorul sistemului</a>, nu de o singură cifră de pe eticheta regulatorului.</p>
</section>`,
    faq: Object.freeze([
      ["LiFePO4 oferă mai multă autonomie decât AGM la aceiași Ah?", "De regulă poate oferi mai multă energie planificată ca utilizabilă, dar valoarea exactă depinde de bateria reală și de limitele BMS-ului."],
      ["Am nevoie de DC-DC când trec la LiFePO4?", "Depinde de vehicul, alternator și bateria aleasă. În multe instalații moderne un DC-DC ajută la controlul curentului și al profilului de încărcare."],
      ["AGM mai are sens într-o autorulotă?", "Da, în sisteme simple sau cu utilizare redusă poate rămâne o opțiune rezonabilă dacă masa, capacitatea utilă și încărcarea sunt acceptabile."],
    ]),
  }),

  "/ro/ghiduri/regulator-mppt-autorulota/": Object.freeze({
    title: "Cum alegi regulatorul MPPT pentru autorulotă",
    description: "Alege regulatorul MPPT după puterea panourilor, curentul de încărcare, Voc, Isc, tensiunea bateriei și configurația serie/paralel.",
    body: `
<section data-ro-search-growth="regulator-mppt-autorulota">
  <h2>Un regulator de „30 A” nu este definit doar de cei 30 A</h2>
  <p>La un MPPT trebuie verificate separat partea fotovoltaică și partea bateriei: tensiunea maximă PV, curentul sau puterea admisă de la panouri și curentul maxim de încărcare spre baterie.</p>
  <p>MyPowerSetup estimează curentul de ieșire prin <strong>putere solară ÷ tensiunea de încărcare de referință × 1,25</strong> și rotunjește în sus. Pentru 400 W, LiFePO₄ de 12 V și o referință de 14,6 V rezultă 34,2 A, adică 40 A după rotunjire; 30 A nu este suficient pentru această ipoteză.</p>

  <h2>Voc este limita care nu trebuie depășită</h2>
  <p>Tensiunea în gol a panourilor crește când temperatura celulelor scade. Dacă panourile sunt legate în serie, Voc se adună. Configurația trebuie să rămână sub tensiunea maximă PV admisă de regulator chiar și în condiții reci.</p>
  <p>Pentru verificarea finală folosește fișa tehnică a panourilor și manualul regulatorului. Documentația <a href="https://www.victronenergy.ro/solar-charge-controllers" rel="external noopener">producătorilor de regulatoare MPPT</a> oferă limitele de tensiune, curent și putere pentru fiecare model.</p>

  <h2>Serie sau paralel?</h2>
  <ul>
    <li><strong>Serie:</strong> tensiunile se adună, curentul rămâne aproximativ cel al unui șir.</li>
    <li><strong>Paralel:</strong> curenții se adună, tensiunea rămâne aproximativ cea a unui panou sau șir.</li>
  </ul>
  <p>Alegerea depinde de panouri, cabluri, umbrire și limitele regulatorului. Nu există o configurație universal mai bună.</p>

  <h2>MPPT-ul trebuie să fie compatibil și cu bateria</h2>
  <p>Confirmă că regulatorul are un profil potrivit chimiei bateriei și că tensiunile de absorbție/menținere sunt conforme cu instrucțiunile bateriei. Pentru LiFePO₄, verifică și modul în care sistemul gestionează temperaturile joase și semnalele BMS dacă sunt disponibile.</p>

  <h2>Puterea PV admisă depinde și de tensiunea bateriei</h2>
  <p>Același model de regulator poate avea o putere fotovoltaică nominală diferită la 12 V și la 24 V, deoarece limita de curent de încărcare rămâne aceeași. De aceea nu este suficient să spui „am un MPPT de 30 A” fără să precizezi tensiunea bateriei și puterea panourilor.</p>
  <p>După ce calculatorul estimează curentul necesar, verifică în fișa modelului concret puterea PV permisă, tensiunea maximă Voc și curentul maxim Isc. Toate aceste limite trebuie respectate simultan.</p>

  <h2>Isc și protecția nu se verifică din puterea în Wp</h2>
  <p>Două configurații cu aceeași putere totală pot avea curenți de scurtcircuit foarte diferiți. În paralel, Isc-urile șirurilor se adună. Verifică limita de intrare a regulatorului și cerințele de protecție ale producătorului; nu deduce siguranțele doar din puterea nominală a panourilor.</p>
  <p>La cablurile dintre panouri și MPPT contează curentul, lungimea, temperatura și căderea de tensiune. Pe partea bateriei, dimensionează cablul pentru curentul maxim de încărcare al regulatorului.</p>

  <h2>30 A sau 60 A? Trei exemple de alegere înainte de cumpărare</h2>
  <p>MyPowerSetup folosește în calcul tensiunea de încărcare de referință de 14,6 V pentru LiFePO₄ (29,2 V la 24 V), marjă de 25% și rotunjire în sus la zeci de amperi. Aceasta este o ipoteză de dimensionare, nu o setare recomandată a bateriei; respectă fișa bateriei reale.</p>
  <ul><li><strong>300 Wp, 12 V:</strong> aproximativ 25,7 A cu marjă → 30 A; Power Queen 30 A poate fi suficient.</li><li><strong>550 Wp, 12 V:</strong> aproximativ 47,1 A → 50 A; Power Queen 30 A nu acoperă această cerință, iar Victron SmartSolar 250/60-MC4 de 60 A merită verificat.</li><li><strong>550 Wp, 24 V:</strong> aproximativ 23,5 A → 30 A; regulatorul de 60 A nu este automat necesar.</li></ul>
  <p>Fișele modelelor indică 450/900 W la 12/24 V pentru <a href="https://www.ipowerqueen.de/en/products/power-queen-12-24v-30amp-mppt-solar-charge-controller-and-bluetooth-adapter" rel="external noopener">Power Queen 30 A</a> și 860/1720 W pentru <a href="https://www.victronenergy.com/media/pg/Manual_SmartSolar_MPPT_150-60_up_to_250-70/en/technical-specifications.html" rel="external noopener">Victron SmartSolar 250/60</a>. Verifică separat Voc la rece, Isc, BMS, cabluri și protecție. Compară costul livrat cu TVA, transport și eventualele taxe de import; prețul britanic fără TVA nu este costul final.</p>
  <p><a href="/ro/#calculator-preview">Calculează necesarul și compară ofertele compatibile disponibile</a>. Lista urmărește rezultatul tău și disponibilitatea verificată, nu prețul cel mai mare.</p>

<section class="example" data-expansion-component-guide="ro" data-component-kind="controller" data-live-offers="0"><h2>Exemplu de cumpărare: MPPT de 30 A</h2><p>Modelul documentat admite până la 450 Wp la 12 V sau 900 Wp la 24 V, cu tensiune PV maximă de 100 V. Verifică separat Voc la rece, Isc și curentul permis de baterie. Pentru exemplul de 550 Wp la 12 V, exclude acest model de 30 A.</p><p>Linkuri afiliate: putem primi comision. Confirmă prețul final, TVA, stocul și livrarea în România.</p><p data-component-guide-fallback>Momentan nu avem o ofertă verificată recent.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20261231-components"></script></section>

  <h2>Checklist înainte de cumpărarea MPPT-ului</h2>
  <ul>
    <li>tensiunea nominală a bateriei: 12 V sau 24 V;</li>
    <li>puterea totală Wp a configurației finale;</li>
    <li>Voc maxim al șirului inclusiv la temperatură scăzută;</li>
    <li>Isc maxim al configurației serie/paralel;</li>
    <li>curentul de încărcare cerut pe partea bateriei;</li>
    <li>puterea PV admisă la tensiunea bateriei alese;</li>
    <li>profil de încărcare compatibil cu bateria și BMS-ul;</li>
    <li>cabluri, siguranțe și montaj conform manualului.</li>
  </ul>
  <p>Leagă alegerea de ghidul pentru <a href="/ro/ghiduri/cate-panouri-solare-autorulota/">dimensionarea panourilor solare</a> și de <a href="/ro/#calculator-preview">calculatorul sistemului</a>, nu de o singură cifră de pe eticheta regulatorului.</p>
</section>`,
    faq: Object.freeze([
      ["Ce MPPT îmi trebuie pentru 400 W de panouri la 12 V?", "În modelul LiFePO₄, 400 W ÷ 14,6 V × 1,25 ≈ 34,2 A, rotunjit la 40 A. Alegerea finală trebuie să verifice și Voc, Isc și limitele exacte ale producătorului."],
      ["Pot depăși tensiunea PV maximă a MPPT-ului pentru scurt timp?", "Nu este o practică sigură. Configurația panourilor trebuie proiectată astfel încât Voc să rămână sub limita regulatorului inclusiv în condiții reci."],
      ["MPPT-ul pentru AGM funcționează automat și cu LiFePO4?", "Nu presupune asta. Verifică dacă regulatorul oferă profilul și tensiunile cerute de bateria LiFePO4 reală."],
    ]),
  }),

  "/ro/ghiduri/invertor-autorulota-putere/": Object.freeze({
    title: "Ce putere de invertor este necesară într-o autorulotă?",
    description: "Dimensionează invertorul autorulotei după sarcinile AC simultane, vârful de pornire, sinus pur, tensiunea bateriei și curentul DC.",
    body: `
<section data-ro-search-growth="invertor-autorulota-putere">
  <h2>Invertorul se alege după sarcina reală, nu după cel mai mare număr de pe cutie</h2>
  <p>Puterea continuă trebuie să acopere consumatorii de 230 V care pot funcționa simultan, iar puterea de vârf trebuie să suporte pornirea echipamentelor cu motor sau compresor. Un invertor mult supradimensionat nu rezolvă o baterie sau o cablare insuficientă.</p>
  <p>MyPowerSetup aplică o marjă de 25% peste sarcina AC simultană estimată și compară rezultatul cu cel mai mare vârf de pornire declarat. Apoi rotunjește în sus la o treaptă practică de putere.</p>

  <h2>Exemplu: 1 500 W la 12 V înseamnă curent mare pe partea DC</h2>
  <p>Chiar înainte de pierderi, 1 500 W ÷ 12 V înseamnă aproximativ 125 A. La 24 V ar fi aproximativ 62,5 A. În realitate, invertorul nu are eficiență de 100%, deci curentul din baterie va fi mai mare.</p>
  <p>De aceea puterea invertorului, tensiunea sistemului, BMS-ul, siguranța și secțiunea cablurilor trebuie dimensionate împreună.</p>

  <h2>Sinus pur sau sinus modificat?</h2>
  <p>Pentru o recomandare conservatoare, MyPowerSetup preferă invertoare cu undă sinusoidală pură atunci când există dovezi clare în specificații. Unele aparate pot funcționa pe sinus modificat, dar motoarele, electronica sensibilă, încărcătoarele și echipamentele audio pot avea probleme sau funcționa mai puțin eficient.</p>

  <h2>Greșeli frecvente</h2>
  <ul>
    <li>folosirea puterii de vârf din reclamă ca și cum ar fi putere continuă;</li>
    <li>ignorarea curentului maxim al BMS-ului;</li>
    <li>cabluri prea lungi sau prea subțiri pe partea de 12 V;</li>
    <li>montarea invertorului departe de baterie fără recalcularea căderii de tensiune;</li>
    <li>dimensionarea invertorului fără a verifica ce consumatori chiar funcționează simultan.</li>
  </ul>

  <h2>Verifică dacă ai nevoie de invertor permanent pornit</h2>
  <p>Invertorul consumă energie și atunci când sarcina este mică sau, la unele modele, chiar în gol. Dacă majoritatea consumatorilor pot funcționa direct la 12/24 V sau prin USB-C, reducerea timpului în care invertorul este pornit poate economisi energie și simplifica instalația.</p>
  <p>Nu dimensiona invertorul după un aparat pe care îl folosești rar fără să verifici alternativa: conectare la 230 V în camping, alimentare DC dedicată sau un aparat cu putere mai mică.</p>

  <h2>BMS-ul și cablurile trebuie să susțină vârful real</h2>
  <p>Un invertor de 2.000 W la 12 V poate cere curenți foarte mari din baterie, iar vârful de pornire poate ridica solicitarea și mai mult. Verifică limita continuă și de vârf a BMS-ului, lungimea cablurilor, capacitatea bornelor, siguranța și întrerupătorul principal. Ghidul de <a href="/ro/ghiduri/cabluri-sigurante-12v-autorulota/">cabluri și siguranțe</a> explică de ce secțiunea nu se alege doar după puterea invertorului.</p>

  <h2>Checklist înainte să alegi invertorul</h2>
  <ul>
    <li>lista aparatelor AC și combinațiile care pot funcționa simultan;</li>
    <li>puterea continuă și vârful de pornire al fiecărui aparat relevant;</li>
    <li>tensiunea bateriei și curentul DC rezultat;</li>
    <li>limitele continue și de vârf ale BMS-ului;</li>
    <li>sinus pur dacă aparatele îl cer sau specificațiile nu permit altceva;</li>
    <li>consumul în gol și modul de economisire/standby;</li>
    <li>lungimea și secțiunea cablurilor plus protecția circuitului;</li>
    <li>ventilația și condițiile de montaj cerute de producător.</li>
  </ul>
  <p>Calculează întâi scenariul în <a href="/ro/#calculator-preview">MyPowerSetup</a> și verifică dacă alegerea între <a href="/ro/ghiduri/sistem-12v-sau-24v-autorulota/">12 V și 24 V</a> reduce curentul la puterile de care ai nevoie.</p>
</section>`,
    faq: Object.freeze([
      ["Ce invertor îmi trebuie pentru un aparat de 1 000 W?", "Nu te uita doar la cei 1 000 W. Verifică sarcinile care funcționează simultan, vârful de pornire și adaugă o marjă rezonabilă."],
      ["Un invertor de 3 000 W este mai bun decât unul de 1 500 W?", "Doar dacă instalația și consumatorii au nevoie de acea putere. Un invertor mai mare cere de obicei curenți DC mai mari și poate necesita baterie, BMS, cabluri și protecții mai robuste."],
      ["Merită sinus pur în autorulotă?", "Este alegerea conservatoare pentru electronice și sarcini sensibile. Verifică întotdeauna cerințele aparatelor pe care vrei să le alimentezi."],
    ]),
  }),
  "/ro/ghiduri/incarcator-dc-dc-autorulota/": Object.freeze({
    title: "Cum alegi încărcătorul DC-DC pentru autorulotă?",
    description: "Alege încărcătorul DC-DC după bateria auxiliară, alternator, timpul de condus, sistemul 12/24 V și comportamentul alternatorului inteligent.",
    body: `
<section data-ro-search-growth="incarcator-dc-dc-autorulota">
  <h2>Răspuns scurt: curentul este limitat de baterie și alternator</h2>
  <p>Un încărcător DC-DC controlează energia transferată de la bateria de pornire și alternator către bateria de servicii. Nu alege 30 A, 40 A sau 50 A doar după capacitatea în Ah. Verifică <strong>curentul de încărcare acceptat de baterie și BMS, rezerva reală a alternatorului și energia pe care vrei să o recuperezi în orele de condus</strong>.</p>
  <p>La aproximativ 14 V, 30 A înseamnă ordinul a 400–450 W, iar 50 A aproximativ 700 W. În două ore ar putea fi transferați circa 0,8 kWh, respectiv 1,4 kWh înainte de pierderi și limitări. Temperatura, tensiunea de intrare, starea bateriei și reducerea automată a puterii pot micșora rezultatul.</p>

  <h2>20, 30 sau 50 A? Alege în funcție de durata călătoriei și limita de intrare</h2>
  <p>Pentru a recupera 900 Wh la ieșirea spre baterie, la o tensiune ilustrativă de încărcare de 14 V și un curent de ieșire constant, timpii minimi teoretici sunt:</p>
  <ul><li><strong>20 A:</strong> 280 W, aproximativ 3 h 13 min.</li><li><strong>30 A:</strong> 420 W, aproximativ 2 h 9 min.</li><li><strong>50 A:</strong> 700 W, aproximativ 1 h 17 min.</li></ul>
  <p>Estimările nu includ consumatori simultani, pierderi în baterie, reducerea puterii sau etapa finală de încărcare. Dacă alternatorul poate furniza doar 30 A la 12,5 V și folosim un randament ipotetic de 90% pentru planificare, la ieșire ajung circa 338 W, adică 24 A la 14 V. Un model de 50 A nu poate recupera 900 Wh în 1 h 17 min în aceste condiții; ar fi necesare cel puțin 2 h 40 min.</p>
  <h2>Când merită luat în calcul Victron Orion XS 12/12-50A?</h2>
  <p>Modelul ORI121217040 are limite de reglare de 1–50 A la intrare și ieșire, putere nominală de 700 W la 14 V până la 40 °C cu răcire adecvată și limitare a curentului prin VictronConnect. Consultă <a href="https://www.victronenergy.com/media/pg/Orion_XS_12-12-50A_DC-DC_battery_charger/en/technical-data.html" rel="external noopener">fișa tehnică pentru modelul 12/12-50A</a> și <a href="https://www.victronenergy.com/media/pg/Orion_XS_12-12-50A_DC-DC_battery_charger/en/operation%2C-configuration-and-monitoring.html" rel="external noopener">instrucțiunile de configurare</a>. Este destinat unui sistem nominal 12→12 V, nu încărcării directe a unui acumulator de 24 V; nu îl confunda cu Orion XS 1400.</p>
  <p>Merită verificat când ai nevoie să ajustezi limita de intrare la rezerva alternatorului și limita de ieșire la cerințele bateriei. Dacă 20–30 A acoperă deja consumul zilnic, compară și modele cu curent mai mic. Verifică modelul și disponibilitatea în rezultate, TVA, transportul și eventualele costuri de import înainte de comandă. <a href="/ro/#calculator-preview">Calculează necesarul și compară încărcătoarele compatibile</a>.</p>

<section class="example" data-expansion-component-guide="ro" data-component-kind="dc_charger" data-live-offers="0"><h2>Exemplu de cumpărare: încărcător reglabil 12→12 V</h2><p>Un model de 50 A nu obligă sistemul să funcționeze la 50 A. Pentru 60 Ah de recuperat, o limită de ieșire de 25 A înseamnă minimum 2 h 24 min, iar 40 A minimum 1 h 30 min, fără consum simultan sau reducerea curentului. Verifică separat limita de intrare și rezerva alternatorului; nu modifica setările doar pe baza acestui exemplu. Nu este compatibil cu un sistem nominal de 24 V.</p><p><strong>Link de afiliere: putem primi comision. Oferta este în GBP fără TVA; verifică prețul total, taxele de import și livrarea în România la comerciant.</strong></p><p data-component-guide-fallback>Momentan nu avem o ofertă suficient de recentă și verificată.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20270101-dcdc"></script></section>
  <h2>Alternator inteligent și vehicule Euro 6</h2>
  <p>Un alternator controlat de ECU poate varia tensiunea sau se poate opri temporar în mers. Manualul oficial <a href="https://www.victronenergy.com/upload/documents/Orion_XS_12-12-70A_DC-DC_Battery_Charger/124067-Orion_XS_DC-DC_battery_charger-pdf-en.pdf" rel="external noopener">Victron Orion XS</a> descrie valori variabile de aproximativ 12,5–15 V și situații Euro 6 în care detecția implicită a motorului trebuie verificată pentru vehiculul concret.</p>
  <p>Confirmă dacă instalația folosește detecția tensiunii, un semnal de contact sau o comandă externă. O configurare forțată greșită poate consuma bateria de pornire când motorul este oprit.</p>

  <h2>LiFePO₄ și protecția alternatorului</h2>
  <p>Bateriile cu litiu pot accepta curent mare datorită rezistenței interne reduse. Documentația <a href="https://www.victronenergy.com/upload/documents/Orion-Tr_Smart_DC-DC_Charger_-_Isolated/34439-Orion-Tr_Smart_DC-DC_Charger-pdf-en.pdf" rel="external noopener">Orion-Tr Smart</a> explică rolul încărcării controlate pentru protecția alternatorului și pentru aplicarea unui profil de încărcare în trepte. Limita BMS-ului, temperatura și curentul continuu al încărcătorului rămân obligatorii.</p>

  <h2>Exemplu: vrei să recuperezi 900 Wh</h2>
  <p>Pentru 900 Wh în trei ore de condus ai nevoie de aproximativ 300 W utili în medie. Un DC-DC de 30 A la 12 V poate fi în zona corectă dacă alternatorul și bateria îl permit. Dacă ai doar o oră de condus, un model mai puternic nu devine automat sigur: verifică alternatorul, bateria, cablurile și disiparea termică.</p>
  <p>La conversia 12→24 V, curentul de intrare de pe partea alternatorului este mai mare decât curentul de ieșire spre bateria de 24 V. Dimensionează separat ambele trasee.</p>

  <h2>Checklist înainte de cumpărare</h2>
  <ul>
    <li>tensiunea corectă de intrare și ieșire;</li>
    <li>curentul continuu la temperatura reală de montaj;</li>
    <li>curentul maxim de încărcare permis de baterie și BMS;</li>
    <li>rezerva alternatorului după consumatorii originali ai vehiculului;</li>
    <li>compatibilitatea cu alternatorul inteligent și metoda de activare;</li>
    <li>profilul LiFePO₄, AGM sau plumb necesar;</li>
    <li>versiune izolată sau neizolată conform arhitecturii;</li>
    <li>siguranțe și cabluri pe ambele părți, calculate după curent, lungime și cădere de tensiune;</li>
    <li>ventilație, temperatură și protecția locului de montaj.</li>
  </ul>
  <p>Nu copia secțiunea cablului sau valoarea siguranței din altă autorulotă. Respectă manualul produsului și verifică instalația reală.</p>

  <h2>Temperatura și locul de montaj pot reduce curentul real</h2>
  <p>Curentul nominal al unui DC-DC este valabil numai în condițiile specificate de producător. Într-un spațiu slab ventilat, lângă alte surse de căldură sau la temperatură ambientală ridicată, unele modele își reduc puterea. De aceea nu dimensiona sistemul presupunând că încărcătorul va livra permanent valoarea maximă de pe etichetă.</p>
  <p>Lasă spațiul de ventilație cerut în manual, nu acoperi radiatorul și verifică temperatura cablurilor și conexiunilor după primele perioade de încărcare la curent mare.</p>

  <h2>DC-DC trebuie legat de bilanțul zilnic de energie</h2>
  <p>Dacă autorulota consumă 900 Wh/zi și conduci două ore, întreabă cât din această energie vrei să recuperezi în mers. Apoi compară puterea medie necesară cu ceea ce pot furniza în siguranță alternatorul, DC-DC și bateria. Un încărcător mai mare nu ajută dacă problema reală este timpul prea scurt de condus sau alternatorul nu are rezervă.</p>
  <p>Combină acest calcul cu <a href="/ro/ghiduri/capacitate-baterie-autorulota/">capacitatea bateriei</a> și <a href="/ro/ghiduri/cate-panouri-solare-autorulota/">solar</a>. Scopul este ca bateria să acopere perioadele fără încărcare, iar sursele disponibile să poată reface realist energia în ritmul tău de călătorie.</p>
  <p>Folosește <a href="/ro/#calculator-preview">MyPowerSetup</a> pentru scenariul complet și verifică manualul modelului concret înainte de alegerea curentului final.</p>

</section>`,
    faq: Object.freeze([
      ["Ce curent DC-DC este potrivit pentru o baterie LiFePO4 de 100 Ah?", "Depinde de limita bateriei și BMS-ului, alternator, timpul de condus, temperatură și cabluri. Capacitatea de 100 Ah singură nu stabilește curentul corect."],
      ["Am nevoie de DC-DC pentru un alternator inteligent?", "Este frecvent soluția controlată, dar trebuie verificată strategia vehiculului și metoda de detecție sau activare recomandată de producător."],
      ["Pot conecta direct bateria LiFePO4 la alternator?", "Nu presupune că este sigur. Curentul necontrolat poate solicita alternatorul, iar bateria are nevoie de un profil de încărcare compatibil."],
    ]),
  }),

  "/ro/ghiduri/incarcator-230v-baterie-autorulota/": Object.freeze({
    title: "Cum alegi încărcătorul de 230 V pentru bateria autorulotei",
    description: "Dimensionează încărcătorul de la rețea după chimie, capacitate, timpul disponibil și limita BMS, cu exemple LiFePO4 și AGM.",
    body: `
<section data-ro-search-growth="incarcator-230v-baterie-autorulota">
  <h2>Răspuns scurt: alege amperajul după timpul de încărcare și limitele bateriei</h2>
  <p>Încărcătorul de 230 V transformă alimentarea campingului într-o încărcare DC controlată. Curentul corect depinde de chimia bateriei, curentul recomandat de producător, limita BMS, timpul petrecut la priză și consumatorii care rămân porniți.</p>
  <p>Ca estimare inițială, <strong>timpul ideal în ore ≈ Ah de completat ÷ amperajul încărcătorului</strong>. Timpul real este mai lung din cauza pierderilor, absorbției și consumului simultan.</p>

  <h2>Exemplu: baterie LiFePO₄ de 200 Ah</h2>
  <p>Pentru a completa 120 Ah, un încărcător de 20 A are nevoie de cel puțin 6 ore ideale, iar unul de 30 A de cel puțin 4 ore. Dacă frigiderul, luminile și electronica folosesc 5 A, dintr-un încărcător de 20 A rămân aproximativ 15 A pentru baterie.</p>
  <p>Nu alege automat 50 A. Bateria și BMS-ul trebuie să accepte curentul, cablurile DC trebuie dimensionate pentru el, iar încărcătorul are nevoie de ventilație pentru a evita reducerea termică.</p>


  <h2 id="alegere-10-20-40a">Încărcător LiFePO₄ de 10, 20 sau 40 A: ce alegi?</h2>
  <p>Pentru o baterie de servicii de 12,8 V și 100 Ah, presupunem că trebuie să refaci 60 Ah și că aparatele DC consumă în medie 5 A în timpul încărcării. Timpii următori sunt limite teoretice inferioare la curent constant, nu timpi măsurați sau garantați.</p>
  <ul>
    <li><a href="https://www.ipowerqueen.de/products/power-queen-14-6v-10a-lifepo4-ladegerat-anderson">Power Queen 14,6 V / 10 A</a>: 10 A la ieșire, 5 A net pentru baterie; 12 ore ideale pentru 60 Ah. Poate fi suficient în timpul unei șederi lungi, dacă profilul este acceptat de baterie.</li>
    <li><a href="https://www.ipowerqueen.de/products/power-queen-14-6v-20a-lifepo4-ladegerat-anderson">Power Queen 14,6 V / 20 A</a>: 20 A la ieșire, 15 A net; 4 ore ideale. Dacă stai șase ore la priză, e posibil să nu ai nevoie de un model mai mare.</li>
    <li><a href="https://www.ipowerqueen.de/products/power-queen-14-6v-40a-lifepo4-ladegerat">Power Queen 14,6 V / 40 A</a>: 40 A la ieșire, 35 A net; aproximativ 1 h 43 min ideale. Alege-l numai dacă bateria, BMS-ul, cablurile și instalația acceptă 40 A împreună cu celelalte surse active.</li>
    <li><a href="https://www.ipowerqueen.de/en/products/power-queen-29-2v-20-amp-lithium-lifepo4-battery-charger">Power Queen 29,2 V / 20 A</a>: pentru bateria LiFePO₄ de 25,6 V (sistem de 24 V), nu pentru cea de 12 V. La 20 A, refacerea a 60 Ah durează ideal 3 ore fără alți consumatori.</li>
  </ul>
  <p>Modelele de 14,6 V și 29,2 V au tensiuni diferite de încărcare. La 14,6 V × 40 A sau 29,2 V × 20 A rezultă aproximativ 584 W DC la valorile nominale, nu puterea măsurată la intrarea AC. Verifică puterea de intrare și limitele de temperatură din manual. Nu utiliza un încărcător dedicat LiFePO₄ pentru AGM fără aprobarea explicită a producătorului.</p>
  <p>Compară produsul, garanția și livrarea în România în <a href="/ro/#calculator-preview">calculatorul cu oferte compatibile</a>. Cele patru modele sunt exemple documentate din catalogul Power Queen; prețul final, TVA-ul, stocul și livrarea se verifică în oferta actuală. Nu înlocui un încărcător funcțional dacă ai suficient timp la priză.</p>

<section class="example" data-expansion-component-guide="ro" data-component-kind="shore_charger" data-live-offers="0"><h2>Exemplu verificat pentru sistem de 24 V</h2><p>Power Queen 29,2 V / 20 A este un exemplu pentru LiFePO₄ de 25,6 V, nu pentru o baterie de 12 V sau AGM. Verifică limita de încărcare a BMS-ului și manualul bateriei. Pentru 60 Ah, 20 A înseamnă minimum teoretic trei ore fără consumatori simultani. Producătorul documentează intrarea de 100–240 V AC, 50–60 Hz. Cele trei exemple de 12 V de mai sus trimit la documentația germană, deoarece traducerea engleză a magazinului conține neconcordanțe; nu promovăm acele oferte până la corectare.</p><p>Linkuri afiliate: putem primi comision. Confirmă prețul final, TVA, stocul și livrarea în România.</p><p data-component-guide-fallback>Momentan nu avem o ofertă verificată recent.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20261231-components"></script></section>

  <h2>LiFePO₄ și AGM cer profile diferite</h2>
  <p>Alege un profil confirmat pentru chimia instalată. Tensiunea de absorbție, menținerea și încărcarea la temperatură joasă nu se copiază de la altă baterie. Pentru LiFePO₄, BMS-ul sau un senzor compatibil trebuie să blocheze încărcarea sub temperatura permisă de producător.</p>
  <p><a href="https://www.victronenergy.com/upload/documents/Blue_Smart_IP65_Charger_230V_manual/181363-Blue_Smart_Charger-pdf-pt.pdf">Manualul oficial Victron Blue Smart IP65 230 V</a> documentează etapele de încărcare și configurarea. Verifică întotdeauna manualul versiunii exacte cumpărate.</p>

  <h2>O ieșire sau două</h2>
  <p>O ieșire este suficientă dacă încarci doar bateria de servicii. O a doua ieșire poate menține bateria de pornire, dar nu înlocuiește separarea și protecțiile corecte. Verifică dacă ieșirile sunt independente și ce curent poate furniza fiecare.</p>

  <h2>Puterea încărcătorului și limita racordului</h2>
  <p>Un încărcător de 12 V și 30 A livrează aproximativ 430 W în etapa principală și cere mai mult la intrarea AC din cauza pierderilor. Adună frigiderul, încălzirea, fierbătorul și celelalte sarcini înainte să presupui că racordul campingului le poate alimenta simultan.</p>

  <h2>Partea de 230 V are nevoie de protecții dedicate</h2>
  <p>Intrarea de camping trebuie să aibă protecție diferențială și disjunctor dimensionate corect, împământare și cabluri potrivite. <a href="https://www.victronenergy.com/upload/documents/VE-Direct-drawing-with-IP43-Smart-Charger-12_50-1-Inverter-375W-2x125Ah-SC-AGM-MPPT-100_30-Argofet-Isolator-BMV-712.pdf">Schema oficială Victron cu încărcător IP43</a> arată protecția MCB/RCD pe intrarea AC și cere adaptarea cablurilor și siguranțelor la instalație.</p>
  <p><strong>230 V poate fi mortal.</strong> Dacă nu poți verifica împământarea, protecția diferențială, polaritatea, separarea AC/DC și normele locale, apelează la un electrician calificat.</p>

  <h2>Checklist înainte de cumpărare</h2>
  <ul>
    <li>12 V sau 24 V, identic cu banca de servicii;</li>
    <li>profil pentru LiFePO₄, AGM sau plumb;</li>
    <li>curent acceptat de baterie și BMS;</li>
    <li>timpul real la priză și consumurile simultane;</li>
    <li>blocare la temperatură joasă când este necesară;</li>
    <li>ventilație, zgomot, dimensiuni și protecția carcasei;</li>
    <li>cablu DC și siguranță lângă baterie conform manualului;</li>
    <li>RCD, disjunctor și împământare pe partea AC.</li>
  </ul>

  <h2>Leagă alegerea de întregul sistem</h2>
  <p>Folosește <a href="/ro/#calculator-preview">calculatorul pentru autorulotă</a> pentru baterie și consum zilnic, apoi verifică <a href="/ro/ghiduri/cabluri-sigurante-12v-autorulota/">ghidul de cabluri și siguranțe</a>. Curentul combinat din rețea, solar și alternator nu trebuie să depășească limita bateriei.</p>
</section>`,
    faq: Object.freeze([
      ["Ce amperaj trebuie să aibă încărcătorul de 230 V pentru 200 Ah LiFePO4?", "Depinde de limita bateriei și BMS și de timpul disponibil. Pentru 120 Ah de completat, 20 A înseamnă cel puțin 6 ore ideale, iar 30 A cel puțin 4 ore, înainte de pierderi și consumuri."],
      ["Pot folosi un încărcător AGM pentru LiFePO4?", "Numai dacă producătorul confirmă un profil LiFePO4 potrivit. Aceeași tensiune nominală de 12 V nu garantează compatibilitatea."],
      ["Este necesar un electrician pentru racordul de camping?", "Da, dacă nu poți verifica RCD-ul, disjunctorul, împământarea, cablurile și normele locale. La 230 V nu este sigur să lucrezi prin încercări."],
    ]),
  }),


  "/ro/ghiduri/cabluri-sigurante-12v-autorulota/": Object.freeze({
    title: "Cabluri și siguranțe 12 V în autorulotă: dimensionare corectă",
    description: "Calculează curentul, căderea de tensiune, secțiunea cablului și protecția fiecărui circuit 12/24 V, cu exemplu de invertor de 1.000 W.",
    body: `
<section data-ro-search-growth="cabluri-sigurante-12v-autorulota">
  <h2>Răspuns scurt: dimensionează fiecare circuit după curent și traseul complet</h2>
  <p>Nu există o secțiune universală de cablu pentru „o baterie de 200 Ah”. Cablul depinde de <strong>curentul maxim, lungimea dus-întors, căderea de tensiune admisă, temperatură, grupare și modul de montaj</strong>. Siguranța protejează cablul la supracurent; nu face sigur un cablu subdimensionat.</p>
  <p>Pornește de la curent: în DC, <strong>I ≈ P ÷ (V × randament)</strong>. Pentru o estimare a căderii pe cupru poți folosi ΔV ≈ 2 × lungimea pe un sens × curent × 0,0175 ÷ secțiunea în mm². Este o verificare de proiect, nu înlocuiește tabelele producătorului.</p>

  <h2>Exemplu: invertor de 1.000 W la 12 V</h2>
  <p>La 90% randament, 1.000 W cer aproximativ <strong>92,6 A</strong> din baterie. Pentru 3 m pe un sens, adică 6 m electric dus-întors, 35 mm² cupru înseamnă teoretic aproximativ 0,28 V sau 2,3% la 12 V. Cu 25 mm² ar fi aproximativ 0,39 V sau 3,2%, înainte de pierderile din papuci, siguranțe și întrerupătoare.</p>
  <p>La 24 V, aceeași putere cere aproximativ 46,3 A. Căderea relativă și pierderile scad, dar secțiunea trebuie tot verificată după traseu, temperatură, curent admisibil și borne.</p>

  <h2>Lungimea înseamnă dus și întors</h2>
  <p>Dacă invertorul este la 3 m de baterie, circuitul electric nu are doar 3 m. Curentul pleacă pe pozitiv și revine pe negativ. Dacă este folosit șasiul, rezistența îmbinărilor și punctelor de masă rămâne parte din circuit. Măsoară traseul real complet.</p>

  <h2>Siguranța protejează cablul</h2>
  <p>Protecția se montează cât mai aproape de sursă, conform proiectului și normelor aplicabile. Valoarea trebuie să permită curentul normal și vârfurile legitime, dar să nu depășească limita cablului, bornelor sau echipamentului. Fiecare ramură are nevoie de protecție proprie.</p>
  <p><a href="https://www.victronenergy.com/upload/documents/BatteryProtect_12V_24V/114439-Smart_BatteryProtect-pdf-en.pdf">Manualul oficial Victron BatteryProtect</a> cere o siguranță corect dimensionată între baterie și echipament și avertizează asupra cablurilor lungi sau prea subțiri.</p>

  <h2>Căderea de tensiune afectează diferit consumatorii</h2>
  <ul>
    <li><strong>Invertor:</strong> curent mare și vârfuri; traseu scurt și robust.</li>
    <li><strong>MPPT și încărcătoare:</strong> căderea poate modifica tensiunea măsurată la baterie.</li>
    <li><strong>Frigider și pompă:</strong> pornirea poate provoca opriri la tensiune joasă.</li>
    <li><strong>Iluminat și USB:</strong> curent mai mic, dar fiecare circuit rămâne protejat.</li>
  </ul>
  <p><a href="https://www.victronenergy.com/upload/documents/Manual_SmartSolar_MPPT_100-30__100-50/29694-MPPT_solar_charger_manual-pdf-en.pdf">Manualul oficial SmartSolar MPPT</a> include căderea de tensiune și conexiunile slabe între cauzele problemelor. Pozitivul și negativul se dimensionează pentru același curent.</p>

  <h2>Papuci, bare colectoare și întrerupere</h2>
  <p>O secțiune corectă poate deveni nesigură prin sertizare slabă, papuc nepotrivit, șurub slăbit sau bară subdimensionată. Folosește scule corecte, protecție la abraziune, descărcare mecanică și cuplul indicat de producător. Planifică un întrerupător principal și acces sigur pentru service.</p>

  <h2>Nu copia o schemă fără să măsori autorulota</h2>
  <p><a href="https://www.victronenergy.com/upload/documents/Van-Motorhome-Manual-%26-Drawing-3-monitoring-setups-MultiPlus-3kVA-12V-230V-50Hz-Li-SuperPack-NG.pdf">Manualul și schema oficială Victron pentru van/motorhome</a> explică de ce nu publică o singură secțiune valabilă: distanțele fizice diferă de la un proiect la altul. Același lucru este valabil pentru siguranțe.</p>
  <p>Nu combina cablarea DC cu instalația de 230 V. Racordul AC, împământarea și protecția diferențială cer proiect și verificare separată de către o persoană calificată.</p>

  <h2>Checklist înainte de cumpărare</h2>
  <ul>
    <li>puterea continuă, vârful și randamentul fiecărui consumator;</li>
    <li>tensiunea sistemului și curentul maxim;</li>
    <li>lungimea reală a pozitivului și negativului;</li>
    <li>căderea țintă și secțiunea acceptată de borne;</li>
    <li>capacitatea cablului la temperatura și gruparea reale;</li>
    <li>siguranța principală și protecția fiecărei ramuri;</li>
    <li>capacitatea barelor, întrerupătoarelor și suporturilor;</li>
    <li>cuplul, sertizarea, ventilația și protecția mecanică.</li>
  </ul>

  <h2>Pornește de la sistem, nu de la o secțiune „obișnuită”</h2>
  <p>Folosește <a href="/ro/#calculator-preview">calculatorul autorulotei</a> pentru baterie, solar și invertor. Apoi aplică traseul și curentul fiecărui circuit și verifică ghidurile pentru <a href="/ro/ghiduri/invertor-autorulota-putere/">invertor</a>, <a href="/ro/ghiduri/regulator-mppt-autorulota/">MPPT</a> și <a href="/ro/ghiduri/incarcator-dc-dc-autorulota/">DC-DC</a>.</p>
</section>`,
    faq: Object.freeze([
      ["Ce secțiune de cablu trebuie pentru un invertor de 1.000 W la 12 V?", "Depinde de lungime, randament, căderea admisă, temperatură și borne. În exemplul de 3 m pe un sens și 92,6 A, 35 mm² înseamnă aproximativ 2,3% cădere teoretică; verifică manualul invertorului."],
      ["Siguranța se alege după puterea aparatului?", "Curentul sarcinii este doar o intrare. Siguranța trebuie să protejeze cablul și să respecte bornele, vârfurile legitime și limitele producătorului. Fiecare ramură are protecție proprie."],
      ["Pot folosi șasiul drept conductor negativ?", "Numai dacă arhitectura vehiculului și normele permit. Trebuie evaluate rezistența, îmbinările, coroziunea și capacitatea punctelor de masă."],
    ]),
  }),


  "/ro/ghiduri/consum-frigider-compresor-autorulota/": Object.freeze({
    title: "Cât consumă un frigider cu compresor în autorulotă?",
    description: "Consum frigider cu compresor în Wh/zi: putere, ciclu de funcționare, temperatură, ventilație, măsurare și impact asupra bateriei și panourilor solare.",
    body: `
<section data-ro-search-growth="consum-frigider-compresor-autorulota">
  <h2>Răspuns scurt: puterea de pe etichetă nu este consumul pentru 24 de ore</h2>
  <p>Un frigider cu compresor marcat cu 45 W nu consumă automat 45 × 24 = 1.080 Wh pe zi. Compresorul pornește și se oprește. Pentru dimensionarea sistemului contează <strong>energia zilnică în Wh</strong>, adică puterea în timpul funcționării înmulțită cu timpul total în care compresorul a mers.</p>
  <p>Ca estimare inițială folosește <strong>Wh/zi ≈ puterea compresorului × orele efective de funcționare</strong>. La 45 W, opt ore cumulate înseamnă circa 360 Wh/zi, zece ore circa 450 Wh/zi, iar douăsprezece ore circa 540 Wh/zi. Sunt exemple de calcul, nu valori garantate pentru orice frigider.</p>

  <h2>De ce ciclul de funcționare se schimbă</h2>
  <p>Temperatura ambientală, ventilația condensatorului, setarea termostatului, deschiderea ușii și introducerea alimentelor calde pot crește timpul de funcționare. Într-o autorulotă încinsă la soare, același frigider poate lucra mult mai mult decât într-o noapte răcoroasă.</p>
  <p>Montajul contează și el. Dacă aerul cald din jurul condensatorului nu poate fi evacuat, frigiderul elimină căldura mai greu și compresorul tinde să funcționeze mai mult. Verifică cerințele de ventilație din manual înainte să compensezi o instalare slabă cu o baterie mai mare.</p>

  <h2>Exemplu de impact asupra întregului sistem</h2>
  <p>Dacă frigiderul consumă 450 Wh/zi și restul consumatorilor însumează 350 Wh/zi, bugetul zilnic ajunge la <strong>800 Wh</strong>. În acest exemplu frigiderul reprezintă mai mult de jumătate din energia zilnică.</p>
  <p>De aceea merită să îi estimezi corect consumul înainte de a alege <a href="/ro/ghiduri/capacitate-baterie-autorulota/">capacitatea bateriei</a> și <a href="/ro/ghiduri/cate-panouri-solare-autorulota/">puterea panourilor solare</a>. O eroare de câteva sute de Wh repetată în fiecare zi schimbă autonomia și energia care trebuie recuperată.</p>

  <h2>Cum obții un număr mai bun decât o presupunere</h2>
  <p>Dacă ai deja frigiderul, măsoară energia pe parcursul mai multor zile reprezentative cu un monitor de baterie sau un contor DC adecvat. Include, dacă poți, o zi caldă, utilizarea normală a ușii și aceeași temperatură interioară pe care o vei folosi în călătorie. Împarte energia totală la numărul de zile pentru a obține Wh/zi.</p>
  <p>Dacă frigiderul nu este încă instalat, caută în fișa tehnică un consum energetic declarat. Dacă producătorul oferă doar puterea instantanee, folosește un scenariu conservator de ore de funcționare și actualizează calculul după primele călătorii.</p>

  <h2>Cablurile și căderea de tensiune pot provoca opriri</h2>
  <p>Compresorul poate cere un curent mai mare la pornire. Un cablu prea lung sau prea subțire poate produce cădere de tensiune și oprirea frigiderului chiar dacă bateria mai are energie. Verifică traseul și protecția circuitului în ghidul pentru <a href="/ro/ghiduri/cabluri-sigurante-12v-autorulota/">cabluri și siguranțe 12/24 V</a>.</p>

  <h2>Checklist pentru calcul</h2>
  <ul>
    <li>puterea și tensiunea nominală ale frigiderului;</li>
    <li>Wh/zi măsurați sau ore realiste de funcționare;</li>
    <li>temperatura ambientală cea mai solicitantă;</li>
    <li>ventilația cerută de producător;</li>
    <li>lungimea cablului și căderea de tensiune;</li>
    <li>o rezervă pentru zile mai calde și utilizare diferită de test.</li>
  </ul>
  <p>Introdu apoi scenariul în <a href="/ro/#calculator-preview">calculatorul MyPowerSetup</a> și dimensionează bateria, solarul și încărcarea din consumul total al autorulotei.</p>
</section>`,
    faq: Object.freeze([
      ["Un frigider de 45 W consumă 1.080 Wh pe zi?", "Nu neapărat. Acest consum ar rezulta doar dacă ar folosi 45 W continuu timp de 24 de ore. Compresorul pornește și se oprește, de aceea contează timpul cumulat sau măsurarea în Wh/zi."],
      ["Cât crește consumul vara?", "Nu există un procent universal. Temperatura, ventilația, setarea termostatului, deschiderea ușii și modelul frigiderului schimbă ciclul de funcționare."],
      ["Merită să măsor frigiderul înainte de a cumpăra bateria?", "Da. Câteva zile de măsurare reală oferă o bază mult mai bună pentru dimensionarea bateriei și panourilor decât puterea de pe etichetă."],
    ]),
  }),

  "/ro/ghiduri/sistem-electric-complet-autorulota/": Object.freeze({
    title: "Sistem electric complet pentru autorulotă: cum îl dimensionezi",
    description: "Dimensionează bateria, solarul, MPPT-ul, DC-DC-ul, încărcătorul 230 V, invertorul, cablurile și protecțiile ca un singur sistem al autorulotei.",
    body: `
<section data-ro-search-growth="sistem-electric-complet-autorulota">
  <h2>Un sistem bun începe cu consumul zilnic, nu cu lista de produse</h2>
  <p>Înainte de baterie sau panouri trebuie să știi consumul în Wh/zi, autonomia dorită, cea mai mare sarcină AC și cât timp conduci sau stai conectat la 230 V. Din aceleași date trebuie să rezulte bateria, solarul, MPPT-ul, încărcătorul DC-DC, încărcătorul de rețea și invertorul.</p>
  <p>Dacă alegi fiecare componentă separat, apar ușor incompatibilități: panouri multe cu MPPT prea mic, invertor puternic cu BMS insuficient sau mai multe surse de încărcare care depășesc împreună curentul admis de baterie.</p>

  <h2>Arhitectura de bază</h2>
  <p>Într-un sistem tipic, sursele încarcă bateria de serviciu prin ramuri separate: <strong>panouri → MPPT → baterie</strong>, <strong>alternator/baterie de pornire → DC-DC → baterie</strong> și <strong>230 V → încărcător → baterie</strong>. Din bateria de serviciu pleacă distribuția DC și, dacă este necesar, o ramură dedicată pentru invertor.</p>
  <p>Fiecare ramură are propriile cabluri, protecții și mijloace de deconectare. Este o arhitectură funcțională, nu o schemă universală de montaj.</p>

  <h2>Exemplu: 800 Wh/zi și două zile de autonomie</h2>
  <p>La un consum de 800 Wh/zi, două zile de autonomie și o baterie LiFePO₄, calculatorul dimensionează mai întâi energia nominală cu rezervă și fracție utilizabilă. Apoi estimează puterea solară după sezon. Dacă vehiculul circulă zilnic, DC-DC-ul poate recupera o parte din consum; la camping, încărcătorul de 230 V poate prelua o parte mai mare.</p>
  <p>Sursele de încărcare nu reduc consumul, ci determină <strong>cât de repede refaci energia consumată</strong>. Bateria oferă rezervă, iar solarul, alternatorul și rețeaua determină cât de des acea rezervă este completată.</p>

  <h2>Alege 12 V sau 24 V înainte de componentele mari</h2>
  <p>Tensiunea sistemului influențează curentul, invertorul, MPPT-ul, încărcătoarele și consumatorii DC. La aceeași putere, 24 V înseamnă aproximativ jumătate din curentul unui sistem de 12 V. Avantajul poate fi important la puteri mari, dar consumatorii de 12 V pot necesita convertoare.</p>
  <p>Verifică ghidul <a href="/ro/ghiduri/sistem-12v-sau-24v-autorulota/">12 V sau 24 V</a> înainte de cumpărarea componentelor majore. Schimbarea tensiunii ulterior poate obliga la înlocuirea mai multor echipamente.</p>

  <h2>Patru blocaje care trebuie verificate împreună</h2>
  <ul>
    <li><strong>Baterie și BMS:</strong> curentul de descărcare trebuie să acopere invertorul, iar curentul de încărcare trebuie să accepte sursele combinate.</li>
    <li><strong>MPPT:</strong> verifică puterea, Voc, Isc și tensiunea bateriei.</li>
    <li><strong>Alternator și DC-DC:</strong> curentul trebuie să fie sigur pentru alternator, baterie și cablurile de intrare și ieșire.</li>
    <li><strong>Cabluri și protecții:</strong> fiecare circuit se dimensionează după curent și traseu, nu după capacitatea bateriei în Ah.</li>
  </ul>

  <h2>Invertorul nu definește singur sistemul</h2>
  <p>Dacă nu ai nevoie de 230 V în afara campingului, invertorul poate fi mic sau chiar inutil. Pentru sarcini AC mari verifică simultan <a href="/ro/ghiduri/invertor-autorulota-putere/">puterea invertorului</a>, curentul de descărcare al BMS-ului și cablurile DC. Un invertor de 2 kW nu face automat capabilă de 2 kW o baterie cu BMS mic.</p>

  <h2>Ordinea de dimensionare</h2>
  <ol>
    <li>calculează consumul în Wh/zi;</li>
    <li>alege autonomia și chimia bateriei;</li>
    <li>stabilește 12 V sau 24 V;</li>
    <li>dimensionează solarul și MPPT-ul;</li>
    <li>dimensionează DC-DC-ul după timpul real de condus;</li>
    <li>dimensionează încărcătorul 230 V după timpul de conectare;</li>
    <li>alege invertorul după sarcinile AC;</li>
    <li>închide proiectul cu cabluri, siguranțe, bare, întrerupătoare și montaj.</li>
  </ol>

  <h2>Limitele calculatorului</h2>
  <p>MyPowerSetup oferă cerințe și o arhitectură coerentă, nu un proiect de execuție. Instalația de 230 V, împământarea, protecția diferențială, valorile finale ale siguranțelor și traseele trebuie verificate după echipamentul real și regulile aplicabile. Pentru lucrări pe care nu le poți valida în siguranță, folosește un specialist calificat.</p>
  <p>Pornește de la <a href="/ro/#calculator-preview">calculatorul sistemului</a> și folosește ghidurile dedicate pentru fiecare componentă înainte de cumpărare.</p>
</section>`,
    faq: Object.freeze([
      ["Pot încărca aceeași baterie din solar, DC-DC și 230 V?", "Da, dacă toate sursele sunt compatibile cu tensiunea și chimia bateriei, iar curentul total de încărcare rămâne în limitele bateriei/BMS-ului și ale echipamentelor."],
      ["Am nevoie obligatoriu de invertor?", "Nu. Invertorul este necesar doar pentru consumatori care au nevoie de 230 V atunci când nu ești conectat la rețea. Consumatorii DC pot funcționa fără el."],
      ["Ce componentă aleg prima?", "Începe cu consumul zilnic și autonomia. Apoi stabilește bateria și tensiunea sistemului, după care dimensionezi sursele de încărcare, invertorul, cablurile și protecțiile."],
    ]),
  }),

});

function schemaFor(route, item) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: item.title,
        description: item.description,
        mainEntityOfPage: `https://mypowersetup.com${route}`,
        inLanguage: "ro-RO",
        publisher: { "@type": "Organization", name: "MyPowerSetup", url: "https://mypowersetup.com/" },
      },
      {
        "@type": "FAQPage",
        mainEntity: item.faq.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
}

export function romanianGrowthContent(route) {
  return RO_GROWTH_CONTENT[route] || null;
}

export function enhanceRomaniaSearchContent(html, market, route) {
  if (market !== "ro" || typeof html !== "string") return html;
  const item = romanianGrowthContent(route);
  if (!item || html.includes("data-ro-search-growth=")) return html;
  if (!html.includes('<aside class="cta">') || !html.includes("</head>")) return html;

  const schema = `<script type="application/ld+json" data-ro-search-growth-schema>${JSON.stringify(schemaFor(route, item))}</script>`;
  let output = html.replace("</head>", `${schema}</head>`);
  output = output.replace('<aside class="cta">', `${item.body}<aside class="cta">`);
  return output;
}
