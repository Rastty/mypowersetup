const CONFIG = Object.freeze({
  pt: Object.freeze({
    title: "Compreende e valida o resultado",
    intro: "Antes de comprar, confirma como a bateria, o solar, o carregamento em andamento e o sistema completo se relacionam com o teu perfil.",
    links: Object.freeze([
      Object.freeze({ topic: "battery", label: "Como validar a capacidade da bateria", href: "/pt/guias/capacidade-bateria-autocaravana/" }),
      Object.freeze({ topic: "solar", label: "Como validar os Wp de painéis solares", href: "/pt/guias/quantos-watts-paineis-solares-autocaravana/" }),
      Object.freeze({ topic: "dcDc", label: "Carregar em andamento: escolher e dimensionar o DC–DC", href: "/pt/guias/carregador-dc-dc-autocaravana/" }),
      Object.freeze({ topic: "system", label: "Ver o sistema elétrico completo", href: "/pt/guias/sistema-eletrico-completo-autocaravana/" }),
    ]),
  }),
  ro: Object.freeze({
    title: "Înțelege și verifică rezultatul",
    intro: "Înainte de cumpărare, verifică bateria, panourile solare, încărcarea în mers și sistemul complet pentru profilul tău.",
    links: Object.freeze([
      Object.freeze({ topic: "battery", label: "Cum verifici capacitatea bateriei", href: "/ro/ghiduri/capacitate-baterie-autorulota/" }),
      Object.freeze({ topic: "solar", label: "Cum verifici puterea panourilor solare", href: "/ro/ghiduri/cate-panouri-solare-autorulota/" }),
      Object.freeze({ topic: "dcDc", label: "Încărcare în mers: alegerea și dimensionarea încărcătorului DC–DC", href: "/ro/ghiduri/incarcator-dc-dc-autorulota/" }),
      Object.freeze({ topic: "system", label: "Vezi sistemul electric complet", href: "/ro/ghiduri/sistem-electric-complet-autorulota/" }),
    ]),
  }),
  si: Object.freeze({
    title: "Razumi in preveri rezultat",
    intro: "Pred nakupom preveri baterijo, solarne panele, polnjenje med vožnjo in celoten sistem glede na svoj profil.",
    links: Object.freeze([
      Object.freeze({ topic: "battery", label: "Kako preveriti kapaciteto baterije", href: "/si/vodici/kapaciteta-baterije-avtodom/" }),
      Object.freeze({ topic: "solar", label: "Kako preveriti potrebno solarno moč", href: "/si/vodici/koliko-soncnih-panelov-avtodom/" }),
      Object.freeze({ topic: "dcDc", label: "Polnjenje med vožnjo: izbira in dimenzioniranje DC–DC polnilnika", href: "/si/vodici/dc-dc-polnilnik-avtodom/" }),
      Object.freeze({ topic: "system", label: "Poglej celoten električni sistem", href: "/si/vodici/elektricni-sistem-avtodom/" }),
    ]),
  }),
});

export function expansionResultGuides(market) {
  const config = CONFIG[market];
  if (!config) throw new Error(`EXPANSION_RESULT_GUIDES_MARKET_INVALID:${market || "missing"}`);
  return config;
}
