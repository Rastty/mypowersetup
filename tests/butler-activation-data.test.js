import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import {
  butlerActivationState,
  validateButlerExpansionProduct,
} from "../src/affiliate-butler.js";
import { syncButlerEu } from "../scripts/lib/sync-butler-eu.mjs";

const NOW = Date.parse("2026-09-22T20:00:00.000Z");
const CONTROLLER = "butler-victron-scc125060321";
const DCDC = "butler-victron-orion-xs-12-12-50";

async function liveActivationFile() {
  return JSON.parse(await readFile(new URL("../data/butler-affiliate-activation.json", import.meta.url), "utf8"));
}

// Historical deterministic fixture for negative gates; independent of the
// mutable committed activation state and the actual stock observation date.
async function activationFile() {
  const activation = await liveActivationFile();
  activation.approvalConfirmed = false;
  activation.approvalSource = null;
  activation.trackingVerifiedAt = null;
  for (const product of Object.values(activation.products)) {
    product.stockStatus = "in_stock";
    product.stockVerifiedAt = "2026-09-22";
  }
  return activation;
}

function fullyApprove(activation) {
  activation.approvalConfirmed = true;
  activation.approvalSource = "owner-confirmed Awin programme 31291 approval";
  activation.trackingVerifiedAt = "2026-09-16";
  return activation;
}

test("synthetic unapproved Butler activation stays fail-closed despite fresh stock evidence", async () => {
  const activation = await activationFile();
  const state = butlerActivationState(activation, CONTROLLER, "pt-PT", { now: NOW });
  assert.equal(state.stockVerified, true);
  assert.equal(state.ready, false);
  assert.equal(state.blocker, "awin_program_approval_pending");

  const result = syncButlerEu("pt-PT", activation, { now: NOW });
  assert.deepEqual(result.products, []);
  assert.equal(result.source.status, "blocked");
  assert.equal(result.source.blocker, "awin_program_approval_pending");
});

test("approval boolean alone cannot activate Butler", async () => {
  const activation = await activationFile();
  activation.approvalConfirmed = true;
  let state = butlerActivationState(activation, DCDC, "ro-RO", { now: NOW });
  assert.equal(state.ready, false);
  assert.equal(state.blocker, "awin_approval_evidence_missing");

  activation.approvalSource = "owner-confirmed Awin approval";
  state = butlerActivationState(activation, DCDC, "ro-RO", { now: NOW });
  assert.equal(state.ready, false);
  assert.equal(state.blocker, "awin_tracking_verification_pending");
});

test("complete approval and tracking evidence activates both exact Butler products", async () => {
  const activation = fullyApprove(await activationFile());
  const result = syncButlerEu("ro-RO", activation, { now: NOW });

  assert.equal(result.source.status, "ok");
  assert.equal(result.source.approvalConfirmed, true);
  assert.equal(result.products.length, 2);
  assert.deepEqual(result.products.map(({ id }) => id).sort(), [CONTROLLER, DCDC].sort());
  assert.ok(result.products.every(({ affiliateUrl }) => {
    const url = new URL(affiliateUrl);
    return url.hostname === "www.awin1.com"
      && url.searchParams.get("awinmid") === "31291"
      && url.searchParams.get("awinaffid") === "3044971";
  }));
  for (const product of result.products) {
    validateButlerExpansionProduct(product, { market: "ro-RO", source: result.source });
  }
});

test("stale stock evidence excludes only the affected exact Butler product", async () => {
  const activation = fullyApprove(await activationFile());
  activation.products[CONTROLLER].stockVerifiedAt = "2026-08-01";
  const result = syncButlerEu("sl-SI", activation, { now: NOW });

  assert.equal(result.source.status, "ok");
  assert.equal(result.products.length, 1);
  assert.equal(result.products[0].id, DCDC);
  assert.deepEqual(result.source.verifiedProductMarkets[CONTROLLER], []);
  assert.deepEqual(result.source.verifiedProductMarkets[DCDC], ["si"]);
});

test("Butler product cannot be copied into a source that did not verify its market", async () => {
  const activation = fullyApprove(await activationFile());
  const result = syncButlerEu("pt-PT", activation, { now: NOW });
  const source = structuredClone(result.source);
  source.verifiedProductMarkets[CONTROLLER] = [];

  const product = result.products.find(({ id }) => id === CONTROLLER);
  assert.throws(
    () => validateButlerExpansionProduct(product, { market: "pt-PT", source }),
    /BUTLER_PRODUCT_MARKET_UNVERIFIED/,
  );
});

