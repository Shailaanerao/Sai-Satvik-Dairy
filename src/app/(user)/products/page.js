// "use client";

// import {
//   Suspense,
//   useEffect,
//   useMemo,
//   useState,
// } from "react";

// import {
//   usePathname,
//   useRouter,
//   useSearchParams,
// } from "next/navigation";

// import ProductGrid from "@/components/ui/Products-card/ProductGrid";
// import { useCart } from "@/app/context/CartContext";
// import useProducts from "@/hooks/useProducts";

// import "./products.css";

// function ProductsPageContent() {
//   const searchParams = useSearchParams();
//   const router = useRouter();
//   const pathname = usePathname();

//   const { addToCart } = useCart();

//   const {
//     products,
//     categories: apiCategories,
//     loading,
//     error,
//     fetchProducts,
//     fetchCategories,
//   } = useProducts();

//   // =========================================
//   // SORTING STATE
//   // =========================================

//   const [sortBy, setSortBy] = useState("featured");
//   const [sortOpen, setSortOpen] = useState(false);

//   const sortOptions = [
//     {
//       value: "featured",
//       label: "Featured Products",
//     },
//     {
//       value: "price-low",
//       label: "Price: Low to High",
//     },
//     {
//       value: "price-high",
//       label: "Price: High to Low",
//     },
//     {
//       value: "rating",
//       label: "Highest Rated",
//     },
//   ];

//   const selectedSort =
//     sortOptions.find((option) => option.value === sortBy) ||
//     sortOptions[0];

//   // =========================================
//   // URL FILTERS
//   // =========================================

//   const categoryFromUrl = searchParams.get("category");
//   const searchFromUrl = searchParams.get("search") || "";
//   const sectionFromUrl = searchParams.get("section") || "";

//   // =========================================
//   // SECTION CONFIGURATION
//   // =========================================

//   const sectionConfig = {
//     featured: {
//       title: "Featured Products",
//       eyebrow: "FROM OUR FARM",
//       field: "featured",
//     },

//     "new-arrivals": {
//       title: "New Arrivals",
//       eyebrow: "NEW LAUNCHES",
//       field: "is_new_arrival",
//     },

//     "best-sellers": {
//       title: "Best Sellers",
//       eyebrow: "CUSTOMER FAVORITES",
//       field: "is_best_seller",
//     },
//   };

//   const activeSection = sectionConfig[sectionFromUrl] || null;

//   const allProductsLabel = activeSection
//     ? `All ${activeSection.title}`
//     : "All Products";

//   // =========================================
//   // AVAILABLE CATEGORIES
//   // =========================================

//   const availableCategories = useMemo(
//     () => (Array.isArray(apiCategories) ? apiCategories : []),
//     [apiCategories]
//   );

//   const categories = useMemo(
//     () => [
//       {
//         id: "all",
//         name: allProductsLabel,
//         slug: "all",
//       },
//       ...availableCategories,
//     ],
//     [availableCategories, allProductsLabel]
//   );

//   // =========================================
//   // SELECTED CATEGORY
//   // =========================================

//   const validCategory =
//     categoryFromUrl === "all" ||
//     availableCategories.some(
//       (category) => category.slug === categoryFromUrl
//     );

//   const selectedCategory =
//     validCategory && categoryFromUrl
//       ? categoryFromUrl
//       : "all";

//   // =========================================
//   // API QUERY STRING
//   // =========================================

//   const queryString = useMemo(() => {
//     const params = new URLSearchParams();

//     if (selectedCategory !== "all") {
//       params.set("category", selectedCategory);
//     }

//     if (searchFromUrl.trim()) {
//       params.set("search", searchFromUrl.trim());
//     }

//     return params.toString();
//   }, [selectedCategory, searchFromUrl]);

//   // =========================================
//   // FETCH CATEGORIES
//   // =========================================

