const SI_GROWTH_CONTENT = Object.freeze({
  "/si/vodici/kapaciteta-baterije-avtodom/": Object.freeze({
    title: "Kakšno kapaciteto baterije potrebuje avtodom?",
    description: "Izračun baterije za avtodom v Wh in Ah glede na dnevno porabo, avtonomijo, LiFePO4 ali AGM ter 12/24 V sistem.",
    body: `
<section data-si-search-growth="kapaciteta-baterije-avtodom">
  <h2>Kratek odgovor: najprej izračunaj Wh na dan</h2>
  <p>Oznaka 100 Ah sama ne pove, ali bo baterija zadostovala. Najprej seštej dnevno energijo vseh porabnikov, nato upoštevaj dneve brez polnjenja, varnostno rezervo, uporabni delež baterije in sistemsko napetost.</p>
  <p>MyPowerSetup za dimenzioniranje uporablja približek <strong>nazivna energija baterije ≈ dnevna poraba × dnevi avtonomije × 1,15 ÷ uporabni delež</strong>. V modelu je uporabni delež 80 % za LiFePO₄ in 50 % za AGM/svinčeno baterijo. Končne omejitve vedno določa podatkovni list konkretne baterije in BMS.</p>
  <h2>Primer: 830 Wh/dan in dva dneva avtonomije</h2>
  <p>Hladilnik 450 Wh, prenosnik 260 Wh, luči 90 Wh in črpalka 30 Wh skupaj pomenijo 830 Wh/dan.</p>
  <p>Vrednost 450 Wh za hladilnik je le primer. Pred izbiro baterije preveri <a href="/si/vodici/poraba-kompresorski-hladilnik-avtodom/">dejansko dnevno porabo kompresorskega hladilnika</a>: temperatura okolice in delovni cikel lahko bistveno spremenita Wh/dan.</p>
  <ul><li><strong>LiFePO₄:</strong> 830 × 2 × 1,15 ÷ 0,80 ≈ 2.386 Wh, zato kalkulator zaokroži približno na 2.400 Wh.</li><li><strong>AGM:</strong> 830 × 2 × 1,15 ÷ 0,50 ≈ 3.818 Wh, zato kalkulator zaokroži približno na 3.900 Wh.</li></ul>
  <p>Pri 12 V je 2.400 Wh približno 200 Ah, pri 24 V pa približno 100 Ah. Zato Ah vedno primerjaj skupaj z napetostjo.</p>
  <h2>Kdaj razmišljati o 24 V</h2>
  <p>Pri isti moči 24 V približno prepolovi tok glede na 12 V. To je uporabno pri večjih baterijah in močnejših inverterjih, ker zmanjša zahteve glede toka in izgub. Samodejni način MyPowerSetup preklopi na 24 V pri izračunani bateriji nad 2.400 Wh ali inverterju nad 1.200 W.</p>
  <h2>Pred nakupom preveri</h2>
  <ul><li>dejansko porabo v Wh/dan;</li><li>največji neprekinjeni tok BMS;</li><li>dovoljeni polnilni tok in temperaturne omejitve;</li><li>združljivost z MPPT, DC-DC in 230 V polnilnikom;</li><li>mere, maso, priključke in prostor za vgradnjo.</li></ul>

  <h2>Ne računaj, da bo solar na voljo vsak dan</h2>
  <p>Avtonomijo baterije izberi za obdobje, ko nimaš zanesljivega polnjenja. Če želiš dva dni neodvisnosti, ne predpostavljaj, da bosta oba dneva sončna ali da boš dovolj dolgo vozil za DC-DC polnjenje. Senca, vreme, lokacija in način potovanja lahko močno zmanjšajo energijo, ki jo povrneš.</p>
  <p>Robustna logika je: baterija pokrije izbrano obdobje brez zagotovljenega vira, solar, alternator in 230 V pa nato določajo, kako hitro energijo povrneš. Tako istega prihodnjega polnjenja ne šteješ dvakrat.</p>

  <h2>Kapaciteta in največji tok sta ločeni zahtevi</h2>
  <p>Baterija z dovolj Wh lahko še vedno ne podpira močnega inverterja, če BMS omejuje stalni ali konični tok. Preveri <a href="/si/vodici/inverter-avtodom-moc/">zahtevo inverterja</a>, največji tok BMS-a, kable in zaščite kot en sistem.</p>
  <p>Na polnilni strani se lahko istočasno seštejejo tokovi iz <a href="/si/vodici/mppt-regulator-avtodom/">MPPT-ja</a>, <a href="/si/vodici/dc-dc-polnilnik-avtodom/">DC-DC-ja</a> in 230 V polnilnika. Baterija mora skupni tok dovoljevati ali pa mora krmiljenje sistema preprečiti prekoračitev.</p>

  <h2>Kontrolni seznam za končno izbiro baterije</h2>
  <ul>
    <li>dnevna poraba v Wh in dnevi avtonomije;</li>
    <li>uporabni delež glede na kemijo in navodila proizvajalca;</li>
    <li>sistemska napetost 12 V ali 24 V;</li>
    <li>stalni in konični tok BMS-a;</li>
    <li>največji polnilni tok vseh virov skupaj;</li>
    <li>temperaturne omejitve polnjenja in praznjenja;</li>
    <li>mere, masa, priključki in varen način pritrditve;</li>
    <li>združljivost z obstoječimi polnilniki in DC porabniki.</li>
  </ul>
  <p>Scenarij najprej preveri v <a href="/si/#calculator-preview">MyPowerSetup kalkulatorju</a>, nato pa podatke konkretne baterije primerjaj z izračunano energijo in tokovi.</p>

<section class="example" data-expansion-battery-guide="si" data-live-offers="0"><h2>Trije primeri baterij LiFePO₄ za premišljeno izbiro</h2><p>Pri 830 Wh/dan in dveh dneh avtonomije je izračunana nazivna potreba približno 2.386 Wh. Bateriji 12,8 V / 200 Ah in 25,6 V / 100 Ah imata vsaka 2.560 Wh nazivne energije. Različica 25,6 V / 200 Ah ima 5.120 Wh; smiselna je za primerjavo pri večji zahtevani avtonomiji. Napetosti instalacije ne spreminjaj samo zaradi nižje cene. To so izračuni, ne meritve avtonomije.</p><p>Ločeno preveri meje BMS, polnjenje, mere, temperaturo in instalacijo; to niso univerzalna priporočila. Partnerske povezave: ob nakupu lahko prejmemo provizijo. Ceno, zalogo in dostavo v Slovenijo preveri pri prodajalcu.</p><p data-battery-guide-fallback>Trenutno ni sveže preverjene ponudbe.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20261230-eu1"></script></section>
</section>`,
    faq: Object.freeze([
      ["Koliko Ah baterije potrebujem v avtodomu?", "Ni univerzalnega števila. Najprej izračunaj Wh na dan, avtonomijo, kemijo baterije in napetost sistema, šele nato pretvori rezultat v Ah."],
      ["Ali je 200 Ah pri 12 V enako kot 200 Ah pri 24 V?", "Ne. Pri 24 V ima 200 Ah približno dvakrat več nazivno shranjene energije kot pri 12 V."],
      ["Lahko AGM preprosto zamenjam z LiFePO4?", "Ne vedno. Preveriti je treba BMS, alternator oziroma DC-DC, MPPT, 230 V polnilnik, kable in polnilne napetosti."],
    ]),
  }),
  "/si/vodici/koliko-soncnih-panelov-avtodom/": Object.freeze({
    title: "Koliko sončnih panelov potrebuje avtodom?",
    description: "Izračun potrebne solarne moči avtodoma iz Wh/dan, sezone, izgub, prostora na strehi ter omejitev MPPT regulatorja.",
    body: `
<section data-si-search-growth="koliko-soncnih-panelov-avtodom">
  <h2>Wp izhaja iz porabe, ne iz občutka</h2>
  <p>Vprašanje, ali je 200 W dovolj, nima dobrega odgovora brez dnevne porabe. MyPowerSetup dnevne Wh deli z uporabnimi sončnimi urami, upošteva 75 % skupno učinkovitost sistema in doda 15 % rezerve.</p>
  <p>Načrtovalni približek je <strong>Wp ≈ Wh/dan × 1,15 ÷ (ekvivalentne sončne ure × 0,75)</strong>.</p>
  <h2>Primer za 900 Wh porabe na dan</h2>
  <ul><li><strong>Poletje, 4,5 h:</strong> približno 307 W → kalkulator zaokroži okoli 350 Wp.</li><li><strong>Pomlad/jesen, 3 h:</strong> približno 460 W → okoli 500 Wp.</li><li><strong>Zima, 1,5 h:</strong> približno 920 W → okoli 950 Wp.</li></ul>
  <p>Sezonske vrednosti v kalkulatorju so splošne predpostavke. Za konkreten kraj in mesec preveri rezultat tudi v <a href="https://joint-research-centre.ec.europa.eu/pvgis-online-tool_en" rel="external noopener">PVGIS Evropske komisije</a>.</p>
  <h2>Streha je pogosto dejanska omejitev</h2>
  <p>Izmeri uporabno površino med strešnimi okni, klimo, antenami in nosilci. Delna senca lahko močno zmanjša proizvodnjo. Če izračunana moč ne gre na streho, je bolj smiselno zmanjšati porabo ali kombinirati solar z DC-DC polnjenjem in 230 V kot pa predpostaviti, da bo manjši panel proizvedel enako energijo.</p>
  <h2>Panele in MPPT preveri skupaj</h2>
  <p>Vezava v serijo zvišuje napetost, vzporedna vezava pa tok. Pred nakupom preveri Voc, Isc, temperaturni vpliv in največjo dovoljeno PV napetost regulatorja.</p>

  <h2>Solar primerjaj z baterijo in drugimi viri polnjenja</h2>
  <p>Wp sami po sebi ne povedo, ali bo sistem energijsko uravnotežen. Primerjaj dnevno porabo z energijo, ki jo lahko realno povrneš. Če več dni stojiš, solar postane glavni vir. Če vsak dan voziš, lahko pravilno dimenzioniran <a href="/si/vodici/dc-dc-polnilnik-avtodom/">DC-DC polnilnik</a> povrne pomemben del dnevne porabe.</p>
  <p>Velika baterija lahko za nekaj dni skrije premalo solarja, ne reši pa dolgoročnega primanjkljaja. Prav tako velik solarni niz ne pomaga, če baterija ali MPPT ne moreta sprejeti razpoložljivega toka.</p>

  <h2>Senca in položaj avtodoma sta del realnega rezultata</h2>
  <p>Strešno okno, klima, antena ali nosilec lahko del dneva senčijo panel. Učinek je odvisen od notranje zgradbe panela in vezave. Pri postavitvi pusti prostor za prezračevanje, servis in pot kablov ter se izogni predvidljivim sencam.</p>
  <p>Avtodom je parkiran v različnih smereh, zato paneli pogosto niso optimalno usmerjeni. PVGIS pomaga oceniti lokalni solarni vir, vendar ne pozna sence na tvoji strehi, naklona vozila ali dejanske parkirne navade. Rezultat uporabljaj kot preverjanje scenarija, ne kot zagotovilo proizvodnje.</p>

  <h2>Pogoste napake pri dimenzioniranju solarja</h2>
  <ul>
    <li>izbira Wp pred izračunom Wh/dan;</li>
    <li>uporaba istega pričakovanja za poletje in zimo;</li>
    <li>ignoriranje sence, strešne površine in prostora za servis;</li>
    <li>preverjanje Wp brez Voc in Isc;</li>
    <li>izbira MPPT-ja brez napetosti baterije;</li>
    <li>predpostavka, da paneli ves čas dajejo nazivno moč;</li>
    <li>ignoriranje DC-DC in 230 V polnjenja v celotnem energijskem proračunu.</li>
  </ul>
  <p>Začni z <a href="/si/#calculator-preview">MyPowerSetup kalkulatorjem</a>, nato končno konfiguracijo panelov preveri skupaj z vodnikom za <a href="/si/vodici/mppt-regulator-avtodom/">MPPT regulator</a>.</p>

  <h2>Baterija določa, koliko časa lahko premostiš slab solarni dan</h2>
  <p>Solar in baterija opravljata različni nalogi. Paneli energijo proizvajajo, baterija pa jo časovno premika med proizvodnjo in porabo. Če imaš dovolj veliko baterijsko rezervo za dva dni, lahko premostiš oblačen dan, vendar moraš energijo pozneje še vedno povrniti. Zato večja baterija ni nadomestilo za trajno premajhen vir polnjenja.</p>
  <p>Pri načrtovanju preveri dva scenarija: običajen dan, ko solar pokrije večino porabe, in slabši dan, ko pomaga baterija, DC-DC ali 230 V. Tako vidiš, ali sistem deluje tudi zunaj idealnih pogojev.</p>

  <h2>Serijska in vzporedna vezava imata različne posledice</h2>
  <p>Serijska vezava zviša napetost niza in lahko zmanjša tok po daljšem PV kablu, vendar mora skupni Voc ostati pod mejo MPPT-ja tudi pri mrazu. Vzporedna vezava ohrani nižjo napetost in poveča tok, kar vpliva na kabel, konektorje in zaščito. Pri delni senci se lahko konfiguraciji obnašata različno.</p>
  <p>Končne vezave ne izbiraj samo po številu panelov. Uporabi Voc, Isc, temperaturne koeficiente, dolžino kabla in vhodne omejitve konkretnega <a href="/si/vodici/mppt-regulator-avtodom/">MPPT regulatorja</a>.</p>

<section class="example" id="solar-panel-comparison" data-solar-guide-market="si" data-live-offers="0">
<h2>Prilagodljiv ali zložljiv panel: 100 Wp, različna uporaba</h2><p>Če je prostora na strehi malo ali pogosto parkiraš v senci, primerjaj maso, mere in električne omejitve, ne le nazivne moči. Dva konkretna primera proizvajalca ALLPOWERS:</p>
<div role="region" aria-label="Prilagodljiv ali zložljiv panel: 100 Wp, različna uporaba" tabindex="0" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th scope="col">Lastnost</th><th scope="col">Prilagodljivi SF100</th><th scope="col">Zložljivi SE100</th></tr></thead><tbody><tr><th scope="row">Nazivna moč</th><td>100 Wp</td><td>100 Wp</td></tr><tr><th scope="row">Razprte mere</th><td>100,78 × 57,98 cm</td><td>105 × 58,7 cm</td></tr><tr><th scope="row">Masa</th><td>2,39 kg</td><td>3,8 kg</td></tr><tr><th scope="row">Napetost odprtega kroga (Voc)</th><td>30,6 V</td><td>24,48 V</td></tr><tr><th scope="row">Kratkostični tok (Isc)</th><td>4,58 A</td><td>5,33 A</td></tr></tbody></table></div>
<p>SF100 je za 1,41 kg lažji in ima nizek profil; zanimiv je za ustrezno podlago. SE100 ima nastavljivo stojalo in meri zložen približno 58,7 × 58,7 cm. Medtem ko je avtodom v senci, lahko panel postaviš na sonce. Med vožnjo ga varno pospravi. Gre za podatke proizvajalca, ne lastne meritve. <a href="https://iallpowers.eu/products/allpowers-sf100-flexible-solar-panel-100w">specifikacija SF100</a> · <a href="https://iallpowers.eu/products/solax-se100">specifikacija SE100</a>.</p>
<h3>400 Wp na strehi ali 100 Wp na tleh?</h3><p>Pri 4,5 ekvivalentnih sončnih urah in 75-odstotni učinkovitosti model za 100 Wp oceni približno 338 Wh/dan, za 400 Wp pa 1.350 Wh. Pri treh urah sta vrednosti 225 in 900 Wh. Za zgornji scenarij 900 Wh/dan 400 Wp pri treh urah pokrije le modelirano porabo, ne pa še 15-odstotne rezerve. Štirje SF100 tehtajo 9,56 kg in zavzamejo približno 2,34 m² brez pritrdilnih elementov in odmikov. Prenosni panel ne nadomesti vedno fiksnega sistema.</p>
<p>Nazivna napetost baterije ni enaka Voc panela. Pred nakupom naj strokovnjak preveri Voc pri nizkih temperaturah, Isc, omejitve MPPT ali solarnega vhoda postaje, priključke, pritrditev in polnilni tok. Primerjava ni načrt vezave ali zagotovilo proizvodnje. <a href="/si/#calculator-preview">Izračunaj potrebno moč za svojo porabo →</a></p>
<h3>Primerjaj posamezni panel in komplet štirih</h3><p>Ponudbe so iz zadnje uspešne posodobitve kataloga, v EUR, brez stroškov montaže. Povezave so partnerske; od nakupa lahko prejmemo provizijo. Aktualno ceno, zalogo in dostavo v Slovenijo preveri pri trgovcu.</p>
<p data-sk-solar-fallback>Trenutno ni sveže preverjene ponudbe. Tehnična primerjava ostaja na voljo.</p>
<script type="module" src="/src/sk-solar-guide-offers.js?v=20261231-eu2"></script>
</section>
</section>`,
    faq: Object.freeze([
      ["Je 200 W solarja dovolj za avtodom?", "Lahko je dovolj pri majhni porabi in dobrih poletnih pogojih, vendar je pravilen odgovor odvisen od Wh/dan, sezone, lokacije in senčenja."],
      ["Ali lahko za zimo uporabim isti solarni izračun kot za poletje?", "Ne. Razpoložljiva sončna energija se po sezonah zelo spreminja, zato mora biti zimski scenarij bistveno bolj konservativen."],
      ["Najprej izberem panele ali MPPT?", "Najprej oceni potrebno Wp, nato pa končno konfiguracijo panelov in MPPT preveri skupaj glede na Wp, Voc, Isc in napetost baterije."],
    ]),
  }),
  "/si/vodici/lifepo4-ali-agm-avtodom/": Object.freeze({
    title: "LiFePO4 ali AGM za avtodom?",
    description: "Primerjava LiFePO4 in AGM baterij za avtodom glede uporabne energije, mase, polnjenja, BMS in združljivosti obstoječega sistema.",
    body: `
<section data-si-search-growth="lifepo4-ali-agm-avtodom">
  <h2>Primerjaj uporabno energijo, ne samo Ah</h2>
  <p>Dve 100 Ah bateriji ne pomenita nujno enake praktične avtonomije. Pri dimenzioniranju so pomembni napetost, nazivna energija, načrtovan uporabni delež in združljivost polnilnega sistema.</p>
  <p>MyPowerSetup uporablja konservativno predpostavko 80 % uporabne kapacitete za LiFePO₄ in 50 % za AGM. Specifikacija konkretne baterije ima vedno prednost.</p>
  <h2>Isti scenarij lahko zahteva zelo različno nazivno kapaciteto</h2>
  <p>Pri 830 Wh/dan, dveh dneh avtonomije in 15 % rezervi model oceni približno 2,4 kWh LiFePO₄ oziroma 3,9 kWh AGM. Razlika se nato pokaže tudi v masi in prostoru.</p>
  <h2>Prehod na LiFePO4 ni nujno samo zamenjava baterije</h2>
  <p>Preveri alternator oziroma DC-DC, solarni regulator, 230 V polnilnik, največji polnilni tok in BMS. Posebej preveri polnjenje pri nizkih temperaturah; nekatere LiFePO₄ baterije potrebujejo blokado polnjenja pod določeno temperaturo.</p>
  <h2>Kdaj je AGM še smiselna izbira</h2>
  <p>AGM je lahko smiselna pri majhnem, občasno uporabljenem in že združljivem sistemu, kjer sta nižja začetna cena in preprostost pomembnejši od mase ter večje uporabne energije.</p>

  <h2>Primerjaj celoten strošek sistema, ne samo cene baterije</h2>
  <p>Pri prehodu na LiFePO₄ upoštevaj morebitno zamenjavo DC-DC polnilnika, nastavitev ali zamenjavo 230 V polnilnika, profil MPPT regulatorja, kable in zaščite. AGM z večjo nazivno kapaciteto je lahko cenejša na začetku, vendar za enako načrtovano uporabno energijo pogosto zahteva več prostora in mase.</p>
  <p>Primerjaj dve popolni konfiguraciji, ki zagotavljata isto avtonomijo. Tako vidiš razliko v masi, uporabni energiji, hitrosti polnjenja, potrebnih spremembah ter dejanski ceni celotne nadgradnje.</p>

  <h2>Nizke temperature vplivajo na polnjenje in praznjenje različno</h2>
  <p>Ne sklepaj, da je baterijo mogoče polniti pri isti temperaturi, pri kateri jo je še mogoče prazniti. Omejitve so odvisne od konkretnega modela in BMS-a. Če avtodom uporabljaš pozimi, preveri minimalno temperaturo polnjenja ter ali BMS polnjenje sam blokira oziroma ali baterija uporablja ogrevanje.</p>
  <p>Tudi pri AGM preveri priporočene polnilne napetosti in morebitno temperaturno kompenzacijo. Nastavitev druge baterije ni zanesljiva samo zato, ker imata obe nazivno napetost 12 V.</p>

<section class="example" data-expansion-component-guide="si" data-component-kind="winter_battery" data-live-offers="0"><h2>Se samogretje pozimi splača? Dve konkretni bateriji s 100 Ah</h2><p>Pri običajni bateriji proizvajalec navaja temperaturo polnjenja od 0 do 50 °C. Samogrelna izvedba za ogrevanje celic potrebuje najmanj 15 A polnilnega toka, gretje pa se zaključi pri +5 °C. Pozimi šibek solarni vir zato morda ne zažene ogrevanja. Preveri temperaturo baterije, ne samo zraka.</p><p>Obe imata nazivno 12,8 V × 100 Ah = 1 280 Wh. Pri 80 % načrtovani uporabi je to 1 024 Wh; poraba 600 Wh/dan v dveh dneh pomeni 1 200 Wh, zato ena baterija ne zadošča niti brez izgub. To je računski primer, ne preizkus na mrazu ali zagotovljena avtonomija. Gretje ne poveča nazivne kapacitete. V temperiranem prostoru je lahko dovolj običajna izvedba; če je možna zmrzal, preveri zaščito pri polnjenju, potreben tok in navodila proizvajalca.</p><p>Podatki proizvajalca: <a href="https://www.ipowerqueen.de/en/products/power-queen-12v-100ah-lifepo4-deep-cycle-battery" rel="nofollow noopener">Power Queen 100 Ah Deep Cycle</a> · <a href="https://www.ipowerqueen.de/en/products/power-queen-12v-100ah-self-heating-lifepo4-battery" rel="nofollow noopener">Power Queen 100 Ah Self-Heating</a>.</p><p><strong>Partnerske povezave: ob nakupu lahko prejmemo provizijo. Končno ceno v EUR, dostavo v Slovenijo in zalogo preveri v košarici.</strong> <a href="https://www.ipowerqueen.de/en/pages/shipping-policy" rel="nofollow noopener">Pogoji dostave v EU</a>.</p><p data-component-guide-fallback>Trenutno ni dovolj sveže in preverjene ponudbe. Primerjaj specifikacije obeh izvedb.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20261231-cold-eu"></script></section>
  <h2>Kontrolni seznam pred zamenjavo AGM z LiFePO4</h2>
  <ul>
    <li>izračunaj dejanske Wh/dan in zahtevano avtonomijo;</li>
    <li>potrdi sistemsko napetost 12 V ali 24 V;</li>
    <li>preveri stalni in konični tok BMS-a glede na inverter;</li>
    <li>preveri največji dovoljeni polnilni tok baterije;</li>
    <li>preveri alternator in <a href="/si/vodici/dc-dc-polnilnik-avtodom/">DC-DC polnilnik</a>;</li>
    <li>preveri profil <a href="/si/vodici/mppt-regulator-avtodom/">MPPT regulatorja</a> in 230 V polnilnika;</li>
    <li>preveri delovanje pri nizkih temperaturah;</li>
    <li>primerjaj maso, mere, priključke, pritrditev in kable.</li>
  </ul>
  <p>Najprej uporabi <a href="/si/#calculator-preview">MyPowerSetup kalkulator</a> za zahtevano energijo, nato izberi kemijo baterije, ki ta scenarij podpira brez nepotrebnih sprememb ali skritih omejitev.</p>


  <h2>Dovoljena PV moč je povezana tudi z napetostjo baterije</h2>
  <p>Isti model MPPT lahko pri 12 V in 24 V podpira različno nazivno moč panelov, ker je največji polnilni tok regulatorja omejen. Zato oznaka »30 A« brez napetosti baterije in konfiguracije panelov ne pove dovolj za varno izbiro.</p>
  <p>Ko kalkulator oceni potreben tok, v podatkovnem listu konkretnega regulatorja preveri dovoljeno PV moč, največji Voc in največji Isc. Vse omejitve morajo biti izpolnjene hkrati.</p>

  <h2>Isc in zaščite ne izhajajo samo iz Wp</h2>
  <p>Dve solarni konfiguraciji z enako skupno močjo imata lahko zelo različne tokove kratkega stika. Pri vzporedni vezavi se Isc vej sešteva. Preveri vhodne omejitve MPPT-ja ter zahteve proizvajalca za zaščito in odklop.</p>
  <p>Na PV strani dimenzioniraj kabel po toku, dolžini, temperaturi in dovoljenem padcu napetosti. Na strani baterije mora kabel varno prenašati največji polnilni tok regulatorja. Če se sistemska napetost spremeni, preveri oba dela ponovno.</p>

  <h2>Kontrolni seznam pred nakupom MPPT-ja</h2>
  <ul>
    <li>napetost baterije 12 V ali 24 V;</li>
    <li>skupna moč panelov v Wp;</li>
    <li>največji Voc celotnega niza pri nizki temperaturi;</li>
    <li>največji Isc serijske/vzporedne konfiguracije;</li>
    <li>potreben polnilni tok proti bateriji;</li>
    <li>dovoljena PV moč pri izbrani napetosti baterije;</li>
    <li>polnilni profil, združljiv z baterijo in BMS-om;</li>
    <li>kabli, varovalke, odklop in montaža po navodilih.</li>
  </ul>
  <p>Izbiro vedno poveži z vodnikom za <a href="/si/vodici/koliko-soncnih-panelov-avtodom/">potrebno solarno moč</a> in z <a href="/si/#calculator-preview">izračunom celotnega sistema</a>; ne izbiraj regulatorja samo po eni številki v imenu modela.</p>
</section>`,
    faq: Object.freeze([
      ["Ali LiFePO4 pri enakih Ah zagotovi več uporabne energije kot AGM?", "Običajno da, vendar je dejanski uporabni delež odvisen od konkretne baterije in omejitev BMS."],
      ["Ali pri prehodu na LiFePO4 potrebujem DC-DC?", "Odvisno od vozila, alternatorja in baterije. Pri sodobnih vozilih DC-DC pogosto omogoči bolj nadzorovan tok in ustrezen polnilni profil."],
      ["Je AGM še primerna za avtodom?", "Da. Pri preprostih in manj pogosto uporabljenih sistemih je lahko še vedno razumna izbira, če ustrezajo masa, uporabna energija in način polnjenja."],
    ]),
  }),
  "/si/vodici/mppt-regulator-avtodom/": Object.freeze({
    title: "Kako izbrati MPPT regulator za avtodom?",
    description: "Dimenzioniranje MPPT regulatorja po moči panelov, toku polnjenja, Voc, Isc, napetosti baterije ter serijski ali vzporedni vezavi.",
    body: `
<section data-si-search-growth="mppt-regulator-avtodom">
  <h2>Oznaka 30 A ni dovolj za pravilno izbiro</h2>
  <p>MPPT mora ustrezati tako PV strani kot bateriji. Preveriti je treba največjo PV napetost, dovoljeno moč oziroma tok panelov in največji polnilni tok proti bateriji.</p>
  <p>MyPowerSetup izhodni tok ocenjuje kot <strong>solarna moč ÷ referenčna polnilna napetost × 1,25</strong>. Pri 400 W in 12 V LiFePO₄ je referenca 14,6 V: približno 34,2 A, zaokroženo na 40 A. Regulator s 30 A je za to predpostavko premajhen.</p>
  <h2>Voc mora ostati pod dovoljeno mejo</h2>
  <p>Napetost odprtega kroga panelov pri nižjih temperaturah naraste. Pri serijski vezavi se Voc sešteva, zato mora konfiguracija ostati pod največjo PV napetostjo regulatorja tudi v hladnih pogojih.</p>
  <p>Končno konfiguracijo preveri v podatkovnih listih panelov in regulatorja. <a href="https://www.victronenergy.si/solar-charge-controllers" rel="external noopener">Dokumentacija proizvajalca MPPT regulatorjev</a> navaja meje napetosti, toka in moči za posamezne modele.</p>
  <h2>Serijsko ali vzporedno?</h2>
  <p>V seriji se seštevajo napetosti, pri vzporedni vezavi pa tokovi. Izbira je odvisna od panelov, kablov, senčenja in vhodnih omejitev regulatorja.</p>
  <h2>Preveri tudi profil baterije</h2>
  <p>Regulator mora omogočiti polnilni profil, ki ustreza AGM ali LiFePO₄ bateriji. Ne predpostavljaj, da je nastavitev za eno kemijo primerna tudi za drugo.</p>

  <h2>Dovoljena PV moč je povezana tudi z napetostjo baterije</h2>
  <p>Isti model MPPT lahko pri 12 V in 24 V podpira različno nazivno moč panelov, ker je največji polnilni tok regulatorja omejen. Zato oznaka »30 A« brez napetosti baterije in konfiguracije panelov ne pove dovolj za varno izbiro.</p>
  <p>Ko kalkulator oceni potreben tok, v podatkovnem listu konkretnega regulatorja preveri dovoljeno PV moč, največji Voc in največji Isc. Vse omejitve morajo biti izpolnjene hkrati.</p>

  <h2>Isc in zaščite ne izhajajo samo iz Wp</h2>
  <p>Dve solarni konfiguraciji z enako skupno močjo imata lahko zelo različne tokove kratkega stika. Pri vzporedni vezavi se Isc vej sešteva. Preveri vhodne omejitve MPPT-ja ter zahteve proizvajalca za zaščito in odklop.</p>
  <p>Na PV strani dimenzioniraj kabel po toku, dolžini, temperaturi in dovoljenem padcu napetosti. Na strani baterije mora kabel varno prenašati največji polnilni tok regulatorja. Če se sistemska napetost spremeni, preveri oba dela ponovno.</p>

  <h2>30 A ali 60 A? Trije primeri pred nakupom</h2>
  <p>MyPowerSetup pri izračunu za LiFePO₄ uporabi referenčno polnilno napetost 14,6 V (29,2 V pri 24 V), 25 % rezerve in zaokroževanje navzgor na deset amperov. To je računska predpostavka, ne priporočena nastavitev baterije: upoštevaj navodila proizvajalca svoje baterije.</p>
  <ul><li><strong>300 Wp, 12 V:</strong> približno 25,7 A z rezervo → 30 A; Power Queen 30 A je lahko dovolj.</li><li><strong>550 Wp, 12 V:</strong> približno 47,1 A → 50 A; Power Queen 30 A ne pokrije te zahteve, Victron SmartSolar 250/60-MC4 s 60 A pa je možnost za preverjanje.</li><li><strong>550 Wp, 24 V:</strong> približno 23,5 A → 30 A; model s 60 A ni samodejno potreben.</li></ul>
  <p>Podatkovni list navaja 450/900 W pri 12/24 V za <a href="https://www.ipowerqueen.de/en/products/power-queen-12-24v-30amp-mppt-solar-charge-controller-and-bluetooth-adapter" rel="external noopener">Power Queen 30 A</a> in 860/1720 W za <a href="https://www.victronenergy.com/media/pg/Manual_SmartSolar_MPPT_150-60_up_to_250-70/en/technical-specifications.html" rel="external noopener">Victron SmartSolar 250/60</a>. Posebej preveri Voc v mrazu, Isc, BMS, kable in zaščito. Primerjaj končno ceno z DDV, dostavo in morebitnimi stroški uvoza; britanska cena brez DDV ni končna.</p>
  <p><a href="/si/#calculator-preview">Izračunaj potrebno velikost in primerjaj razpoložljive združljive ponudbe</a>. Seznam sledi tvojemu izračunu in preverjeni razpoložljivosti, ne najdražjemu modelu.</p>

<section class="example" data-expansion-component-guide="si" data-component-kind="controller" data-live-offers="0"><h2>Primer nakupa: 30 A MPPT</h2><p>Dokumentirani model dovoljuje do 450 Wp pri 12 V ali 900 Wp pri 24 V, z največjo PV vhodno napetostjo 100 V. Ločeno preveri Voc v mrazu, Isc in dovoljeni tok baterije. Pri primeru 550 Wp in 12 V izloči ta 30 A model.</p><p>Partnerske povezave: ob nakupu lahko prejmemo provizijo. Končno ceno, DDV, zalogo in dostavo v Slovenijo preveri pri prodajalcu.</p><p data-component-guide-fallback>Trenutno ni sveže preverjene ponudbe.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20261231-components"></script></section>

  <h2>Kontrolni seznam pred nakupom MPPT-ja</h2>
  <ul>
    <li>napetost baterije 12 V ali 24 V;</li>
    <li>skupna moč panelov v Wp;</li>
    <li>največji Voc celotnega niza pri nizki temperaturi;</li>
    <li>največji Isc serijske/vzporedne konfiguracije;</li>
    <li>potreben polnilni tok proti bateriji;</li>
    <li>dovoljena PV moč pri izbrani napetosti baterije;</li>
    <li>polnilni profil, združljiv z baterijo in BMS-om;</li>
    <li>kabli, varovalke, odklop in montaža po navodilih.</li>
  </ul>
  <p>Izbiro vedno poveži z vodnikom za <a href="/si/vodici/koliko-soncnih-panelov-avtodom/">potrebno solarno moč</a> in z <a href="/si/#calculator-preview">izračunom celotnega sistema</a>; ne izbiraj regulatorja samo po eni številki v imenu modela.</p>

  <h2>Primer 400 W: ista solarna moč, drugačen tok pri 12 V in 24 V</h2>
  <p>Pri 400 W panelov je osnovni tok na 12 V približno 33 A pred rezervo, pri 24 V pa približno 17 A. To ne pomeni, da lahko regulator izbereš samo iz te delitve, pokaže pa, zakaj je napetost baterije bistvena. MyPowerSetup za načrtovalni tok uporablja dodatno rezervo, nato pa mora konkretni regulator še vedno prestati preverjanje Voc, Isc in dovoljene PV moči.</p>
  <p>Če razmišljaš o prehodu iz 12 V na 24 V, ne preveri samo MPPT-ja. Baterija, DC-DC, inverter in DC porabniki morajo biti združljivi z novo napetostjo. Vodnik <a href="/si/vodici/12v-ali-24v-sistem-avtodom/">12 V ali 24 V</a> pomaga preveriti posledice za celoten sistem.</p>

  <h2>Montaža, temperatura in povezave vplivajo na dejansko zmogljivost</h2>
  <p>Regulator namesti skladno z zahtevami proizvajalca glede prezračevanja, orientacije in odmikov. Visoka temperatura lahko omeji zmogljivost elektronike, slabi priključki pa povečajo padec napetosti in segrevanje. Po montaži preveri navor priključkov in kablov ne napeljuj tako, da mehansko obremenjujejo sponke.</p>
  <p>Pri končni kontroli primerjaj podatke na zaslonu ali v aplikaciji regulatorja z napetostjo baterije in pričakovano solarno močjo. Če so razlike velike, najprej preveri ožičenje, konfiguracijo panelov in nastavitve baterije, preden sklepaš, da potrebuješ večji MPPT.</p>

</section>`,
    faq: Object.freeze([
      ["Kakšen MPPT potrebujem za 400 W panelov pri 12 V?", "V modelu LiFePO₄ je 400 W ÷ 14,6 V × 1,25 ≈ 34,2 A, zaokroženo na 40 A. Končna izbira mora preveriti tudi Voc, Isc in omejitve proizvajalca."],
      ["Ali lahko za kratek čas presežem največjo PV napetost MPPT?", "Ne načrtuj sistema tako. Voc mora ostati pod dovoljeno mejo regulatorja tudi v najhladnejših pričakovanih pogojih."],
      ["Ali isti MPPT deluje za AGM in LiFePO4?", "Samo če regulator omogoča ustrezen polnilni profil in napetosti za konkretno baterijo."],
    ]),
  }),
  "/si/vodici/inverter-avtodom-moc/": Object.freeze({
    title: "Kakšno moč inverterja potrebuje avtodom?",
    description: "Izbira inverterja za avtodom po hkratnih AC obremenitvah, zagonskem sunku, čistem sinusu, napetosti baterije in DC toku.",
    body: `
<section data-si-search-growth="inverter-avtodom-moc">
  <h2>Inverter dimenzioniraj po realni hkratni obremenitvi</h2>
  <p>Stalna moč mora pokriti naprave na 230 V, ki lahko delujejo hkrati, kratkotrajna moč pa zagon motorjev ali kompresorjev. Večji inverter sam po sebi ne reši premajhne baterije, BMS ali kablov.</p>
  <p>MyPowerSetup uporabi 25 % rezerve nad ocenjeno hkratno AC obremenitvijo in rezultat primerja z največjim navedenim zagonskim sunkom.</p>
  <h2>1.500 W pri 12 V pomeni zelo velik DC tok</h2>
  <p>Že brez izgub je 1.500 W ÷ 12 V približno 125 A. Pri 24 V je približno 62,5 A. Ker inverter ni 100 % učinkovit, je dejanski tok iz baterije še nekoliko večji.</p>
  <p>Zato morajo biti inverter, napetost sistema, BMS, varovalka in presek kablov dimenzionirani skupaj.</p>
  <h2>Čisti ali modificirani sinus</h2>
  <p>Za konservativno priporočilo MyPowerSetup daje prednost inverterjem s čistim sinusom, kadar je to jasno potrjeno v specifikacijah. Občutljiva elektronika, motorji in nekateri polnilniki lahko z modificiranim sinusom delujejo slabše ali sploh ne.</p>
  <h2>Pogoste napake</h2>
  <ul><li>zamenjava oglaševane kratkotrajne moči za stalno moč;</li><li>ignoriranje največjega toka BMS;</li><li>predolgi ali pretanki 12 V kabli;</li><li>namestitev inverterja predaleč od baterije;</li><li>seštevanje naprav, ki v resnici nikoli ne delujejo hkrati.</li></ul>

  <h2>Preveri, ali mora inverter sploh delovati ves čas</h2>
  <p>Inverter porablja energijo tudi pri majhni obremenitvi, nekateri modeli pa imajo opazno porabo tudi brez priključenega porabnika. Če lahko večino naprav napajaš neposredno z 12/24 V ali USB-C, krajši čas delovanja inverterja zmanjša izgube in obremenitev baterije.</p>
  <p>Pri napravi, ki jo uporabljaš le občasno, primerjaj tudi druge možnosti: priklop na 230 V v kampu, namensko DC napajanje ali manj zmogljiv porabnik. Največji inverter ni vedno najbolj praktična rešitev.</p>

  <h2>BMS, kabli in zaščita morajo prenesti dejanski tok</h2>
  <p>Pri 2.000 W in 12 V so tokovi iz baterije zelo visoki, zagonski sunek pa je lahko še večji. Preveri stalni in konični tok BMS-a, dolžino kablov, zmogljivost priključkov, glavno varovalko in odklop. Vodnik za <a href="/si/vodici/kabli-varovalke-12v-avtodom/">kable in varovalke</a> pojasnjuje, zakaj se preseka ne izbira samo po nazivni moči inverterja.</p>
  <p>Če zaradi zahtevane moči tokovi pri 12 V postanejo nepraktični, preveri tudi vodnik <a href="/si/vodici/12v-ali-24v-sistem-avtodom/">12 V ali 24 V</a>. Višja sistemska napetost lahko pri isti moči približno prepolovi tok, vendar zahteva združljive komponente.</p>

  <h2>Kontrolni seznam pred izbiro inverterja</h2>
  <ul>
    <li>vsi AC porabniki in kombinacije, ki lahko delujejo hkrati;</li>
    <li>stalna moč in zagonski sunek pomembnih naprav;</li>
    <li>napetost baterije ter izračunani DC tok;</li>
    <li>stalne in konične omejitve BMS-a;</li>
    <li>čisti sinus, kadar ga zahteva porabnik ali specifikacija;</li>
    <li>poraba v praznem teku in varčni/standby način;</li>
    <li>dolžina in presek kablov ter zaščita tokokroga;</li>
    <li>prezračevanje, temperatura in montažni pogoji proizvajalca.</li>
  </ul>
  <p>Najprej izračunaj scenarij v <a href="/si/#calculator-preview">MyPowerSetup</a>, nato izberi inverter, ki ga baterija, BMS in ožičenje lahko dejansko podprejo.</p>

  <h2>Stalna moč in zagonski sunek sta dve ločeni zahtevi</h2>
  <p>Naprava z nazivno močjo 800 W lahko pri zagonu za kratek čas zahteva bistveno več. Zato preveri oba podatka: stalna moč inverterja mora pokriti hkratno delovanje, njegova kratkotrajna zmogljivost pa zagon najzahtevnejšega porabnika. Če proizvajalec naprave ali inverterja zagonskega podatka ne objavi, načrtuj konservativno in ne predpostavljaj, da bo oglaševana »peak« številka vedno uporabna.</p>
  <p>Pri motorjih, kompresorjih in napravah z napajalniki preveri tudi izkušnje ali dokumentacijo konkretnega proizvajalca. Dve napravi z enako nazivno močjo nimata nujno enakega zagonskega obnašanja.</p>

  <h2>Inverter postavi blizu baterije, AC del pa obravnavaj ločeno</h2>
  <p>Na DC strani so pri večjih močeh tokovi zelo visoki, zato je praviloma smiselna kratka in pravilno dimenzionirana povezava med baterijo in inverterjem. Daljša napeljava poveča padec napetosti in zahteva večji presek. Hkrati mora biti inverter nameščen tako, da ima zahtevano hlajenje in ni izpostavljen vlagi ali mehanskim poškodbam.</p>
  <p>230 V izhod, ozemljitev, zaščitni vodnik in RCD niso podaljšek 12 V pravil. Če inverter napaja fiksno AC napeljavo avtodoma, mora biti ta del zasnovan in preverjen po navodilih opreme in veljavnih pravilih; pri negotovosti naj ga preveri usposobljena oseba.</p>

</section>`,
    faq: Object.freeze([
      ["Kakšen inverter potrebujem za napravo z močjo 1.000 W?", "Preveri tudi druge naprave, ki lahko delujejo hkrati, zagonski sunek in dodaj smiselno rezervo. Sama nazivna moč naprave ni dovolj."],
      ["Je 3.000 W inverter vedno boljši od 1.500 W?", "Ne. Večji inverter je smiseln le, če ga potrebujejo porabniki in ga lahko varno podprejo baterija, BMS, kabli ter zaščite."],
      ["Ali je čisti sinus smiseln v avtodomu?", "Je konservativna izbira za občutljivo elektroniko in zahtevnejše naprave. Vedno preveri zahteve konkretnega porabnika."],
    ]),
  }),
  "/si/vodici/dc-dc-polnilnik-avtodom/": Object.freeze({
    title: "Kako izbrati DC-DC polnilnik za avtodom?",
    description: "Izberi DC-DC polnilnik glede na bivalno baterijo, alternator, čas vožnje, sistem 12/24 V in delovanje pametnega alternatorja.",
    body: `
<section data-si-search-growth="dc-dc-polnilnik-avtodom">
  <h2>Kratek odgovor: tok omejujeta baterija in alternator</h2>
  <p>DC-DC polnilnik nadzoruje prenos energije iz zagonskega sistema v bivalno baterijo. Vrednosti 30 A, 40 A ali 50 A ne izberi samo po kapaciteti v Ah. Preveri <strong>dovoljeni polnilni tok baterije in BMS, dejansko rezervo alternatorja ter energijo, ki jo želiš pridobiti v času vožnje</strong>.</p>
  <p>Pri približno 14 V pomeni 30 A okoli 400–450 W, 50 A pa okoli 700 W. V dveh urah je to lahko približno 0,8 oziroma 1,4 kWh pred izgubami in omejitvami. Temperatura, vhodna napetost, stanje baterije in zmanjšanje moči lahko rezultat znižajo.</p>

  <h2>20, 30 ali 50 A? Izberi glede na čas vožnje in vhodno omejitev</h2>
  <p>Za nadomestitev 900 Wh na izhodu proti bateriji pri zgolj ilustrativni polnilni napetosti 14 V in stalnem izhodnem toku so teoretični najkrajši časi:</p>
  <ul><li><strong>20 A:</strong> 280 W, približno 3 h 13 min.</li><li><strong>30 A:</strong> 420 W, približno 2 h 9 min.</li><li><strong>50 A:</strong> 700 W, približno 1 h 17 min.</li></ul>
  <p>Ocene ne vključujejo hkratne porabe, izgub v bateriji, zmanjševanja moči ali zaključne faze polnjenja. Če alternator lahko zagotovi le 30 A pri 12,5 V in za načrtovanje predpostavimo 90 % izkoristek pretvornika, je na izhodu približno 338 W oziroma 24 A pri 14 V. Model s 50 A v teh razmerah ne more povrniti 900 Wh v 1 h 17 min; potreboval bi vsaj 2 h 40 min.</p>
  <h2>Kdaj je smiselno preveriti Victron Orion XS 12/12-50A?</h2>
  <p>Model ORI121217040 omogoča nastavitev omejitev vhodnega in izhodnega toka 1–50 A, nazivno moč 700 W pri 14 V do 40 °C ob ustreznem hlajenju in prilagajanje toka prek VictronConnect. Preveri <a href="https://www.victronenergy.com/media/pg/Orion_XS_12-12-50A_DC-DC_battery_charger/en/technical-data.html" rel="external noopener">tehnične podatke modela 12/12-50A</a> in <a href="https://www.victronenergy.com/media/pg/Orion_XS_12-12-50A_DC-DC_battery_charger/en/operation%2C-configuration-and-monitoring.html" rel="external noopener">navodila za nastavitev</a>. Namenjen je nazivnemu sistemu 12→12 V, ne neposrednemu polnjenju 24 V baterije; ne zamenjaj ga z Orion XS 1400.</p>
  <p>Preveri ga, kadar potrebuješ prilagoditev vhodne omejitve rezervi alternatorja in izhodne omejitve bateriji. Če 20–30 A že pokrije dnevno porabo, primerjaj tudi manj zmogljive modele. Pred nakupom preveri model in razpoložljivost v rezultatih, DDV, dostavo in morebitne stroške uvoza. <a href="/si/#calculator-preview">Izračunaj potrebno velikost in primerjaj združljive polnilnike</a>.</p>

<section class="example" data-expansion-component-guide="si" data-component-kind="dc_charger" data-live-offers="0"><h2>Primer nakupa: nastavljiv polnilnik 12→12 V</h2><p>Polnilnik s 50 A ne pomeni, da mora sistem delovati s 50 A. Če je treba nadomestiti 60 Ah, znaša teoretični najmanjši čas pri omejitvi izhoda 25 A 2 h 24 min, pri 40 A pa 1 h 30 min, brez sočasnih porabnikov ali zmanjšanja toka. Ločeno preveri vhodno omejitev in rezervo alternatorja; nastavitev ne spreminjaj samo na podlagi primera. Model ni namenjen nazivnemu sistemu 24 V.</p><p><strong>Partnerska povezava: ob nakupu lahko prejmemo provizijo. Cena je v GBP brez DDV; pri trgovcu preveri končni znesek, uvozne stroške in dostavo v Slovenijo.</strong></p><p data-component-guide-fallback>Trenutno ni dovolj sveže in preverjene ponudbe.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20270101-dcdc"></script></section>
  <h2>Pametni alternator in vozila Euro 6</h2>
  <p>Alternator, ki ga krmili ECU, ne vzdržuje vedno stalne napetosti. Uradni priročnik <a href="https://www.victronenergy.com/upload/documents/Orion_XS_12-12-70A_DC-DC_Battery_Charger/124067-Orion_XS_DC-DC_battery_charger-pdf-en.pdf" rel="external noopener">Victron Orion XS</a> navaja približno 12,5–15 V pri pametnih alternatorjih in opozarja, da je pri nekaterih strategijah Euro 6 treba prilagoditi zaznavanje delovanja motorja.</p>
  <p>Preveri, ali sistem uporablja zaznavanje napetosti, signal kontakta ali zunanji ukaz. Napačno prisiljeno polnjenje lahko prazni zagonsko baterijo tudi pri ugasnjenem motorju.</p>

  <h2>LiFePO₄ in zaščita alternatorja</h2>
  <p>Litijeva baterija lahko zaradi nizke notranje upornosti sprejme velik tok. Dokumentacija <a href="https://www.victronenergy.com/upload/documents/Orion-Tr_Smart_DC-DC_Charger_-_Isolated/34439-Orion-Tr_Smart_DC-DC_Charger-pdf-en.pdf" rel="external noopener">Orion-Tr Smart</a> opisuje nadzorovano polnjenje kot zaščito alternatorja in način uporabe pravilnega polnilnega profila. Še vedno veljajo omejitve BMS, temperature, kablov in neprekinjenega toka naprave.</p>

  <h2>Primer: med vožnjo želiš nadomestiti 900 Wh</h2>
  <p>Za 900 Wh v treh urah potrebuješ približno 300 W povprečne uporabne moči. DC-DC z 30 A pri 12 V je lahko primeren, če ga alternator in baterija varno podpirata. Pri samo eni uri vožnje močnejši model ni samodejno prava rešitev; najprej preveri alternator, baterijo, hlajenje in napeljavo.</p>
  <p>Pri pretvorbi 12→24 V je vhodni tok na strani alternatorja višji od izhodnega toka proti 24 V bateriji. Obe strani dimenzioniraj ločeno.</p>

  <h2>Kontrolni seznam pred nakupom</h2>
  <ul>
    <li>pravilna vhodna in izhodna napetost;</li>
    <li>neprekinjeni tok pri dejanski temperaturi namestitve;</li>
    <li>največji polnilni tok baterije in BMS;</li>
    <li>rezerva alternatorja po obstoječih porabnikih vozila;</li>
    <li>združljivost s pametnim alternatorjem in način vklopa;</li>
    <li>ustrezen profil za LiFePO₄, AGM ali svinčeno baterijo;</li>
    <li>izolirana ali neizolirana izvedba glede na arhitekturo;</li>
    <li>varovalke in kabli na obeh straneh glede na tok, dolžino in padec napetosti;</li>
    <li>prezračevanje, temperaturno zmanjšanje moči in zaščita mesta namestitve.</li>
  </ul>
  <p>Ne prepisuj preseka kabla ali varovalke iz drugega avtodoma. Upoštevaj priročnik naprave in preveri dejansko traso.</p>

  <h2>Temperatura in mesto vgradnje vplivata na dejanski tok</h2>
  <p>Nazivni tok polnilnika ne pomeni, da bo naprava v vseh pogojih trajno oddajala enako moč. V vročem, zaprtem prostoru ali poleg drugih virov toplote lahko elektronika zmanjša izhod. Upoštevaj zahtevane odmike, prezračevanje in temperaturno zmanjšanje moči iz priročnika konkretnega modela.</p>
  <p>Po prvi daljši vožnji pri večjem polnilnem toku preveri temperaturo kablov, priključkov in ohišja. Slab stik ali neustrezen presek lahko povzroči dodatno segrevanje in padec napetosti.</p>

  <h2>Tok izberi iz energijskega cilja in realnega časa vožnje</h2>
  <p>Če porabiš 900 Wh na dan in običajno voziš dve uri, najprej oceni, koliko energije mora DC-DC v teh dveh urah povrniti. Nato preveri, ali alternator to moč lahko varno zagotavlja in ali jo baterija lahko sprejme. Če voziš le kratek čas, večji polnilnik ni avtomatično rešitev.</p>
  <p>DC-DC je del celotnega bilansa skupaj s <a href="/si/vodici/kapaciteta-baterije-avtodom/">kapaciteto baterije</a> in <a href="/si/vodici/koliko-soncnih-panelov-avtodom/">solarjem</a>. Baterija pokriva čas brez polnjenja, viri pa morajo energijo povrniti v realnem potovalnem ritmu.</p>

  <h2>Preveri obe strani pretvornika</h2>
  <p>Pri 12→24 V ali drugih pretvorbah vhodni in izhodni tok nista enaka. Ločeno preveri varovalko, presek in padec napetosti na strani alternatorja ter na strani bivalne baterije. Uporabi <a href="/si/vodici/kabli-varovalke-12v-avtodom/">vodnik za kable in varovalke</a> in vedno upoštevaj priročnik konkretnega DC-DC-ja.</p>
  <p>Celoten scenarij lahko preveriš v <a href="/si/#calculator-preview">MyPowerSetup</a>; končni tok pa mora ostati znotraj omejitev alternatorja, baterije, BMS-a in samega polnilnika.</p>

</section>`,
    faq: Object.freeze([
      ["Kakšen DC-DC tok je primeren za 100 Ah LiFePO4 baterijo?", "Odvisen je od omejitve baterije in BMS, alternatorja, časa vožnje, temperature in kablov. Sama kapaciteta 100 Ah ni dovolj za izbiro."],
      ["Ali pri pametnem alternatorju potrebujem DC-DC?", "Pogosto je to nadzorovana rešitev, vendar preveri strategijo vozila ter način zaznavanja motorja ali vklopa, ki ga določa proizvajalec."],
      ["Lahko LiFePO4 baterijo priključim neposredno na alternator?", "Ne predpostavljaj, da je varno. Nenadzorovan tok lahko preobremeni alternator, baterija pa potrebuje združljiv polnilni profil."],
    ]),
  }),

  "/si/vodici/230v-polnilnik-baterije-avtodom/": Object.freeze({
    title: "Kako izbrati 230 V polnilnik baterije za avtodom",
    description: "Izberi omrežni polnilnik glede na kemijo, kapaciteto, čas priklopa in omejitev BMS, s primeri za LiFePO4 in AGM.",
    body: `
<section data-si-search-growth="230v-polnilnik-baterije-avtodom">
  <h2>Kratek odgovor: tok izberi glede na čas polnjenja in omejitve baterije</h2>
  <p>230 V polnilnik spremeni priklop v kampu v nadzorovano DC polnjenje. Pravi tok je odvisen od kemije baterije, dovoljenega polnilnega toka, omejitve BMS, časa na omrežju in porabnikov, ki med polnjenjem ostanejo vključeni.</p>
  <p>Za prvi približek velja <strong>idealni čas v urah ≈ Ah za dopolnitev ÷ tok polnilnika</strong>. Dejanski čas je daljši zaradi izgub, absorpcijske faze in sočasne porabe.</p>

  <h2>Primer: 200 Ah LiFePO₄ baterija</h2>
  <p>Za dopolnitev 120 Ah potrebuje 20 A polnilnik najmanj 6 idealnih ur, 30 A pa najmanj 4 ure. Če hladilnik, luči in elektronika porabijo 5 A, ostane od 20 A polnilnika približno 15 A za baterijo.</p>
  <p>Ne izberi samodejno 50 A. Baterija in BMS morata tok dovoljevati, DC kabli ga morajo prenesti, polnilnik pa potrebuje prezračevanje, da ne zmanjša moči zaradi temperature.</p>


  <h2 id="izbira-10-20-40a">10, 20 ali 40 A: kateri LiFePO₄ polnilnik izbrati?</h2>
  <p>Pri bivalni bateriji 12,8 V in 100 Ah predpostavimo, da želiš nadomestiti 60 Ah ter da DC porabniki med polnjenjem povprečno potrebujejo 5 A. Spodnji časi so teoretične spodnje meje pri stalnem toku, ne izmerjeni ali zagotovljeni časi polnjenja.</p>
  <ul>
    <li><a href="https://www.ipowerqueen.de/products/power-queen-14-6v-10a-lifepo4-ladegerat-anderson">Power Queen 14,6 V / 10 A</a>: izhod 10 A, za baterijo ostane 5 A; 60 Ah v idealnih 12 urah. Lahko zadostuje pri daljšem postanku, če baterija dopušča ta profil.</li>
    <li><a href="https://www.ipowerqueen.de/products/power-queen-14-6v-20a-lifepo4-ladegerat-anderson">Power Queen 14,6 V / 20 A</a>: izhod 20 A, neto 15 A; idealne 4 ure. Pri šestih urah priklopa večji model morda ni potreben.</li>
    <li><a href="https://www.ipowerqueen.de/products/power-queen-14-6v-40a-lifepo4-ladegerat">Power Queen 14,6 V / 40 A</a>: izhod 40 A, neto 35 A; približno 1 h 43 min idealno. Izberi ga le, če baterija, BMS, kabli in napeljava dopuščajo 40 A in istočasno delovanje drugih polnilnih virov.</li>
    <li><a href="https://www.ipowerqueen.de/en/products/power-queen-29-2v-20-amp-lithium-lifepo4-battery-charger">Power Queen 29,2 V / 20 A</a>: za baterijo LiFePO₄ 25,6 V (24 V sistem), ne 12 V. Pri 20 A nadomesti 60 Ah v idealnih 3 urah brez sočasnih porabnikov.</li>
  </ul>
  <p>Modeli s 14,6 V in 29,2 V imajo različne polnilne napetosti. 14,6 V × 40 A ter 29,2 V × 20 A pomenita približno 584 W DC pri nazivnih vrednostih, ne izmerjene vhodne AC moči. Preveri vhodno moč, temperaturne omejitve in priročnik. Namenskega LiFePO₄ polnilnika za AGM ne uporabljaj brez izrecne potrditve proizvajalca.</p>
  <p>V <a href="/si/#calculator-preview">kalkulatorju z združljivimi ponudbami</a> primerjaj izdelek, garancijo in dostavo v Slovenijo. Štirje modeli so dokumentirani primeri iz kataloga Power Queen; končno ceno, DDV, zalogo in dostavo preveri pri aktualni ponudbi. Delujočega polnilnika ne zamenjaj samo zato, ker lahko polniš hitreje.</p>

<section class="example" data-expansion-component-guide="si" data-component-kind="shore_charger" data-live-offers="0"><h2>Preverjen primer za 24 V sistem</h2><p>Power Queen 29,2 V / 20 A je primer za LiFePO₄ baterijo 25,6 V, ne za 12 V ali AGM. Preveri polnilno omejitev BMS in priročnik baterije. Pri 60 Ah dopolnitve z 20 A je teoretični minimum tri ure brez sočasnih porabnikov. Proizvajalec navaja 100–240 V AC, 50–60 Hz. Trije zgornji 12 V primeri vodijo do nemške dokumentacije, ker angleški prevod trgovine vsebuje neskladja; teh ponudb do popravka ne izpostavljamo.</p><p>Partnerske povezave: ob nakupu lahko prejmemo provizijo. Končno ceno, DDV, zalogo in dostavo v Slovenijo preveri pri prodajalcu.</p><p data-component-guide-fallback>Trenutno ni sveže preverjene ponudbe.</p><script type="module" src="/src/expansion-battery-guide-offers.js?v=20261231-components"></script></section>

  <h2>LiFePO₄ in AGM potrebujeta različna profila</h2>
  <p>Izberi profil, ki ga proizvajalec potrjuje za vgrajeno kemijo. Absorpcijske napetosti, vzdrževanja in polnjenja pri nizki temperaturi ne prepisuj z druge baterije. Pri LiFePO₄ mora BMS ali združljiv senzor preprečiti polnjenje pod dovoljeno temperaturo.</p>
  <p><a href="https://www.victronenergy.com/upload/documents/Blue_Smart_IP65_Charger_230V_manual/181363-Blue_Smart_Charger-pdf-pt.pdf">Uradni priročnik Victron Blue Smart IP65 230 V</a> opisuje faze polnjenja in nastavitve. Vedno uporabi priročnik natančne različice naprave.</p>

  <h2>En ali dva izhoda</h2>
  <p>En izhod zadostuje, če polnilnik polni samo bivalno baterijo. Drugi izhod je lahko uporaben za vzdrževanje zagonske baterije, vendar ne nadomesti pravilne ločitve in zaščite. Preveri, ali sta izhoda neodvisna in koliko toka dejansko zmore vsak.</p>

  <h2>Moč polnilnika in omejitev priklopa</h2>
  <p>12 V in 30 A polnilnik v glavni fazi odda približno 430 W, zaradi izgub pa na AC vhodu zahteva več. Preden predpostaviš, da priklop zmore vse hkrati, prištej hladilnik, ogrevanje, grelnik vode in druge 230 V porabnike.</p>

  <h2>230 V zahteva lastno zaščito</h2>
  <p>Vhod iz kampa potrebuje pravilno dimenzionirana RCD in odklopnik, zaščitni vodnik ter ustrezne kable. <a href="https://www.victronenergy.com/upload/documents/VE-Direct-drawing-with-IP43-Smart-Charger-12_50-1-Inverter-375W-2x125Ah-SC-AGM-MPPT-100_30-Argofet-Isolator-BMV-712.pdf">Uradna Victronova shema s polnilnikom IP43</a> prikazuje MCB/RCD na AC vhodu in zahteva prilagoditev kablov ter varovalk dejanski namestitvi.</p>
  <p><strong>230 V je lahko smrtno nevarnih.</strong> Če ne znaš preveriti ozemljitve, RCD, polaritete, ločitve AC/DC in lokalnih pravil, naj ta del izvede usposobljen električar.</p>

  <h2>Kontrolni seznam pred nakupom</h2>
  <ul>
    <li>12 V ali 24 V enako bivalni bateriji;</li>
    <li>profil za LiFePO₄, AGM ali svinčeno baterijo;</li>
    <li>tok, ki ga dovoljujeta baterija in BMS;</li>
    <li>dejanski čas na omrežju in sočasna poraba;</li>
    <li>blokada polnjenja pri nizki temperaturi, kadar je potrebna;</li>
    <li>prezračevanje, hrup, mere in zaščita ohišja;</li>
    <li>DC kabel in varovalka ob bateriji po priročniku;</li>
    <li>RCD, odklopnik in ozemljitev na AC strani.</li>
  </ul>

  <h2>Poveži polnilnik s celotnim sistemom</h2>
  <p>Uporabi <a href="/si/#calculator-preview">kalkulator za avtodom</a> za oceno baterije in dnevne porabe, nato preveri <a href="/si/vodici/kabli-varovalke-12v-avtodom/">vodnik za kable in varovalke</a>. Skupni tok omrežja, sonca in alternatorja ne sme preseči omejitve baterije.</p>

  <h2>Sočasna poraba lahko močno podaljša čas polnjenja</h2>
  <p>Če 20 A polnilnik med priklopom hkrati napaja hladilnik, luči in elektroniko, celih 20 A ne teče v baterijo. Del toka sproti porabijo naprave. Zato čas polnjenja ocenjuj iz neto toka, ki po sočasni porabi dejansko ostane za baterijo.</p>
  <p>To je posebej pomembno pri kratkem postanku na omrežju. Če imaš na voljo le nekaj ur, preveri, ali izbrani polnilnik v tem času res dopolni energijo, ki jo potrebuješ za naslednji del poti.</p>

  <h2>Skupni polnilni tok lahko prihaja iz več virov hkrati</h2>
  <p>V določenih konfiguracijah lahko istočasno delujejo 230 V polnilnik, MPPT in drugi viri. Seštej možne tokove in primerjaj rezultat z največjim polnilnim tokom baterije in BMS-a. Če je vsota previsoka, sistem potrebuje omejitev ali usklajeno konfiguracijo.</p>
  <p>Ne obravnavaj omrežnega polnilnika kot samostojne naprave. Poveži ga z <a href="/si/vodici/kapaciteta-baterije-avtodom/">baterijo</a>, <a href="/si/vodici/mppt-regulator-avtodom/">MPPT-jem</a> in <a href="/si/vodici/dc-dc-polnilnik-avtodom/">DC-DC polnilnikom</a>, da noben del sistema ne preseže dovoljenih tokov.</p>

  <h2>Pred nakupom preveri tudi praktično uporabo v kampu</h2>
  <p>Razmisli, kako pogosto si priključen na 230 V in koliko časa običajno ostaneš na mestu. Za občasno noč na priklopu je lahko pomembnejši dovolj velik polnilni tok; pri večdnevnem bivanju je lahko manjši polnilnik povsem zadosten. Večji tok ni sam po sebi boljši, če ga baterija ne potrebuje ali ga priklop in hlajenje ne podpirata.</p>
  <p>Za energijski cilj uporabi <a href="/si/#calculator-preview">MyPowerSetup kalkulator</a>, nato pa izberi polnilnik po času priklopa, omejitvah baterije in celotnem sistemu.</p>

</section>`,
    faq: Object.freeze([
      ["Kakšen 230 V polnilnik potrebujem za 200 Ah LiFePO4?", "Odvisno od omejitve baterije in BMS ter časa priklopa. Za 120 Ah dopolnitve pomeni 20 A najmanj 6 idealnih ur, 30 A pa najmanj 4 ure, še pred izgubami in porabo."],
      ["Lahko AGM polnilnik uporabim za LiFePO4?", "Samo če proizvajalec potrjuje ustrezen LiFePO4 profil. Enaka nazivna napetost 12 V še ne pomeni združljivosti."],
      ["Ali za priklop v kampu potrebujem električarja?", "Da, če ne znaš preveriti RCD, odklopnika, ozemljitve, kablov in lokalnih pravil. Delo z 230 V ni primerno za poskušanje."],
    ]),
  }),


  "/si/vodici/kabli-varovalke-12v-avtodom/": Object.freeze({
    title: "12 V kabli in varovalke v avtodomu: pravilno dimenzioniranje",
    description: "Izračunaj tok, padec napetosti, presek kabla in zaščito vsakega 12/24 V tokokroga s primerom 1.000 W inverterja.",
    body: `
<section data-si-search-growth="kabli-varovalke-12v-avtodom">
  <h2>Kratek odgovor: vsak tokokrog dimenzioniraj po toku in celotni poti</h2>
  <p>Za »200 Ah baterijo« ne obstaja univerzalni presek kabla. Kabel izbereš glede na <strong>največji tok, skupno dolžino tja in nazaj, dovoljen padec napetosti, temperaturo, združevanje kablov in način vgradnje</strong>. Varovalka ščiti kabel pred nadtokom; pretankega kabla ne naredi varnega.</p>
  <p>Začni s tokom: pri DC velja <strong>I ≈ P ÷ (V × izkoristek)</strong>. Za prvo oceno bakrenega kabla uporabi ΔV ≈ 2 × enosmerna dolžina × tok × 0,0175 ÷ presek v mm². To je projektna kontrola, ne nadomestilo za tabele proizvajalca.</p>

  <h2>Primer: 1.000 W inverter pri 12 V</h2>
  <p>Pri 90% izkoristku zahteva 1.000 W približno <strong>92,6 A</strong> iz baterije. Pri 3 m v eno smer oziroma 6 m električne poti ima 35 mm² baker teoretični padec približno 0,28 V ali 2,3% pri 12 V. Pri 25 mm² je približno 0,39 V ali 3,2%, še brez izgub na čevljih, varovalkah in stikalih.</p>
  <p>Pri 24 V ista moč zahteva približno 46,3 A. Relativni padec in izgube so manjši, vendar moraš presek še vedno preveriti glede na pot, temperaturo, dovoljeni tok in priključke.</p>

  <h2>Dolžina pomeni pot tja in nazaj</h2>
  <p>Če je inverter 3 m od baterije, električna pot ni dolga le 3 m. Tok teče po pozitivnem in se vrne po negativnem vodniku. Če uporabiš šasijo, so upornost spojev in masnih točk še vedno del tokokroga. Izmeri dejansko celotno pot.</p>

  <h2>Varovalka ščiti kabel</h2>
  <p>Zaščito namesti čim bližje viru, kolikor dovoljujejo projekt in pravila. Vrednost mora dopuščati normalni tok in upravičene konice, vendar ne sme preseči zmogljivosti kabla, priključkov ali naprave. Vsaka veja potrebuje svojo zaščito.</p>
  <p><a href="https://www.victronenergy.com/upload/documents/BatteryProtect_12V_24V/114439-Smart_BatteryProtect-pdf-en.pdf">Uradni priročnik Victron BatteryProtect</a> zahteva pravilno dimenzionirano varovalko med baterijo in napravo ter opozarja na dolge ali pretanke kable.</p>

  <h2>Padec napetosti različno vpliva na porabnike</h2>
  <ul>
    <li><strong>Inverter:</strong> velik tok in konice; kratka in robustna povezava.</li>
    <li><strong>MPPT in polnilniki:</strong> padec spremeni napetost, ki jo naprava vidi na bateriji.</li>
    <li><strong>Hladilnik in črpalka:</strong> zagon lahko povzroči izklop zaradi nizke napetosti.</li>
    <li><strong>Luči in USB:</strong> manjši tok, vendar vsaka veja ostane zaščitena.</li>
  </ul>
  <p><a href="https://www.victronenergy.com/upload/documents/Manual_SmartSolar_MPPT_100-30__100-50/29694-MPPT_solar_charger_manual-pdf-en.pdf">Uradni priročnik SmartSolar MPPT</a> med vzroki težav navaja padec napetosti in slabe povezave. Pozitivni in negativni vodnik dimenzioniraj za isti tok.</p>

  <h2>Kabelski čevlji, zbiralke in odklop</h2>
  <p>Pravilen presek je lahko nevaren ob slabi stisnitvi, napačnem čevlju, ohlapnem vijaku ali prešibki zbiralki. Uporabi ustrezno orodje, zaščito pred drgnjenjem, razbremenitev in navor proizvajalca. Načrtuj glavno stikalo ter varen dostop za servis.</p>

  <h2>Ne kopiraj sheme brez merjenja svojega avtodoma</h2>
  <p><a href="https://www.victronenergy.com/upload/documents/Van-Motorhome-Manual-%26-Drawing-3-monitoring-setups-MultiPlus-3kVA-12V-230V-50Hz-Li-SuperPack-NG.pdf">Uradni Victronov priročnik in shema za van/motorhome</a> pojasnjujeta, zakaj ni enega veljavnega preseka: proizvajalec ne pozna fizičnih razdalj posamezne vgradnje. Enako velja za varovalke.</p>
  <p>DC kablov ne mešaj z 230 V napeljavo. AC priklop, ozemljitev in RCD zahtevajo ločeno načrtovanje ter pregled usposobljene osebe.</p>

  <h2>Kontrolni seznam pred nakupom</h2>
  <ul>
    <li>stalna moč, konica in izkoristek vsakega porabnika;</li>
    <li>sistemska napetost in največji izračunani tok;</li>
    <li>dejanska dolžina pozitivnega in negativnega vodnika;</li>
    <li>ciljni padec in največji presek za priključke;</li>
    <li>zmogljivost kabla pri dejanski temperaturi in združevanju;</li>
    <li>glavna varovalka in zaščita vsake veje;</li>
    <li>zmogljivost zbiralk, stikal in nosilcev varovalk;</li>
    <li>navor, stiskanje, prezračevanje in mehanska zaščita.</li>
  </ul>

  <h2>Začni s sistemom, ne z »običajnim« presekom</h2>
  <p>Uporabi <a href="/si/#calculator-preview">kalkulator za avtodom</a> za baterijo, solar in inverter. Nato uporabi tok ter pot vsakega tokokroga in preveri vodnike za <a href="/si/vodici/inverter-avtodom-moc/">inverter</a>, <a href="/si/vodici/mppt-regulator-avtodom/">MPPT</a> in <a href="/si/vodici/dc-dc-polnilnik-avtodom/">DC-DC</a>.</p>
</section>`,
    faq: Object.freeze([
      ["Kakšen kabel potrebujem za 1.000 W inverter pri 12 V?", "Odvisno od dolžine, izkoristka, dovoljenega padca, temperature in priključkov. V primeru 3 m v eno smer in 92,6 A daje 35 mm² približno 2,3% teoretičnega padca; preveri priročnik inverterja."],
      ["Ali varovalko izberem po moči naprave?", "Tok bremena je le ena vhodna vrednost. Varovalka mora zaščititi kabel ter upoštevati priključke, dovoljene konice in omejitve proizvajalca. Vsaka veja potrebuje svojo zaščito."],
      ["Lahko šasijo uporabim kot negativni vodnik?", "Samo če arhitektura vozila in pravila to dovoljujejo. Upoštevati moraš upornost, spoje, korozijo in zmogljivost masnih točk."],
    ]),
  }),


  "/si/vodici/poraba-kompresorski-hladilnik-avtodom/": Object.freeze({
    title: "Koliko porabi kompresorski hladilnik v avtodomu?",
    description: "Poraba kompresorskega hladilnika v Wh/dan: moč, delovni cikel, temperatura, prezračevanje, meritve ter vpliv na baterijo in solar.",
    body: `
<section data-si-search-growth="poraba-kompresorski-hladilnik-avtodom">
  <h2>Kratek odgovor: nazivna moč ni 24-urna poraba</h2>
  <p>Kompresorski hladilnik z oznako 45 W ne porabi samodejno 45 × 24 = 1.080 Wh na dan. Kompresor se vklaplja in izklaplja. Za dimenzioniranje je pomembna <strong>dnevna energija v Wh</strong>, torej moč med delovanjem pomnožena s skupnim časom delovanja kompresorja.</p>
  <p>Za prvi približek uporabi <strong>Wh/dan ≈ moč kompresorja × dejanske ure delovanja</strong>. Pri 45 W pomeni osem ur približno 360 Wh/dan, deset ur 450 Wh/dan, dvanajst ur pa 540 Wh/dan. To so računski primeri, ne zagotovljene vrednosti za vsak hladilnik.</p>

  <h2>Zakaj se delovni cikel spreminja</h2>
  <p>Zunanja temperatura, prezračevanje kondenzatorja, nastavitev termostata, odpiranje vrat in vstavljanje toplih živil vplivajo na čas delovanja. Isti hladilnik lahko v vročem avtodomu čez dan deluje bistveno dlje kot ponoči pri nižji temperaturi.</p>
  <p>Pomembna je tudi vgradnja. Če topel zrak okoli kondenzatorja ne more odtekati, hladilnik težje oddaja toploto in kompresor deluje dlje. Preden povečaš baterijo, preveri zahteve proizvajalca glede prezračevanja in prostega prostora.</p>

  <h2>Primer vpliva na energijski proračun</h2>
  <p>Če hladilnik porabi 450 Wh/dan, drugi porabniki pa skupaj 350 Wh/dan, dnevna poraba doseže <strong>800 Wh</strong>. V tem primeru hladilnik predstavlja več kot polovico porabljene energije.</p>
  <p>Zato je smiselno njegovo porabo dobro oceniti pred izbiro <a href="/si/vodici/kapaciteta-baterije-avtodom/">kapacitete baterije</a> in <a href="/si/vodici/koliko-soncnih-panelov-avtodom/">sončnih panelov</a>. Napaka nekaj sto Wh vsak dan lahko občutno spremeni avtonomijo in potrebno moč polnjenja.</p>

  <h2>Kako do boljšega podatka kot z ugibanjem</h2>
  <p>Če hladilnik že uporabljaš, izmeri energijo v več reprezentativnih dneh z monitorjem baterije ali primernim DC merilnikom. Vključi vroč dan, normalno odpiranje vrat in običajno nastavitev temperature. Skupno porabljeno energijo deli s številom dni in dobiš Wh/dan.</p>
  <p>Če hladilnika še nimaš, v dokumentaciji poišči podatek o dnevni porabi, kadar ga proizvajalec objavi. Če je navedena samo trenutna moč, uporabi konservativen scenarij ur delovanja in izračun popravi po prvih potovanjih.</p>

  <h2>Padec napetosti lahko povzroči izklop</h2>
  <p>Kompresor lahko ob zagonu zahteva več toka kot med stabilnim delovanjem. Predolg ali pretanek kabel lahko povzroči padec napetosti in izklop, čeprav baterija še ni prazna. Preveri pot kabla in zaščito v vodniku za <a href="/si/vodici/kabli-varovalke-12v-avtodom/">kable in varovalke 12/24 V</a>.</p>

  <h2>Porabo primerjaj z načinom polnjenja</h2>
  <p>Hladilnik je posebna obremenitev, ker deluje tudi takrat, ko drugih naprav ne uporabljaš. Če porabi približno 450 Wh/dan, mora sistem to energijo vsak dan nekje povrniti ali jo več dni črpati iz baterijske rezerve. Na sončen poletni dan lahko pomemben del pokrije solar, med vožnjo DC-DC, na kampu pa 230 V polnilnik.</p>
  <p>Pri načrtovanju zato ne preverjaj samo, ali baterija zdrži eno noč. Primerjaj dnevno porabo hladilnika z realno energijo, ki jo lahko povrneš med svojim načinom potovanja. Če več dni stojiš v senci, velik solar na strehi ne zagotavlja enakega rezultata kot na odprtem soncu. Če vsak dan voziš več ur, lahko postane pomembnejši pravilno dimenzioniran <a href="/si/vodici/dc-dc-polnilnik-avtodom/">DC-DC polnilnik</a>.</p>

  <h2>Kontrolni seznam za izračun</h2>
  <ul>
    <li>nazivna moč in napetost hladilnika;</li>
    <li>izmerjeni Wh/dan ali realne ure delovanja;</li>
    <li>najvišja pričakovana temperatura okolice;</li>
    <li>prezračevanje skladno z navodili;</li>
    <li>dolžina kabla in dovoljen padec napetosti;</li>
    <li>rezerva za vroče dni in drugačen način uporabe.</li>
  </ul>
  <p>Nato vnesi scenarij v <a href="/si/#calculator-preview">MyPowerSetup kalkulator</a> in dimenzioniraj baterijo, solar ter polnjenje na podlagi celotne dnevne porabe.</p>
</section>`,
    faq: Object.freeze([
      ["Ali 45 W hladilnik porabi 1.080 Wh na dan?", "Ne nujno. To bi veljalo samo pri neprekinjeni porabi 45 W vseh 24 ur. Kompresor se običajno vklaplja in izklaplja, zato je pomemben skupni čas delovanja ali izmerjena energija v Wh/dan."],
      ["Koliko se poraba poveča v vročini?", "Ni univerzalnega odstotka. Temperatura, prezračevanje, nastavitev, odpiranje vrat in konkreten model vplivajo na delovni cikel."],
      ["Je smiselno hladilnik izmeriti pred nakupom baterije?", "Da. Večdnevna realna meritev je za dimenzioniranje baterije in solarja precej boljša osnova kot samo nazivna moč."],
    ]),
  }),

  "/si/vodici/elektricni-sistem-avtodom/": Object.freeze({
    title: "Celoten električni sistem avtodoma: kako ga dimenzionirati",
    description: "Dimenzioniraj baterijo, solar, MPPT, DC-DC, 230 V polnilnik, inverter, kable in zaščite kot enoten električni sistem avtodoma.",
    body: `
<section data-si-search-growth="elektricni-sistem-avtodom">
  <h2>Dober sistem se začne pri dnevni porabi, ne pri izdelkih</h2>
  <p>Pred izbiro baterije ali panelov določi porabo v Wh/dan, želeno avtonomijo, največjo sočasno AC obremenitev ter način potovanja. Iz istih podatkov morajo izhajati baterija, solar, MPPT, DC-DC, 230 V polnilnik in inverter.</p>
  <p>Če komponente izbiraš ločeno, hitro nastanejo ozka grla: veliko panelov s premajhnim MPPT, močan inverter s prešibkim BMS ali več polnilnikov, katerih skupni tok preseže dovoljeni polnilni tok baterije.</p>

  <h2>Osnovna arhitektura sistema</h2>
  <p>V tipični zasnovi baterijo bivalnega dela polnijo ločene veje: <strong>paneli → MPPT → baterija</strong>, <strong>alternator/zagonska baterija → DC-DC → baterija</strong> in <strong>230 V → polnilnik → baterija</strong>. Iz baterije nato napajaš DC razdelitev in po potrebi ločeno vejo za inverter.</p>
  <p>Vsaka veja potrebuje ustrezne kable, zaščito in možnost odklopa. To je funkcionalna arhitektura, ne univerzalna montažna shema.</p>

  <h2>Primer: 800 Wh na dan in dva dni avtonomije</h2>
  <p>Pri porabi 800 Wh/dan, dveh dneh avtonomije in LiFePO₄ bateriji MyPowerSetup najprej oceni potrebno nazivno energijo z rezervo in uporabnim deležem. Nato iz sezone izračuna solarno moč. Če se vsak dan voziš, lahko DC-DC povrne del energije; na kampu lahko večino polnjenja prevzame 230 V polnilnik.</p>
  <p>Viri polnjenja porabe ne zmanjšajo. Določajo, <strong>kako hitro energijo povrneš</strong>. Baterija zagotavlja rezervo, solar, alternator in omrežje pa določajo, kako pogosto jo lahko dopolniš.</p>

  <h2>12 V ali 24 V izberi pred velikimi komponentami</h2>
  <p>Sistemska napetost vpliva na tok, inverter, MPPT, polnilnike in DC porabnike. Pri isti moči 24 V pomeni približno polovico toka v primerjavi z 12 V. To lahko poenostavi močnejše sisteme, vendar lahko za obstoječe 12 V naprave potrebuješ pretvornike.</p>
  <p>Pred nakupom večjih komponent preveri vodnik <a href="/si/vodici/12v-ali-24v-sistem-avtodom/">12 V ali 24 V</a>. Poznejša sprememba napetosti lahko zahteva menjavo več naprav.</p>

  <h2>Štiri ozka grla, ki jih preveri skupaj</h2>
  <ul>
    <li><strong>Baterija in BMS:</strong> dovoljeni tok praznjenja mora pokriti inverter, dovoljeni polnilni tok pa kombinacijo virov.</li>
    <li><strong>MPPT:</strong> preveri moč, Voc, Isc in napetost baterije.</li>
    <li><strong>Alternator in DC-DC:</strong> tok mora biti sprejemljiv za alternator, baterijo ter vhodno in izhodno ožičenje.</li>
    <li><strong>Kabli in zaščita:</strong> vsak tokokrog dimenzioniraj po dejanskem toku in dolžini, ne po Ah baterije.</li>
  </ul>

  <h2>Inverter je samo en del sistema</h2>
  <p>Če zunaj kampa ne potrebuješ 230 V, je lahko inverter majhen ali nepotreben. Pri večjih AC porabnikih preveri hkrati <a href="/si/vodici/inverter-avtodom-moc/">moč inverterja</a>, dovoljeni tok BMS-a in DC kable. Inverter z nazivno močjo 2 kW ne naredi majhne baterije samodejno sposobne oddajati 2 kW.</p>

  <h2>Vrstni red dimenzioniranja</h2>
  <ol>
    <li>izračunaj Wh/dan;</li>
    <li>določi avtonomijo in kemijo baterije;</li>
    <li>izberi 12 V ali 24 V;</li>
    <li>dimenzioniraj solar in MPPT;</li>
    <li>dimenzioniraj DC-DC po dejanskem času vožnje;</li>
    <li>dimenzioniraj 230 V polnilnik po času priklopa;</li>
    <li>izberi inverter glede na AC porabnike;</li>
    <li>zaključi z ožičenjem, varovalkami, zbiralkami, stikali in vgradnjo.</li>
  </ol>

  <h2>Meja kalkulatorja</h2>
  <p>MyPowerSetup daje zahteve in povezano arhitekturo, ne izvedbenega elektroprojekta. 230 V napeljava, ozemljitev, RCD, končne varovalke, poti kablov in montaža morajo upoštevati dejansko opremo in veljavna pravila. Dela, ki jih ne znaš varno preveriti, naj pregleda usposobljena oseba.</p>
  <p>Začni z <a href="/si/#calculator-preview">izračunom sistema</a> in nato pred nakupom preveri posamezne vodnike za vsako komponento.</p>
</section>`,
    faq: Object.freeze([
      ["Lahko isto baterijo polnijo solar, DC-DC in 230 V polnilnik?", "Da, če so vsi viri združljivi z napetostjo in kemijo baterije ter skupni polnilni tok ostane znotraj omejitev baterije/BMS-a in opreme."],
      ["Ali vsak avtodom potrebuje inverter?", "Ne. Inverter potrebuješ le za 230 V porabnike, ko nisi priključen na omrežje. DC porabniki lahko delujejo brez njega."],
      ["Katero komponento izberem najprej?", "Začni z dnevno porabo in avtonomijo. Nato določi baterijo in sistemsko napetost, šele potem pa solar, polnilnike, inverter, kable in zaščite."],
    ]),
  }),

});

function schemaFor(route, item) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: item.title, description: item.description, mainEntityOfPage: `https://mypowersetup.com${route}`, inLanguage: "sl-SI", publisher: { "@type": "Organization", name: "MyPowerSetup", url: "https://mypowersetup.com/" } },
      { "@type": "FAQPage", mainEntity: item.faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
    ],
  };
}

export function sloveniaGrowthContent(route) { return SI_GROWTH_CONTENT[route] || null; }

export function enhanceSloveniaSearchContent(html, market, route) {
  if (market !== "si" || typeof html !== "string") return html;
  const item = sloveniaGrowthContent(route);
  if (!item || html.includes("data-si-search-growth=")) return html;
  if (!html.includes('<aside class="cta">') || !html.includes("</head>")) return html;
  const schema = `<script type="application/ld+json" data-si-search-growth-schema>${JSON.stringify(schemaFor(route, item))}</script>`;
  let output = html.replace("</head>", `${schema}</head>`);
  output = output.replace('<aside class="cta">', `${item.body}<aside class="cta">`);
  return output;
}
