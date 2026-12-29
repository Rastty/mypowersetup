// A reviewed standalone unit is not interchangeable with another configuration
// offered by the same Shopify product. Require the exact product/variant/SKU,
// availability and price; never fall back to a bundle when the pin is present.
export function selectPinnedShopifyVariant(product, pin) {
  if (!pin || !Number.isSafeInteger(pin.productId) || pin.productId <= 0 || !Number.isSafeInteger(pin.variantId) || pin.variantId <= 0
    || typeof pin.sku !== "string" || !pin.sku || product?.id !== pin.productId) return null;
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const idMatches = variants.filter((item) => item?.id === pin.variantId);
  const skuMatches = variants.filter((item) => item?.sku === pin.sku);
  if (idMatches.length !== 1 || skuMatches.length !== 1 || idMatches[0] !== skuMatches[0]) return null;
  const variant = idMatches[0];
  if (variant.available !== true || !/^[0-9]+(?:\.[0-9]{1,2})?$/.test(String(variant.price))
    || !(Number(variant.price) > 0) || !Number.isFinite(Number(variant.price))) return null;
  return variant;
}
