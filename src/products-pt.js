import { selectPinnedShopifyVariant } from "./shopify-variant-pin.js";
import { buildAllpowersPtDeeplink, parseAllpowersPtDeeplink } from "./affiliate-allpowers-pt.js";
import { isPowerQueenExpansionProduct, validatePowerQueenExpansionProduct } from "./powerqueen-expansion.js?v=20261117-pq-region1";
import { isXdatouExpansionProduct, validateXdatouExpansionProduct } from "./affiliate-xdatou.js";
import { isAmpulExpansionProduct, validateAmpulExpansionProduct } from "./affiliate-ampul-expansion.js";
import { isBluettiElite300Product, validateBluettiElite300Product } from "./affiliate-bluetti-eu.js";
import { isSolarisExpansionProduct, validateSolarisExpansionProduct } from "./affiliate-solaris.js";
import { isButlerExpansionProduct, validateButlerExpansionProduct } from "./affiliate-butler.js";

const PT_ORIGIN = "https://allpowers-pt.com";
const PRODUCT_PATH_PREFIX = "/products/";

function cleanText(value = "") {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function numberFrom(text, pattern) {
  const match = cleanText(text).match(pattern);
  if (!match) return null;
  const value = Number(String(match[1]).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function exactProductUrl(handle) {
  if (!/^[a-z0-9-]+$/.test(handle || "")) throw new Error("PT_PRODUCT_HANDLE_INVALID");
  return new URL(`${PRODUCT_PATH_PREFIX}${handle}`, PT_ORIGIN).toString();
}

function classifyPortugueseProduct(product, verifiedByUrl) {
  const text = `${cleanText(product?.title)} ${cleanText(product?.body_html)} ${cleanText(product?.product_type)}`;
  const identity = `${cleanText(product?.title)} ${cleanText(product?.product_type)}`;
  const productUrl = exactProductUrl(product.handle);
  const isBundle = /\b(?:kit|conjunto|bundle|gerador solar)\b/i.test(text);
  const isAccessory = /\b(?:cabo|conector|adaptador|suporte)\b/i.test(identity);
  if (isBundle || isAccessory) return null;

  if (/\besta(?:ção|cao)\s+(?:de\s+)?energia\b|\bbanco\s+de\s+energia\b|\bportable\s+power\s+station\b/i.test(identity)) {
    const verified = verifiedByUrl.get(productUrl);
    if (!verified) return null;
    const specs = verified.specs || {};
    if (!(specs.capacityWh > 0 && specs.powerW > 0 && specs.solarInputW > 0 && specs.dcOutputA > 0)) return null;
    return { category: "power_station", specs: { ...specs }, verifiedAt: verified.verifiedAt || null };
  }

  if (/\bpain(?:el|éis)\s+solar(?:es)?\b|\bsolar\s+panel\b/i.test(text)) {
    const powerW = numberFrom(text, /(?:^|\D)(\d{2,4}(?:[.,]\d+)?)\s*w(?:p)?\b/i);
    if (!powerW || powerW < 60 || powerW > 1000) return null;
    return { category: "solar_panel", specs: { powerW }, verifiedAt: null };
  }

  return null;
}

export function parseAllpowersPtProducts(payload, { verifiedProducts = [] } = {}) {
  if (!payload || !Array.isArray(payload.products)) throw new Error("PT_SHOPIFY_PRODUCTS_MISSING");
  const verifiedByUrl = new Map(
    verifiedProducts
      .filter((item) => item?.productUrl)
      .map((item) => [new URL(item.productUrl).toString(), item])
  );

  return payload.products.flatMap((product) => {
    if (!product?.id || !product?.title || !product?.handle) return [];
    const variants = Array.isArray(product.variants) ? product.variants : [];
    let productUrl;
    let classified;
    let verified;
    let pinned;
    let variant;
    try {
      productUrl = exactProductUrl(product.handle);
      verified = verifiedByUrl.get(productUrl);
      pinned = Object.hasOwn(verified || {}, "variantPin");
      if (pinned && payload.products.filter((item) => item?.id === product.id).length !== 1) return [];
      variant = pinned ? selectPinnedShopifyVariant(product, verified.variantPin)
        : variants.find((item) => item?.available) || variants[0];
      if (!variant) return [];
      classified = classifyPortugueseProduct(product, verifiedByUrl);
      if (pinned) productUrl += `?variant=${variant.id}`;
    } catch {
      return [];
    }
    if (!classified) return [];

    const price = Number(String(variant.price ?? "").replace(",", "."));
    return [{
      id: `allpowers_pt-${product.id}`,
      merchant: "allpowers_pt",
      name: cleanText(product.title),
      description: cleanText(pinned ? verified.description : product.body_html).slice(0, 500),
      categoryPath: classified.category === "solar_panel" ? "Solar Panel" : "Portable Power Station",
      category: classified.category,
      brand: cleanText(product.vendor || "ALLPOWERS"),
      priceCzk: Number.isFinite(price) && price >= 0 ? price : null,
      priceCurrency: "EUR",
      available: pinned ? variant.available === true : variants.some((item) => item?.available === true),
      productUrl,
      affiliateUrl: buildAllpowersPtDeeplink(productUrl),
      imageUrl: product.images?.[0]?.src || product.image?.src || null,
      specs: classified.specs,
      verifiedAt: classified.verifiedAt,
      ...(pinned ? { variantId: variant.id, sku: variant.sku } : {}),
    }];
  });
}

export function validatePtCatalog(payload, { bluettiActivation } = {}) {
  if (payload?.market !== "pt-PT" || payload?.currency !== "EUR") throw new Error("PT_CATALOG_MARKET_INVALID");
  if (!Array.isArray(payload?.products) || !payload?.sources || typeof payload.sources !== "object") {
    throw new Error("PT_CATALOG_SHAPE_INVALID");
  }
  const powerQueenProducts = payload.products.filter(isPowerQueenExpansionProduct);
  if (powerQueenProducts.length && payload.sources?.powerqueen_eu?.status !== "ok") throw new Error("PT_POWERQUEEN_SOURCE_INVALID");
  const xdatouProducts = payload.products.filter(isXdatouExpansionProduct);
  if (xdatouProducts.length && payload.sources?.xdatou?.status !== "ok") throw new Error("PT_XDATOU_SOURCE_INVALID");
  const ampulProducts = payload.products.filter(isAmpulExpansionProduct);
  if (ampulProducts.length && payload.sources?.ampul_eu?.status !== "ok") throw new Error("PT_AMPUL_SOURCE_INVALID");
  const bluettiProducts = payload.products.filter(isBluettiElite300Product);
  if (bluettiProducts.length && payload.sources?.bluetti_eu?.status !== "ok") throw new Error("PT_BLUETTI_SOURCE_INVALID");
  const solarisProducts = payload.products.filter(isSolarisExpansionProduct);
  if (solarisProducts.length && payload.sources?.solaris_store?.status !== "ok") throw new Error("PT_SOLARIS_SOURCE_INVALID");
  const butlerProducts = payload.products.filter(isButlerExpansionProduct);
  if (butlerProducts.length && payload.sources?.butler_technik?.status !== "ok") throw new Error("PT_BUTLER_SOURCE_INVALID");

  for (const product of payload.products) {
    if (isPowerQueenExpansionProduct(product)) {
      validatePowerQueenExpansionProduct(product);
      continue;
    }
    if (isXdatouExpansionProduct(product)) {
      validateXdatouExpansionProduct(product, payload.sources?.xdatou);
      continue;
    }
    if (isAmpulExpansionProduct(product)) {
      validateAmpulExpansionProduct(product, { market: "pt", verifiedProductMarkets: payload.sources?.ampul_eu?.verifiedProductMarkets || {}, inverterContinuousRating: payload.sources?.ampul_eu?.inverterContinuousRating });
      continue;
    }
    if (isBluettiElite300Product(product)) {
      validateBluettiElite300Product(product, bluettiActivation);
      continue;
    }
    if (isSolarisExpansionProduct(product)) {
      validateSolarisExpansionProduct(product, { market: "pt-PT", source: payload.sources?.solaris_store });
      continue;
    }
    if (isButlerExpansionProduct(product)) {
      validateButlerExpansionProduct(product, { market: "pt-PT", source: payload.sources?.butler_technik });
      continue;
    }
    if (product?.merchant !== "allpowers_pt") throw new Error("PT_CATALOG_FOREIGN_MERCHANT");
    if (!product.productUrl || !product.affiliateUrl) throw new Error("PT_CATALOG_DESTINATION_MISSING");
    const destination = new URL(product.productUrl);
    if (!["allpowers-pt.com", "www.allpowers-pt.com"].includes(destination.hostname)
      || !destination.pathname.startsWith(PRODUCT_PATH_PREFIX)
      || destination.pathname === PRODUCT_PATH_PREFIX) {
      throw new Error("PT_CATALOG_DESTINATION_INVALID");
    }
    const tracking = parseAllpowersPtDeeplink(product.affiliateUrl);
    if (!tracking || tracking.destinationUrl !== destination.toString()) {
      throw new Error("PT_CATALOG_AFFILIATE_INVALID");
    }
  }
  return Object.freeze({
    generatedAt: payload.generatedAt || null,
    private: false,
    sources: Object.freeze({ ...payload.sources }),
    products: Object.freeze(payload.products.map((product) => Object.freeze({ ...product }))),
  });
}