//   useEffect(() => {
//     const loadCategories = async () => {
//       try {
//         await fetchCategories();
//       } catch (requestError) {
//         console.error(
//           "Failed to load categories:",
//           requestError
//         );
//       }
//     };

//     loadCategories();
//   }, [fetchCategories]);

//   // =========================================
//   // FETCH PRODUCTS
//   // =========================================

//   useEffect(() => {
//     const loadProducts = async () => {
//       try {
//         await fetchProducts(
//           queryString ? `?${queryString}` : ""
//         );
//       } catch (requestError) {
//         console.error(
//           "Failed to load products:",
//           requestError
//         );
//       }
//     };

//     loadProducts();
//   }, [queryString, fetchProducts]);

//   // =========================================
//   // NORMALIZE PRODUCT DATA
//   // =========================================

//   const normalizedProducts = useMemo(() => {
//     const productList = Array.isArray(products)
//       ? products
//       : [];

//     return productList.map((product) => ({
//       ...product,

//       image:
//         product.image_url ||
//         product.image ||
//         product.images?.[0] ||
//         "/logo.jpeg",

//       images:
//         Array.isArray(product.images) &&
//         product.images.length > 0
//           ? product.images
//           : [
//               product.image_url ||
//                 product.image ||
//                 "/logo.jpeg",
//             ],

//       categorySlug:
//         product.categories?.slug ||
//         product.categorySlug ||
//         "",

//       categoryName:
//         product.categories?.name ||
//         product.categoryName ||
//         "",

//       oldPrice:
//         product.old_price ??
//         product.oldPrice ??
//         null,

//       featured: Boolean(product.featured),

//       is_new_arrival: Boolean(product.is_new_arrival),

//       is_best_seller: Boolean(product.is_best_seller),

//       rating: Number(product.rating) || 0,

//       reviewCount: Number(product.review_count) || 0,
//     }));
//   }, [products]);

//   // =========================================
//   // FILTER AND SORT PRODUCTS
//   // =========================================

//   const filteredProducts = useMemo(() => {
//     let result = [...normalizedProducts];

//     if (activeSection) {
//       result = result.filter(
//         (product) => product[activeSection.field] === true
//       );
//     }

//     if (sortBy === "price-low") {
//       result.sort(
//         (first, second) =>
//           Number(first.price) - Number(second.price)
//       );
//     }

//     if (sortBy === "price-high") {
//       result.sort(
//         (first, second) =>
//           Number(second.price) - Number(first.price)
//       );
//     }

//     if (sortBy === "rating") {
//       result.sort(
//         (first, second) =>
//           Number(second.rating) - Number(first.rating)
//       );
//     }

//     if (sortBy === "featured") {
//       result.sort(
//         (first, second) =>
//           Number(second.featured) -
//             Number(first.featured) ||
//           Number(second.rating) - Number(first.rating)
//       );
//     }

//     return result;
//   }, [normalizedProducts, sortBy, activeSection]);

//   // =========================================
//   // CHANGE CATEGORY
//   // =========================================

//   const handleCategoryChange = (categorySlug) => {
//     const params = new URLSearchParams(
//       searchParams.toString()
//     );

//     if (categorySlug === "all") {
//       params.delete("category");
//     } else {
//       params.set("category", categorySlug);
//     }

//     const nextQuery = params.toString();

//     router.push(
//       nextQuery
//         ? `${pathname}?${nextQuery}`
//         : pathname
//     );
//   };

//   // =========================================
//   // CLEAR FILTERS
//   // PRESERVE SELECTED SECTION
//   // =========================================

//   const clearFilters = () => {
//     setSortBy("featured");
//     setSortOpen(false);

//     const params = new URLSearchParams();

//     if (sectionFromUrl) {
//       params.set("section", sectionFromUrl);
//     }

//     const nextQuery = params.toString();

//     router.push(
//       nextQuery
//         ? `${pathname}?${nextQuery}`
//         : pathname
//     );
//   };

