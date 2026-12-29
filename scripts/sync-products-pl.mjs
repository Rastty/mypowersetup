import { projectMarketDcdcOffers } from "../src/market-dcdc-calculator-offers.js";
import { projectMarketMpptOffers } from "../src/market-mppt-calculator-offers.js";
import { projectMarketInverterOffers } from "../src/market-inverter-calculator-offers.js";
import { projectMarketBatteryCalculatorOffers } from "../src/market-battery-calculator-offers.js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { parseProductFeed } from "../src/feed.js";
import { parseShopifyProducts } from "../src/shopify.js";
import { syncPowerQueenEu } from "./lib/sync-powerqueen-eu.mjs";
import { syncButlerEu } from "./lib/sync-butler-eu.mjs";
import { retiredAffiliateSource } from "../src/retired-affiliate-merchants.js";
import { syncOxeMarket } from "./lib/sync-oxe.mjs";
import { disableStaleProducts } from "./lib/stale-products.mjs";
import { projectMarketSolarCalculatorOffers } from "../src/pl-hu-solar-calculator-offers.js";
import { projectPlS400Offers } from "../src/pl-s400-guide-offers.js";

const endpoint = "https://allpowers.com.pl/products.json?limit=250";
const outputPath = "data/products-pl.json";

let previousCatalog = { generatedAt: null, sources: {}, products: [] };
try {
  previousCatalog = JSON.parse(await readFile(outputPath, "utf8"));
} catch {
  // A missing first-run catalog is handled by the live downloads below.
}

const verifiedCatalog = JSON.parse(await readFile("data/products-pl-verified.json", "utf8"));
const products = [];
const sources = {};
const padabo = {products:[],source:retiredAffiliateSource("padabo_pl")};
const butler=syncButlerEu("pl-PL",JSON.parse(await readFile("data/butler-affiliate-activation.json","utf8")));
products.push(...padabo.products);
sources.padabo_pl = padabo.source;
products.push(...butler.products);
sources.butler_technik=butler.source;
const powerqueen = await syncPowerQueenEu(previousCatalog);
products.push(...powerqueen.products);
sources.powerqueen_eu = powerqueen.source;
const oxe = await syncOxeMarket("pl", previousCatalog);
products.push(...oxe.products);
sources.oxe_pl = oxe.source;

try {
  const response = await fetch(endpoint, {
    redirect: "follow",
    headers: {
      "user-agent": "MyPowerSetup/1.0 (+https://mypowersetup.com/pl/)",
      "accept": "application/json",
      "accept-language": "pl-PL,pl;q=0.9,en;q=0.6",
      "cache-control": "no-cache"
    }
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const parsed = parseShopifyProducts(await response.json(), "allpowers_pl", {
    origin: "https://allpowers.com.pl",
    verifiedProducts: verifiedCatalog.products,
    allowedProductTypes: ["Portable Power Station", "Solar Panel"]
  });
  const relevant = parsed.filter((product) =>
    product.category === "power_station" || (product.category === "solar_panel" && product.specs.powerW >= 60)
  );
  if (relevant.length === 0) throw new Error("katalog neobsahuje použitelné produkty");
  products.push(...relevant);
  sources.allpowers_pl = {
    status: "ok",
    parsedProducts: parsed.length,
    relevantProducts: relevant.length,
    technicallyVerifiedPowerStations: relevant.filter((product) =>
      product.category === "power_station" && product.specs.solarInputW && product.specs.dcOutputA
    ).length
  };
  console.log(`ALLPOWERS PL: uloženo ${relevant.length} relevantních produktů z ${parsed.length} položek.`);
} catch (error) {
  const preserved = previousCatalog.products.filter((product) => product.merchant === "allpowers_pl");
  if (preserved.length === 0) throw error;
  products.push(...disableStaleProducts(preserved));
  sources.allpowers_pl = { status: "stale", error: error.message, preservedProducts: preserved.length };
  console.warn(`ALLPOWERS PL: synchronizace selhala (${error.message}), zachován poslední katalog.`);
}

const ampulFeedUrl = process.env.AMPUL_PL_FEED_URL;
const preservedAmpul = previousCatalog.products.filter((product) => product.merchant === "ampul_pl");
const disabledPreservedAmpul = disableStaleProducts(preservedAmpul);
if (!ampulFeedUrl) {
  products.push(...disabledPreservedAmpul);
  sources.ampul_pl = preservedAmpul.length
    ? { status: "stale", error: "feed URL není nakonfigurována", preservedProducts: preservedAmpul.length }
    : { status: "disabled", error: "feed URL není nakonfigurována" };
} else {
  try {
    const response = await fetch(ampulFeedUrl, {
      redirect: "follow",
      headers: {
        "user-agent": "MyPowerSetup/1.0 (+https://mypowersetup.com/pl/)",
        "accept": "application/xml,text/xml,application/rss+xml,text/plain;q=0.9,*/*;q=0.8",
        "accept-language": "pl-PL,pl;q=0.9,en;q=0.6",
        "cache-control": "no-cache",
        "referer": new URL(ampulFeedUrl).origin + "/"
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const parsed = parseProductFeed(await response.text(), "ampul_pl");
    const relevant = parsed.filter((product) => product.category !== "other");
    products.push(...relevant);
    sources.ampul_pl = { status: "ok", parsedProducts: parsed.length, relevantProducts: relevant.length };
    console.log(`Ampul PL: uloženo ${relevant.length} relevantních produktů z ${parsed.length} položek.`);
  } catch (error) {
    products.push(...disabledPreservedAmpul);
    sources.ampul_pl = preservedAmpul.length
      ? { status: "stale", error: error.message, preservedProducts: preservedAmpul.length }
      : { status: "error", error: error.message };
  }
}

await mkdir("data", { recursive: true });
const nextCatalog = {
  generatedAt: new Date().toISOString(),
  market: "pl-PL",
  currency: "mixed",
  sources,
  products: products.map((product) => ({ ...product, description: product.description.slice(0, 500) }))
};
await writeFile(outputPath, `${JSON.stringify(nextCatalog, null, 2)}\n`);
await writeFile("data/pl-s400-offers.json",
  JSON.stringify(projectPlS400Offers(nextCatalog, Date.parse(nextCatalog.generatedAt))) + "\n");
await writeFile("data/solar-calculator-offers-pl.json", JSON.stringify(projectMarketSolarCalculatorOffers("pl", nextCatalog)) + "\n");

await writeFile("data/battery-calculator-offers-pl.json", JSON.stringify(projectMarketBatteryCalculatorOffers("pl", nextCatalog, Date.parse(nextCatalog.generatedAt))) + "\n");

await writeFile("data/inverter-calculator-offers-pl.json", JSON.stringify(projectMarketInverterOffers("pl", nextCatalog)) + "\n");

await writeFile("data/mppt-calculator-offers-pl.json", JSON.stringify(projectMarketMpptOffers("pl", nextCatalog)) + "\n");

await writeFile("data/dcdc-calculator-offers-pl.json", JSON.stringify(projectMarketDcdcOffers("pl", nextCatalog)) + "\n");
