import test from "node:test";
import assert from "node:assert/strict";
import { buildAffiliateUrl } from "../src/products.js";
import { observeCzStationCandidates } from "../scripts/lib/observe-cz-station-candidates.mjs";

const url = "https://www.svetkaravanu.cz/nabijeci-stanice-ecoflow-delta-3-1500_z104274/";
const candidate = {
 merchant: "svetkaravanu", productUrl: url, category: "other",
 available: true, priceCzk: 12345, priceCurrency: "CZK",
 affiliateUrl: buildAffiliateUrl("svetkaravanu", url)
};

test("diagnostic observes exact currently parsed candidates even before category filtering", () => {
 const [row, absent] = observeCzStationCandidates([candidate], "ok");
 assert.deepEqual(row, {candidate:"delta-3-1500",state:"observed",normalizedCategory:"other",normalizedAvailable:true,priceValid:true,affiliateContractMatch:true});
 assert.equal(absent.state, "not_observed");
 assert.equal(observeCzStationCandidates([candidate, candidate], "ok")[0].state,"ambiguous");
 assert.equal(observeCzStationCandidates([candidate], "stale")[0].state,"source_unavailable");
 for (const productUrl of [url+"?variant=other",url.replace("www.svetkaravanu.cz","example.com"),url.replace("1500","1500-plus")]) {
  assert.equal(observeCzStationCandidates([{...candidate,productUrl}], "ok")[0].state,"not_observed");
 }
 const invalid=observeCzStationCandidates([{...candidate,priceCurrency:"EUR",available:null,affiliateUrl:"https://example.com/"}], "ok")[0];
 assert.equal(invalid.priceValid,false);
 assert.equal(invalid.normalizedAvailable,null);
 assert.equal(invalid.affiliateContractMatch,false);
 assert.ok(!JSON.stringify(invalid).includes("example.com"));
});
