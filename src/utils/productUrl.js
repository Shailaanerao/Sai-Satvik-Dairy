
function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeUnit(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/(\d)\s+(?=[a-z])/g, "$1")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getProductUrl(product) {
  if (!product) return "/products";

  const categorySlug = slugify(
    product.categories?.slug ||
    product.category?.slug ||
    product.category_slug ||
    product.categorySlug ||
    product.category ||
    "uncategorized"
  );

  const productSlug = slugify(
    product.slug || product.name || "product"
  );

  const unitSlug = normalizeUnit(
    product.unit || product.weight || product.pack_size || ""
  );

  const productPath = unitSlug
    ? `${productSlug}-${unitSlug}`
    : productSlug;

  const productCode = product.product_code;

  if (!productCode) {
    return `/products/${encodeURIComponent(product.slug || product.id)}`;
  }

  return `/dairy-products/${categorySlug}/${productPath}/p/${encodeURIComponent(productCode)}`;
}