//   // =========================================
//   // RETRY PRODUCT REQUEST
//   // =========================================

//   const handleRetry = async () => {
//     try {
//       await fetchProducts(
//         queryString ? `?${queryString}` : ""
//       );
//     } catch (requestError) {
//       console.error("Retry failed:", requestError);
//     }
//   };

//   // =========================================
//   // PAGE UI
//   // =========================================

//   return (
//     <main className="products-page">
//       <section className="products-container">

//         {/* CATEGORY FILTER TOOLBAR */}

//         <div className="products-toolbar">

//           <div className="products-filter-heading">
//             <div>
//               <span className="filter-heading-eyebrow">
//                 {activeSection?.eyebrow ||
//                   "EXPLORE OUR COLLECTION"}
//               </span>

//               <h3>
//                 {activeSection?.title || "Browse Categories"}
//               </h3>
//             </div>

//             <span
//               className="result-count"
//               aria-live="polite"
//             >
//               {loading
//                 ? "Loading products..."
//                 : `${filteredProducts.length} products`}
//             </span>
//           </div>

//           {/* CATEGORY FILTERS + SORTING */}

//           <div className="products-filter-row">

//             <div
//               className="category-tabs"
//               aria-label="Product categories"
//             >
//               {categories.map((category) => (
//                 <button
//                   key={category.id}
//                   type="button"
//                   className={
//                     selectedCategory === category.slug
//                       ? "category-tab active"
//                       : "category-tab"
//                   }
//                   onClick={() =>
//                     handleCategoryChange(category.slug)
//                   }
//                   aria-pressed={
//                     selectedCategory === category.slug
//                   }
//                 >
//                   {category.name}
//                 </button>
//               ))}
//             </div>

//             {/* SORT DROPDOWN */}

//             <div
//               className="products-sort"
//               onBlur={(event) => {
//                 if (
//                   !event.currentTarget.contains(
//                     event.relatedTarget
//                   )
//                 ) {
//                   setSortOpen(false);
//                 }
//               }}
//             >
//               <div className="products-sort-menu">

//                 <button
//                   type="button"
//                   className="products-sort-trigger"
//                   onClick={() =>
//                     setSortOpen((current) => !current)
//                   }
//                   aria-expanded={sortOpen}
//                   aria-haspopup="listbox"
//                   aria-label={`Sort by ${selectedSort.label}`}
//                 >
//                   <svg
//                     className="sort-icon"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     aria-hidden="true"
//                   >
//                     <path
//                       d="M8 4V20M8 4L4.5 7.5M8 4L11.5 7.5"
//                       stroke="currentColor"
//                       strokeWidth="1.8"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     />

//                     <path
//                       d="M16 20V4M16 20L12.5 16.5M16 20L19.5 16.5"
//                       stroke="currentColor"
//                       strokeWidth="1.8"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     />
//                   </svg>

//                   <span>{selectedSort.label}</span>

//                   <svg
//                     className="sort-chevron"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     aria-hidden="true"
//                   >
//                     <path
//                       d="m7 10 5 5 5-5"
//                       stroke="currentColor"
//                       strokeWidth="1.8"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     />
//                   </svg>
//                 </button>

//                 {sortOpen && (
//                   <div
//                     className="products-sort-options"
//                     role="listbox"
//                     aria-label="Sort products"
//                   >
//                     {sortOptions.map((option) => (
//                       <button
//                         key={option.value}
//                         type="button"
//                         role="option"
//                         aria-selected={
//                           sortBy === option.value
//                         }
//                         className={
//                           sortBy === option.value
//                             ? "products-sort-option selected"
//                             : "products-sort-option"
//                         }
//                         onClick={() => {
//                           setSortBy(option.value);
//                           setSortOpen(false);
//                         }}
//                       >
//                         <span>{option.label}</span>

//                         {sortBy === option.value && (
//                           <span className="sort-check">
//                             ✓
//                           </span>
//                         )}
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* CLEAR FILTERS */}

