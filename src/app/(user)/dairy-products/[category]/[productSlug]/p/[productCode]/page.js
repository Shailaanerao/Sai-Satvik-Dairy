
"use client";

import { use } from "react";
import ProductDetailsContent from "../../../../../products/[slug]/ProductDetailsContent";

export default function DynamicProductPage({ params }) {
  const { productCode } = use(params);

  return (
    <ProductDetailsContent
      key={productCode}
      slug={productCode}
      canonicalRoute={true}
    />
  );
}
