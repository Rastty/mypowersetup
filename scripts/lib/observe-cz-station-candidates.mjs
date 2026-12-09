import { buildAffiliateUrl } from "../../src/products.js";

// Exact public product paths from the reviewed merchant pages. This is a
// bounded sourcing diagnostic, not an offer feed or a recommendation gate.
const CANDIDATES = Object.freeze([
  ["delta-3-1500", "/nabijeci-stanice-ecoflow-delta-3-1500_z104274/"],
  ["delta-3-max", "/nabijeci-stanice-ecoflow-delta-3-max_z107011/"]
]);

function exactPath(product) {
  try {
    const url = new URL(product.productUrl);
    return product.merchant === "svetkaravanu" && url.protocol === "https:"
      && url.hostname === "www.svetkaravanu.cz" && !url.username && !url.password
      && !url.search && !url.hash ? url.pathname : null;
  } catch { return null; }
}

export function observeCzStationCandidates(products, sourceStatus) {
  return CANDIDATES.map(([candidate, path]) => {
    if (sourceStatus !== "ok") return { candidate, state: "source_unavailable" };
    const matches = products.filter(p => exactPath(p) === path);
    if (matches.length !== 1) return {
      candidate, state: matches.length ? "ambiguous" : "not_observed", count: matches.length
    };
    const p = matches[0];
    const priceValid = p.priceCurrency === "CZK" && Number.isFinite(p.priceCzk) && p.priceCzk > 0;
    const affiliateContractMatch = p.affiliateUrl === buildAffiliateUrl("svetkaravanu", p.productUrl);
    return {
      candidate, state: "observed", normalizedCategory: p.category === "power_station" ? "power_station" : p.category === "other" ? "other" : "component",
      normalizedAvailable: p.available === true ? true : p.available === false ? false : null,
      priceValid, affiliateContractMatch
    };
  });
}