//           {(selectedCategory !== "all" ||
//             searchFromUrl) && (
//             <div className="products-toolbar-actions">
//               <button
//                 type="button"
//                 className="products-clear-filters"
//                 onClick={clearFilters}
//               >
//                 <span>↺</span>
//                 Clear filters
//               </button>
//             </div>
//           )}
//         </div>

//         {/* ERROR MESSAGE */}

//         {error && (
//           <div
//             className="products-error"
//             role="alert"
//           >
//             <div className="products-error-icon">
//               !
//             </div>

//             <div>
//               <h3>Unable to load products</h3>

//               <p>
//                 Something went wrong while fetching
//                 the products. Please try again.
//               </p>

//               <button
//                 type="button"
//                 onClick={handleRetry}
//                 disabled={loading}
//               >
//                 {loading
//                   ? "Please wait..."
//                   : "Try Again"}
//               </button>
//             </div>
//           </div>
//         )}

//         {/* PRODUCT GRID */}

//         {(!error || filteredProducts.length > 0) && (
//           <ProductGrid
//             products={filteredProducts}
//             onAddToCart={addToCart}
//             loading={loading}
//             className="products-grid products-page-grid"
//           />
//         )}
//       </section>
//     </main>
//   );
// }

// // =========================================
// // MAIN PRODUCTS PAGE
// // =========================================

// export default function ProductsPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="products-page-loading">
//           <span className="products-loading-spinner" />

//           <p>Preparing fresh products...</p>
//         </div>
//       }
//     >
//       <ProductsPageContent />
//     </Suspense>
//   );
// }


"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import ProductGrid from "@/components/ui/Products-card/ProductGrid";
import { useCart } from "@/app/context/CartContext";
import useProducts from "@/hooks/useProducts";

import "./products.css";

function getProductVariants(product) {
  const variants =
    product?.variants ??
    product?.product_variants ??
    product?.variant_options ??
    [];

  return Array.isArray(variants) ? variants.filter(Boolean) : [];
}

function getVariantLabel(variant) {
  return (
    variant?.variant_label ||
    variant?.label ||
    variant?.name ||
    variant?.size ||
    variant?.weight ||
    variant?.quantity_label ||
    variant?.unit ||
    "Standard"
  );
}

function getVariantPrice(variant, product) {
  return Number(
    variant?.selling_price ??
    variant?.price ??
    variant?.final_price ??
    variant?.amount ??
    product?.price ??
    0
  ) || 0;
}

function getVariantStock(variant, product) {
  const value =
    variant?.stock_quantity ??
    variant?.stock ??
    variant?.available_stock ??
    product?.stock_quantity ??
    product?.stock;

  if (value === null || value === undefined || value === "") {
    return null;
  }

  const stock = Number(value);
  return Number.isFinite(stock) ? stock : null;
}

