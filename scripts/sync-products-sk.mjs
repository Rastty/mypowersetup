import { projectMarketDcdcOffers } from "../src/market-dcdc-calculator-offers.js";
import { projectMarketMpptOffers } from "../src/market-mppt-calculator-offers.js";
import { projectMarketInverterOffers } from "../src/market-inverter-calculator-offers.js";
import { projectMarketBatteryCalculatorOffers } from "../src/market-battery-calculator-offers.js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { parseProductFeed } from "../src/feed.js";
import { syncAllpowersEu } from "./lib/sync-allpowers-eu.mjs";
import { syncButlerEu } from "./lib/sync-butler-eu.mjs";
import { retiredAffiliateSource } from "../src/retired-affiliate-merchants.js";
import { syncPowerQueenEu } from "./lib/sync-powerqueen-eu.mjs";
import { syncOxeMarket } from "./lib/sync-oxe.mjs";
import { disableStaleProducts } from "./lib/stale-products.mjs";
import { projectSkSolarCalculatorOffers } from "../src/sk-solar-calculator-offers.js";

const outputPath = "data/products-sk.json";
let previousCatalog = { generatedAt: null, market: "sk-SK", currency: "EUR", sources: {}, products: [] };
try {
  previousCatalog = JSON.parse(await readFile(outputPath, "utf8"));
} catch {
  // A missing first-run catalog is handled by the configured feeds below.
}

const feeds = [
  ["ampul_sk", process.env.AMPUL_SK_FEED_URL, null]
];

const products = [];
const sources = {};
const padabo = {products:[],source:retiredAffiliateSource("padabo_sk")};
const butler=syncButlerEu("sk-SK",JSON.parse(await readFile("data/butler-affiliate-activation.json","utf8")));
products.push(...padabo.products);
sources.padabo_sk = padabo.source;
products.push(...butler.products);
sources.butler_technik=butler.source;
const allpowers = await syncAllpowersEu(previousCatalog);
products.push(...allpowers.products);
sources.allpowers_eu = allpowers.source;
const powerqueen = await syncPowerQueenEu(previousCatalog);
products.push(...powerqueen.products);
sources.powerqueen_eu = powerqueen.source;
const oxe = await syncOxeMarket("sk", previousCatalog);
products.push(...oxe.products);
sources.oxe_sk = oxe.source;
for (const [merchant, feedUrl, affiliateBaseUrl] of feeds) {
  const preserved = previousCatalog.products.filter((product) => product.merchant === merchant);
  const disabledPreserved = disableStaleProducts(preserved);
  if (!feedUrl) {
    products.push(...disabledPreserved);
    sources[merchant] = preserved.length
      ? { status: "stale", error: "feed nebo affiliate odkaz není nakonfigurován", preservedProducts: preserved.length }
      : { status: "disabled", error: "feed nebo affiliate odkaz není nakonfigurován" };
    continue;
  }

  try {
    const response = await fetch(feedUrl, {
      redirect: "follow",
      headers: {
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
        "accept": "application/xml,text/xml,application/rss+xml,text/plain;q=0.9,*/*;q=0.8",
        "accept-language": "sk-SK,sk;q=0.9,cs;q=0.7,en;q=0.5",
        "cache-control": "no-cache",
        "referer": new URL(feedUrl).origin + "/"
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const parsed = parseProductFeed(await response.text(), merchant);
    const relevant = parsed.filter((product) => product.category !== "other");
    products.push(...relevant);
    sources[merchant] = { status: "ok", parsedProducts: parsed.length, relevantProducts: relevant.length };
    console.log(`${merchant}: uloženo ${relevant.length} relevantních produktů z ${parsed.length} položek.`);
  } catch (error) {
    products.push(...disabledPreserved);
    sources[merchant] = preserved.length
      ? { status: "stale", error: error.message, preservedProducts: preserved.length }
      : { status: "error", error: error.message };
  }
}

await mkdir("data", { recursive: true });
const catalog = {
  generatedAt: new Date().toISOString(),
  market: "sk-SK",
  currency: "EUR",
  sources,
  products: products.map((product) => ({ ...product, description: product.description.slice(0, 500) }))
};
await writeFile(outputPath, `${JSON.stringify(catalog, null, 2)}\n`);
await writeFile("data/solar-calculator-offers-sk.json", JSON.stringify(projectSkSolarCalculatorOffers(catalog)) + "\n");

console.log(`SK: katalog obsahuje ${products.length} relevantních produktů.`);

await writeFile("data/battery-calculator-offers-sk.json", JSON.stringify(projectMarketBatteryCalculatorOffers("sk", catalog, Date.parse(catalog.generatedAt))) + "\n");

await writeFile("data/inverter-calculator-offers-sk.json", JSON.stringify(projectMarketInverterOffers("sk", catalog)) + "\n");

await writeFile("data/mppt-calculator-offers-sk.json", JSON.stringify(projectMarketMpptOffers("sk", catalog)) + "\n");

await writeFile("data/dcdc-calculator-offers-sk.json", JSON.stringify(projectMarketDcdcOffers("sk", catalog)) + "\n");