test("mutated Butler electrical specs fail runtime validation", async () => {
  const activation = fullyApprove(await activationFile());
  const result = syncButlerEu("pt-PT", activation, { now: NOW });
  const original = result.products.find(({ id }) => id === DCDC);
  const mutated = {
    ...original,
    specs: { ...original.specs, currentA: 30 },
  };

  assert.throws(
    () => validateButlerExpansionProduct(mutated, { market: "pt-PT", source: result.source }),
    /BUTLER_DCDC_SPECS_INVALID/,
  );
});

test("impossible calendar dates cannot certify Butler tracking or fresh stock", async () => {
  const activation = fullyApprove(await activationFile());
  activation.trackingVerifiedAt = "2026-02-30"; // Date.parse normalizes to March 2.
  const invalidTracking = butlerActivationState(activation, CONTROLLER, "pt-PT", { now: NOW });
  assert.equal(invalidTracking.trackingVerifiedAt, null);
  assert.equal(invalidTracking.ready, false);
  assert.equal(invalidTracking.blocker, "awin_tracking_verification_pending");

  activation.trackingVerifiedAt = "2026-09-16";
  activation.products[CONTROLLER].stockVerifiedAt = "2026-09-31"; // Normalizes to October 1.
  const invalidStock = butlerActivationState(activation, CONTROLLER, "pt-PT", {
    now: Date.parse("2026-10-02T12:00:00Z"),
  });
  assert.equal(invalidStock.stockVerified, false);
  assert.equal(invalidStock.stockVerifiedAt, null);
  assert.equal(invalidStock.ready, false);
  assert.equal(invalidStock.blocker, "exact_product_stock_unverified");
});

test("real leap-day evidence remains valid for exact Butler products", async () => {
  const activation = fullyApprove(await activationFile());
  activation.trackingVerifiedAt = "2028-02-29";
  activation.products[CONTROLLER].stockVerifiedAt = "2028-02-29";
  const state = butlerActivationState(activation, CONTROLLER, "pt-PT", {
    now: Date.parse("2028-03-01T12:00:00Z"),
  });
  assert.equal(state.trackingVerifiedAt, "2028-02-29");
  assert.equal(state.stockVerifiedAt, "2028-02-29");
  assert.equal(state.stockVerified, true);
  assert.equal(state.ready, true);
});

// The two owner-provided Link Builder links are an identity/target proof, not
// a merchant click or commission test. Test the actual committed activation
// at its evidence date and again after the 14-day stock window expires.
test("owner-confirmed Butler activation preserves both exact approved deeplinks and expires safely", async () => {
  const activation = await liveActivationFile();
  if (!activation.approvalConfirmed) {
    assert.equal(syncButlerEu("pt-PT", activation).products.length, 0);
    return;
  }
  assert.match(activation.approvalSource, /31291.*3044971/);
  const observed = Date.parse(activation.updatedAt + "T12:00:00Z");
  assert.ok(Number.isFinite(observed));
  const links = {
    [CONTROLLER]: "https://www.awin1.com/cread.php?awinmid=31291&awinaffid=3044971&ued=https%3A%2F%2Fwww.butlertechnik.com%2Fitem%2FVictron%2FSmartSolar-MPPT-250-60-MC4%2FBT2",
    [DCDC]: "https://www.awin1.com/cread.php?awinmid=31291&awinaffid=3044971&ued=https%3A%2F%2Fwww.butlertechnik.com%2Fitem%2FVictron%2FSmart-Buckboost-50A-700W-non-iso-DC-DC-charger%2FBPV",
  };
  for (const market of ["pt-PT", "ro-RO", "sl-SI"]) {
    const result = syncButlerEu(market, activation, { now: observed });
    assert.equal(result.source.status, "ok");
    assert.equal(result.products.length, 2);
    for (const product of result.products) {
      assert.equal(product.affiliateUrl, links[product.id]);
      assert.equal(product.priceCurrency, "GBP");
      assert.equal(product.evidence.priceBasis, "ex_vat");
    }
    const lastStock = Math.max(...Object.values(activation.products).map(product => Date.parse(product.stockVerifiedAt + "T23:59:59Z")));
    assert.equal(syncButlerEu(market, activation, { now: lastStock + 15 * 86400000 }).products.length, 0);
  }
  assert.throws(() => syncButlerEu("cs-CZ", activation, { now: observed }), /BUTLER_TARGET_MARKET_INVALID/);
});

test("a Butler price with an unreviewed tax basis cannot enter the catalogue", async () => {
  const activation = fullyApprove(await activationFile());
  activation.products[CONTROLLER].priceBasis = "inc_vat";
  const result = syncButlerEu("pt-PT", activation, { now: NOW });
  assert.equal(result.products.length, 1);
  assert.equal(result.products[0].id, DCDC);
  const unsafe = { ...result.products[0], evidence: { ...result.products[0].evidence, priceBasis: null } };
  assert.throws(() => validateButlerExpansionProduct(unsafe, { market: "pt-PT", source: result.source }), /BUTLER_PRICE_INVALID/);
});
