import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseShopifyProducts } from "../src/shopify.js";
import { parseAllpowersPtProducts, validatePtCatalog } from "../src/products-pt.js";
import { parseAllpowersPtDeeplink } from "../src/affiliate-allpowers-pt.js";

const markets = [
  { key: "eu", origin: "https://iallpowers.eu", id: 9935348629811, variant: 52607632703795,
    bundle: 53283368862003, handle: "volix-p300", expectedId: "allpowers_eu:9935348629811", merchantId: "38934", type: "", title: "ALLPOWERS VOLIX P300 Portable Power Station 300W 256Wh" },
  { key: "pt", origin: "https://allpowers-pt.com", id: 10195313164605, variant: 51209363489085,
    bundle: 51288134615357, handle: "allpowers-volix-p300-estacao-de-energia-portatil-300w-256wh", expectedId: "allpowers_pt-10195313164605", merchantId: "125820", type: "Portable Power Station", title: "ALLPOWERS VOLIX P300 Estação de energia portátil 300W 256Wh" },
];

for (const market of markets) {
  const verified = JSON.parse(await readFile(new URL(`../data/products-${market.key}-verified.json`, import.meta.url), "utf8")).products;
  const standalone = { id: market.variant, sku: "VOLIX-P300-EU", price: "159.00", available: true };
  const bundle = { id: market.bundle, sku: "VOLIX-P300-EU+SE100", price: "239.00", available: true };
  const product = (overrides = {}) => ({ id: market.id, handle: market.handle, product_type: market.type,
    vendor: "ALLPOWERS", title: market.title, body_html: "<p>256 Wh, 300 W</p>", variants: [bundle, standalone], ...overrides });
  const parse = (products, evidence = verified) => market.key === "eu"
    ? parseShopifyProducts({ products }, "allpowers_eu", { origin: market.origin, verifiedProducts: evidence,
      allowedProductTypes: ["Portable Power Station", "Solar Panel"] }).filter((p) => Boolean(p.verifiedAt))
    : parseAllpowersPtProducts({ products }, { verifiedProducts: evidence });
  test(`${market.key}: P300 exact reviewed variant wins even when a bundle appears first`, () => {
    const [offer] = parse([product()]);
    assert.equal(offer.id, market.expectedId); assert.equal(offer.available, true); assert.equal(offer.priceCzk, 159);
    assert.equal(offer.variantId, market.variant); assert.equal(offer.sku, "VOLIX-P300-EU");
    if (market.key === "eu") assert.equal(offer.specs.voltageV, null); // not a fixed 12/24 V inverter
    assert.equal(offer.category, "power_station"); assert.equal(offer.priceCurrency, "EUR");
    assert.equal(offer.specs.capacityWh, 256); assert.equal(offer.specs.powerW, 300); assert.equal(offer.specs.pureSine, true);
    assert.equal(offer.specs.solarInputW, 110); assert.equal(offer.specs.dcOutputA, 10);
    const destination = `${market.origin}/products/${market.handle}?variant=${market.variant}`;
    assert.equal(offer.productUrl, destination); const affiliate = new URL(offer.affiliateUrl);
    assert.equal(affiliate.searchParams.get("awinmid"), market.merchantId); assert.equal(affiliate.searchParams.get("awinaffid"), "3044971");
    assert.equal(affiliate.searchParams.get("ued"), destination);
    if (market.key === "pt") {
      assert.equal(parseAllpowersPtDeeplink(offer.affiliateUrl).destinationUrl, destination);
      assert.equal(validatePtCatalog({ market: "pt-PT", currency: "EUR", sources: { allpowers_pt: { status: "ok" } }, products: [offer] }).products.length, 1);
    }
  });
  test(`${market.key}: P300 never falls back from an unavailable, ambiguous, wrong-ID or wrong-SKU pin`, () => {
    const malformed = [product({ variants: [bundle] }), product({ variants: [bundle, { ...standalone, available: false }] }),
      product({ variants: [bundle, { ...standalone, available: "true" }] }),
      product({ variants: [bundle, { ...standalone, sku: "NOT-THE-UNIT" }] }),
      product({ variants: [bundle, { ...standalone, id: standalone.id + 11 }] }),
      product({ variants: [bundle, standalone, { ...standalone, id: standalone.id + 11 }] }),
      product({ variants: [bundle, standalone, { ...standalone, sku: "OTHER" }] }),
      product({ variants: [bundle, { ...standalone, price: "0.00" }] }),
      product({ variants: [bundle, { ...standalone, price: "159.00x" }] }),
      product({ id: market.id + 1 }), product({ handle: `${market.handle}-different` })];
    for (const raw of malformed) assert.deepEqual(parse([raw]), []);
    assert.deepEqual(parse([product(), product()]), []);
    const broken = verified.map((row) => row.variantPin ? { ...row, variantPin: null } : row);
    assert.deepEqual(parse([product()], broken), []);
    assert.deepEqual(parse([product()], []), []);
  });
}

test("EU empty product_type opt-in does not admit a different reviewed product or unapproved type", () => {
  const source = { id: 9935348629811, handle: "volix-p300", product_type: "Solar Generator", title: "ALLPOWERS VOLIX P300 300W 256Wh", variants: [{ id: 52607632703795, sku: "VOLIX-P300-EU", price: "159.00", available: true }] };
  const verifiedProducts = [{ productUrl: "https://iallpowers.eu/products/volix-p300", categoryPath: "Portable Power Station", variantPin: { productId: source.id, variantId: 52607632703795, sku: "VOLIX-P300-EU" } }];
  const opts = { origin: "https://iallpowers.eu", allowedProductTypes: ["Portable Power Station", "Solar Panel"], verifiedProducts };
  assert.deepEqual(parseShopifyProducts({ products: [source] }, "allpowers_eu", opts), []);
  assert.deepEqual(parseShopifyProducts({ products: [{ ...source, product_type: "" }] }, "allpowers_eu", { ...opts, verifiedProducts: verifiedProducts.map(({ variantPin, ...row }) => row) }), []);
});