function getProductPrice(product) {
  const variants = getProductVariants(product);

  if (variants.length) {
    return Math.min(
      ...variants.map((variant) =>
        getVariantPrice(variant, product)
      )
    );
  }

  return Number(product?.price) || 0;
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const { addToCart } = useCart();

  const {
    products,
    categories: apiCategories,
    loading,
    error,
    fetchProducts,
    fetchCategories,
  } = useProducts();

  const categoryFromUrl = searchParams.get("category");
  const searchFromUrl = searchParams.get("search") || "";
  const sectionFromUrl = searchParams.get("section") || "";

  const sectionConfig = {
    featured: {
      title: "Featured Products",
      eyebrow: "FROM OUR FARM",
      field: "featured",
    },
    "new-arrivals": {
      title: "New Arrivals",
      eyebrow: "NEW LAUNCHES",
      field: "is_new_arrival",
    },
    "best-sellers": {
      title: "Best Sellers",
      eyebrow: "CUSTOMER FAVORITES",
      field: "is_best_seller",
    },
  };

  const activeSection = sectionConfig[sectionFromUrl] || null;

  // FILTER STATE

  const [sortBy, setSortBy] = useState("featured");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [availability, setAvailability] = useState("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const availableCategories = useMemo(
    () => Array.isArray(apiCategories) ? apiCategories : [],
    [apiCategories]
  );

  const validCategory =
    categoryFromUrl === "all" ||
    availableCategories.some(
      (category) => category.slug === categoryFromUrl
    );

  const selectedCategory =
    validCategory && categoryFromUrl
      ? categoryFromUrl
      : "all";

  const queryString = useMemo(() => {
    const params = new URLSearchParams();

    if (selectedCategory !== "all") {
      params.set("category", selectedCategory);
    }

    if (searchFromUrl.trim()) {
      params.set("search", searchFromUrl.trim());
    }

    return params.toString();
  }, [selectedCategory, searchFromUrl]);

  // LOAD CATEGORIES

  useEffect(() => {
    const loadCategories = async () => {
      try {
        await fetchCategories();
      } catch (requestError) {
        console.error("Failed to load categories:", requestError);
      }
    };

    loadCategories();
  }, [fetchCategories]);

  // LOAD PRODUCTS

  useEffect(() => {
    const loadProducts = async () => {
      try {
        await fetchProducts(
          queryString ? `?${queryString}` : ""
        );
      } catch (requestError) {
        console.error("Failed to load products:", requestError);
      }
    };

    loadProducts();
  }, [queryString, fetchProducts]);

  // NORMALIZE BACKEND PRODUCTS

  const normalizedProducts = useMemo(() => {
    const productList = Array.isArray(products) ? products : [];

    return productList.map((product) => ({
      ...product,

      image:
        product.image_url ||
        product.image ||
        product.images?.[0] ||
        "/logo.jpeg",

      images:
        Array.isArray(product.images) && product.images.length
          ? product.images
          : [
              product.image_url ||
              product.image ||
              "/logo.jpeg",
            ],

      categorySlug:
        product.categories?.slug ||
        product.categorySlug ||
        product.category_slug ||
        "",

      categoryName:
        product.categories?.name ||
        product.categoryName ||
        product.category_name ||
        "",

      oldPrice:
        product.old_price ??
        product.oldPrice ??
        null,

      featured: Boolean(product.featured),
      is_new_arrival: Boolean(product.is_new_arrival),
      is_best_seller: Boolean(product.is_best_seller),

      rating: Number(product.rating) || 0,
      reviewCount: Number(
        product.review_count ?? product.reviewCount
      ) || 0,
    }));
  }, [products]);

  // AVAILABLE SIZE OPTIONS

  const availableSizes = useMemo(() => {
    const labels = normalizedProducts.flatMap((product) =>
      getProductVariants(product).map(getVariantLabel)
    );

    return [...new Set(labels)].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [normalizedProducts]);

  // PRICE BOUNDARIES

  const priceBounds = useMemo(() => {
    const prices = normalizedProducts
      .map(getProductPrice)
      .filter((price) => Number.isFinite(price) && price > 0);

    if (!prices.length) {
      return { min: 0, max: 1000 };
    }

    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, [normalizedProducts]);

  // ACTIVE FILTER COUNT

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (priceMin !== "" ? 1 : 0) +
    (priceMax !== "" ? 1 : 0) +
    selectedSizes.length +
    (availability !== "all" ? 1 : 0);

  // FILTER AND SORT

  const filteredProducts = useMemo(() => {
    let result = [...normalizedProducts];

    if (activeSection) {
      result = result.filter(
        (product) => product[activeSection.field] === true
      );
    }

    result = result.filter((product) => {
      const variants = getProductVariants(product);

      const candidates = variants.length
        ? variants
        : [null];

      const matchingVariants = candidates.filter((variant) => {
        const label = variant ? getVariantLabel(variant) : product.unit || "Standard";
        const price = variant
          ? getVariantPrice(variant, product)
          : Number(product.price) || 0;

        const stock = variant
          ? getVariantStock(variant, product)
          : getVariantStock({}, product);

        if (
          selectedSizes.length &&
          !selectedSizes.includes(label)
        ) {
          return false;
        }

        if (priceMin !== "" && price < Number(priceMin)) {
          return false;
        }

        if (priceMax !== "" && price > Number(priceMax)) {
          return false;
        }

        if (availability === "in-stock" && stock !== null && stock <= 0) {
          return false;
        }

        if (availability === "out-of-stock" && (stock === null || stock > 0)) {
          return false;
        }

        return true;
      });

      return matchingVariants.length > 0;
    });

    if (sortBy === "price-low") {
      result.sort(
        (a, b) => getProductPrice(a) - getProductPrice(b)
      );
    }

    if (sortBy === "price-high") {
      result.sort(
        (a, b) => getProductPrice(b) - getProductPrice(a)
      );
    }

    if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    if (sortBy === "popular") {
      result.sort(
        (a, b) =>
          b.reviewCount - a.reviewCount ||
          b.rating - a.rating
      );
    }

    if (sortBy === "newest") {
      result.sort(
        (a, b) =>
          Number(b.is_new_arrival) -
          Number(a.is_new_arrival)
      );
    }

    if (sortBy === "featured") {
      result.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          b.rating - a.rating
      );
    }

    return result;
  }, [
    normalizedProducts,
    activeSection,
    selectedSizes,
    priceMin,
    priceMax,
    availability,
    sortBy,
  ]);

  // CATEGORY NAVIGATION

  const handleCategoryChange = (categorySlug) => {
    const params = new URLSearchParams(searchParams.toString());

    if (categorySlug === "all") {
      params.delete("category");
    } else {
      params.set("category", categorySlug);
    }

    const nextQuery = params.toString();

    router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname);
  };

  // SIZE SELECTION

  const toggleSize = (size) => {
    setSelectedSizes((current) =>
      current.includes(size)
        ? current.filter((item) => item !== size)
        : [...current, size]
    );
  };

  // CLEAR FILTERS

  const clearFilters = () => {
    setSortBy("featured");
    setPriceMin("");
    setPriceMax("");
    setSelectedSizes([]);
    setAvailability("all");
    setMobileFiltersOpen(false);

    const params = new URLSearchParams();

    if (sectionFromUrl) {
      params.set("section", sectionFromUrl);
    }

    if (searchFromUrl.trim()) {
      params.set("search", searchFromUrl.trim());
    }

    const nextQuery = params.toString();

    router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname);
  };

  // RETRY

  const handleRetry = async () => {
    try {
      await fetchProducts(
        queryString ? `?${queryString}` : ""
      );
    } catch (requestError) {
      console.error("Retry failed:", requestError);
    }
  };

  // FILTER PANEL CONTENT

  const renderFilterContent = () => (
    <>
      <div className="shop-filter-section">
        <div className="shop-filter-section-heading">
          <h3>Categories</h3>
        </div>

        <div className="shop-filter-options">
          <label className="shop-filter-option">
            <input
              type="radio"
              name="product-category"
              checked={selectedCategory === "all"}
              onChange={() => handleCategoryChange("all")}
            />
            <span>All Products</span>
          </label>

          {availableCategories.map((category) => (
            <label
              className="shop-filter-option"
              key={category.id ?? category.slug}
            >
              <input
                type="radio"
                name="product-category"
                checked={selectedCategory === category.slug}
                onChange={() =>
                  handleCategoryChange(category.slug)
                }
              />
              <span>{category.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="shop-filter-divider" />

      <div className="shop-filter-section">
        <div className="shop-filter-section-heading">
          <h3>Price Range</h3>
          <span>₹</span>
        </div>

        <div className="shop-price-inputs">
          <label>
            <span>Min</span>
            <input
              type="number"
              min="0"
              placeholder={String(priceBounds.min)}
              value={priceMin}
              onChange={(event) => setPriceMin(event.target.value)}
            />
          </label>

          <span className="shop-price-separator">—</span>

          <label>
            <span>Max</span>
            <input
              type="number"
              min="0"
              placeholder={String(priceBounds.max)}
              value={priceMax}
              onChange={(event) => setPriceMax(event.target.value)}
            />
          </label>
        </div>

        <p className="shop-filter-hint">
          Available prices: ₹{priceBounds.min} – ₹{priceBounds.max}
        </p>
      </div>

      <div className="shop-filter-divider" />

      <div className="shop-filter-section">
        <div className="shop-filter-section-heading">
          <h3>Size / Quantity</h3>
        </div>

        {availableSizes.length ? (
          <div className="shop-size-options">
            {availableSizes.map((size) => (
              <label
                className={`shop-size-option ${
                  selectedSizes.includes(size) ? "is-selected" : ""
                }`}
                key={size}
              >
                <input
                  type="checkbox"
                  checked={selectedSizes.includes(size)}
                  onChange={() => toggleSize(size)}
                />
                <span>{size}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className="shop-filter-hint">
            No size options are available.
          </p>
        )}
      </div>

      <div className="shop-filter-divider" />

      <div className="shop-filter-section">
        <div className="shop-filter-section-heading">
          <h3>Availability</h3>
        </div>

        <div className="shop-filter-options">
          <label className="shop-filter-option">
            <input
              type="radio"
              name="product-availability"
              checked={availability === "all"}
              onChange={() => setAvailability("all")}
            />
            <span>All Products</span>
          </label>

          <label className="shop-filter-option">
            <input
              type="radio"
              name="product-availability"
              checked={availability === "in-stock"}
              onChange={() => setAvailability("in-stock")}
            />
            <span>In Stock</span>
          </label>

          <label className="shop-filter-option">
            <input
              type="radio"
              name="product-availability"
              checked={availability === "out-of-stock"}
              onChange={() => setAvailability("out-of-stock")}
            />
            <span>Out of Stock</span>
          </label>
        </div>
      </div>
    </>
  );

  return (
    <main className="products-page">
      <section className="products-container">


<div className="products-toolbar shop-combined-toolbar">
  <div className="products-filter-heading">
    <div>
      <span className="filter-heading-eyebrow">
        {activeSection?.eyebrow || "OUR COLLECTION"}
      </span>

      <h3>{activeSection?.title || "All Products"}</h3>

      <span className="result-count" aria-live="polite">
        {loading
          ? "Loading products..."
          : `${filteredProducts.length} products`}
      </span>
    </div>
  </div>

  <div className="shop-results-toolbar">
    <div className="shop-results-left">
      <button
        type="button"
        className="shop-mobile-filter-button"
        onClick={() => setMobileFiltersOpen(true)}
        aria-expanded={mobileFiltersOpen}
      >
        <span aria-hidden="true">☷</span>
        Filters
        {activeFilterCount > 0 && (
          <span className="shop-filter-count">
            {activeFilterCount}
          </span>
        )}
      </button>

      <span className="shop-results-label">
        Showing <strong>{filteredProducts.length}</strong> products
      </span>
    </div>

    <label className="shop-sort-control">
      <span>Sort by</span>
      <select
        value={sortBy}
        onChange={(event) => setSortBy(event.target.value)}
        aria-label="Sort products"
      >
        <option value="featured">Recommended</option>
        <option value="popular">Popularity</option>
        <option value="newest">New Arrivals</option>
        <option value="price-low">Price: Low to High</option>
        <option value="price-high">Price: High to Low</option>
        <option value="rating">Customer Rating</option>
      </select>
    </label>
  </div>
</div>


        {/* <div className="shop-results-toolbar">
          <div className="shop-results-left">
            <button
              type="button"
              className="shop-mobile-filter-button"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <span aria-hidden="true">☷</span>
              Filters
              {activeFilterCount > 0 && (
                <span className="shop-filter-count">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <span className="shop-results-label">
              Showing <strong>{filteredProducts.length}</strong> products
            </span>
          </div>

          <label className="shop-sort-control">
            <span>Sort by</span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Recommended</option>
              <option value="popular">Popularity</option>
              <option value="newest">New Arrivals</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
            </select>
          </label>
        </div> */}

        {activeFilterCount > 0 && (
          <div className="shop-active-filters">
            <span>Active filters:</span>

            {selectedCategory !== "all" && (
              <button
                type="button"
                onClick={() => handleCategoryChange("all")}
              >
                {availableCategories.find(
                  (category) => category.slug === selectedCategory
                )?.name || selectedCategory}
                <span>×</span>
              </button>
            )}

            {priceMin !== "" && (
              <button
                type="button"
                onClick={() => setPriceMin("")}
              >
                Min ₹{priceMin} <span>×</span>
              </button>
            )}

            {priceMax !== "" && (
              <button
                type="button"
                onClick={() => setPriceMax("")}
              >
                Max ₹{priceMax} <span>×</span>
              </button>
            )}

            {selectedSizes.map((size) => (
              <button
                type="button"
                key={size}
                onClick={() => toggleSize(size)}
              >
                {size} <span>×</span>
              </button>
            ))}

            {availability !== "all" && (
              <button
                type="button"
                onClick={() => setAvailability("all")}
              >
                {availability === "in-stock" ? "In Stock" : "Out of Stock"}
                <span>×</span>
              </button>
            )}

            <button
              type="button"
              className="shop-clear-all"
              onClick={clearFilters}
            >
              Clear all
            </button>
          </div>
        )}

        <div className="shop-products-layout">
          <aside className="shop-filter-sidebar">
            <div className="shop-filter-header">
              <h2>Filters</h2>
              <button type="button" onClick={clearFilters}>
                Clear all
              </button>
            </div>

            {renderFilterContent()}
          </aside>

          <div className="shop-products-main">
            {error && (
              <div className="products-error" role="alert">
                <div className="products-error-icon">!</div>

                <div>
                  <h3>Unable to load products</h3>
                  <p>
                    Something went wrong while fetching the products.
                    Please try again.
                  </p>

                  <button
                    type="button"
                    onClick={handleRetry}
                    disabled={loading}
                  >
                    {loading ? "Please wait..." : "Try Again"}
                  </button>
                </div>
              </div>
            )}

            {(!error || filteredProducts.length > 0) && (
              <ProductGrid
                products={filteredProducts}
                onAddToCart={addToCart}
                loading={loading}
                className="products-grid products-page-grid"
              />
            )}

            {!loading && !error && filteredProducts.length === 0 && (
              <div className="shop-no-results">
                <span aria-hidden="true">⌕</span>
                <h3>No products found</h3>
                <p>
                  Try changing your category, price range, size or
                  availability filters.
                </p>
                <button type="button" onClick={clearFilters}>
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>

        {mobileFiltersOpen && (
          <div
            className="shop-filter-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setMobileFiltersOpen(false);
              }
            }}
          >
            <aside
              className="shop-mobile-filter-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Product filters"
            >
              <div className="shop-filter-header">
                <h2>Filters</h2>

                <button
                  type="button"
                  className="shop-filter-close"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                >
                  ×
                </button>
              </div>

              {renderFilterContent()}

              <div className="shop-mobile-filter-footer">
                <button
                  type="button"
                  className="shop-mobile-clear"
                  onClick={clearFilters}
                >
                  Clear all
                </button>

                <button
                  type="button"
                  className="shop-mobile-apply"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Show {filteredProducts.length} products
                </button>
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="products-page-loading">
          <span className="products-loading-spinner" />
          <p>Preparing fresh products...</p>
        </div>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
