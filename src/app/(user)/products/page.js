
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
//     sortOptions.find(
//       (option) => option.value === sortBy
//     ) || sortOptions[0];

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

//   // Dynamic All Products button label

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
//               product.image ||
//               "/logo.jpeg",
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

//     // SECTION FILTER

//     if (activeSection) {
//       result = result.filter(
//         (product) => product[activeSection.field] === true
//       );
//     }

//     // SORT PRODUCTS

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

//         {/* =================================
//             CATEGORY FILTER TOOLBAR
//         ================================= */}

//         <div className="products-toolbar">

//           {/* TOOLBAR HEADING + PRODUCT COUNT */}

//           <div className="products-filter-heading">

//             <div>
//               <span className="filter-heading-eyebrow">
//                 {activeSection?.eyebrow || "EXPLORE OUR COLLECTION"}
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

//           {/* =================================
//               CATEGORY FILTERS + SORTING
//           ================================= */}

//           <div className="products-filter-row">

//             {/* CATEGORY TABS */}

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

//                   {/* SORT ICON */}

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

//                   <span>
//                     {selectedSort.label}
//                   </span>

//                   {/* DROPDOWN ARROW */}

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

//                 {/* SORT OPTIONS */}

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
//                         <span>
//                           {option.label}
//                         </span>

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

//         {/* =================================
//             ERROR MESSAGE
//         ================================= */}

//         {error && (
//           <div
//             className="products-error"
//             role="alert"
//           >
//             <div className="products-error-icon">
//               !
//             </div>

//             <div>
//               <h3>
//                 Unable to load products
//               </h3>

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

//         {/* =================================
//             PRODUCT GRID
//         ================================= */}

//         {(!error || filteredProducts.length > 0) && (
//           <ProductGrid
//             products={filteredProducts}
//             onAddToCart={addToCart}
//             loading={loading}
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

//           <p>
//             Preparing fresh products...
//           </p>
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

  // =========================================
  // SORTING STATE
  // =========================================

  const [sortBy, setSortBy] = useState("featured");
  const [sortOpen, setSortOpen] = useState(false);

  const sortOptions = [
    {
      value: "featured",
      label: "Featured Products",
    },
    {
      value: "price-low",
      label: "Price: Low to High",
    },
    {
      value: "price-high",
      label: "Price: High to Low",
    },
    {
      value: "rating",
      label: "Highest Rated",
    },
  ];

  const selectedSort =
    sortOptions.find((option) => option.value === sortBy) ||
    sortOptions[0];

  // =========================================
  // URL FILTERS
  // =========================================

  const categoryFromUrl = searchParams.get("category");
  const searchFromUrl = searchParams.get("search") || "";
  const sectionFromUrl = searchParams.get("section") || "";

  // =========================================
  // SECTION CONFIGURATION
  // =========================================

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

  const allProductsLabel = activeSection
    ? `All ${activeSection.title}`
    : "All Products";

  // =========================================
  // AVAILABLE CATEGORIES
  // =========================================

  const availableCategories = useMemo(
    () => (Array.isArray(apiCategories) ? apiCategories : []),
    [apiCategories]
  );

  const categories = useMemo(
    () => [
      {
        id: "all",
        name: allProductsLabel,
        slug: "all",
      },
      ...availableCategories,
    ],
    [availableCategories, allProductsLabel]
  );

  // =========================================
  // SELECTED CATEGORY
  // =========================================

  const validCategory =
    categoryFromUrl === "all" ||
    availableCategories.some(
      (category) => category.slug === categoryFromUrl
    );

  const selectedCategory =
    validCategory && categoryFromUrl
      ? categoryFromUrl
      : "all";

  // =========================================
  // API QUERY STRING
  // =========================================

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

  // =========================================
  // FETCH CATEGORIES
  // =========================================

  useEffect(() => {
    const loadCategories = async () => {
      try {
        await fetchCategories();
      } catch (requestError) {
        console.error(
          "Failed to load categories:",
          requestError
        );
      }
    };

    loadCategories();
  }, [fetchCategories]);

  // =========================================
  // FETCH PRODUCTS
  // =========================================

  useEffect(() => {
    const loadProducts = async () => {
      try {
        await fetchProducts(
          queryString ? `?${queryString}` : ""
        );
      } catch (requestError) {
        console.error(
          "Failed to load products:",
          requestError
        );
      }
    };

    loadProducts();
  }, [queryString, fetchProducts]);

  // =========================================
  // NORMALIZE PRODUCT DATA
  // =========================================

  const normalizedProducts = useMemo(() => {
    const productList = Array.isArray(products)
      ? products
      : [];

    return productList.map((product) => ({
      ...product,

      image:
        product.image_url ||
        product.image ||
        product.images?.[0] ||
        "/logo.jpeg",

      images:
        Array.isArray(product.images) &&
        product.images.length > 0
          ? product.images
          : [
              product.image_url ||
                product.image ||
                "/logo.jpeg",
            ],

      categorySlug:
        product.categories?.slug ||
        product.categorySlug ||
        "",

      categoryName:
        product.categories?.name ||
        product.categoryName ||
        "",

      oldPrice:
        product.old_price ??
        product.oldPrice ??
        null,

      featured: Boolean(product.featured),

      is_new_arrival: Boolean(product.is_new_arrival),

      is_best_seller: Boolean(product.is_best_seller),

      rating: Number(product.rating) || 0,

      reviewCount: Number(product.review_count) || 0,
    }));
  }, [products]);

  // =========================================
  // FILTER AND SORT PRODUCTS
  // =========================================

  const filteredProducts = useMemo(() => {
    let result = [...normalizedProducts];

    if (activeSection) {
      result = result.filter(
        (product) => product[activeSection.field] === true
      );
    }

    if (sortBy === "price-low") {
      result.sort(
        (first, second) =>
          Number(first.price) - Number(second.price)
      );
    }

    if (sortBy === "price-high") {
      result.sort(
        (first, second) =>
          Number(second.price) - Number(first.price)
      );
    }

    if (sortBy === "rating") {
      result.sort(
        (first, second) =>
          Number(second.rating) - Number(first.rating)
      );
    }

    if (sortBy === "featured") {
      result.sort(
        (first, second) =>
          Number(second.featured) -
            Number(first.featured) ||
          Number(second.rating) - Number(first.rating)
      );
    }

    return result;
  }, [normalizedProducts, sortBy, activeSection]);

  // =========================================
  // CHANGE CATEGORY
  // =========================================

  const handleCategoryChange = (categorySlug) => {
    const params = new URLSearchParams(
      searchParams.toString()
    );

    if (categorySlug === "all") {
      params.delete("category");
    } else {
      params.set("category", categorySlug);
    }

    const nextQuery = params.toString();

    router.push(
      nextQuery
        ? `${pathname}?${nextQuery}`
        : pathname
    );
  };

  // =========================================
  // CLEAR FILTERS
  // PRESERVE SELECTED SECTION
  // =========================================

  const clearFilters = () => {
    setSortBy("featured");
    setSortOpen(false);

    const params = new URLSearchParams();

    if (sectionFromUrl) {
      params.set("section", sectionFromUrl);
    }

    const nextQuery = params.toString();

    router.push(
      nextQuery
        ? `${pathname}?${nextQuery}`
        : pathname
    );
  };

  // =========================================
  // RETRY PRODUCT REQUEST
  // =========================================

  const handleRetry = async () => {
    try {
      await fetchProducts(
        queryString ? `?${queryString}` : ""
      );
    } catch (requestError) {
      console.error("Retry failed:", requestError);
    }
  };

  // =========================================
  // PAGE UI
  // =========================================

  return (
    <main className="products-page">
      <section className="products-container">

        {/* CATEGORY FILTER TOOLBAR */}

        <div className="products-toolbar">

          <div className="products-filter-heading">
            <div>
              <span className="filter-heading-eyebrow">
                {activeSection?.eyebrow ||
                  "EXPLORE OUR COLLECTION"}
              </span>

              <h3>
                {activeSection?.title || "Browse Categories"}
              </h3>
            </div>

            <span
              className="result-count"
              aria-live="polite"
            >
              {loading
                ? "Loading products..."
                : `${filteredProducts.length} products`}
            </span>
          </div>

          {/* CATEGORY FILTERS + SORTING */}

          <div className="products-filter-row">

            <div
              className="category-tabs"
              aria-label="Product categories"
            >
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={
                    selectedCategory === category.slug
                      ? "category-tab active"
                      : "category-tab"
                  }
                  onClick={() =>
                    handleCategoryChange(category.slug)
                  }
                  aria-pressed={
                    selectedCategory === category.slug
                  }
                >
                  {category.name}
                </button>
              ))}
            </div>

            {/* SORT DROPDOWN */}

            <div
              className="products-sort"
              onBlur={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget
                  )
                ) {
                  setSortOpen(false);
                }
              }}
            >
              <div className="products-sort-menu">

                <button
                  type="button"
                  className="products-sort-trigger"
                  onClick={() =>
                    setSortOpen((current) => !current)
                  }
                  aria-expanded={sortOpen}
                  aria-haspopup="listbox"
                  aria-label={`Sort by ${selectedSort.label}`}
                >
                  <svg
                    className="sort-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 4V20M8 4L4.5 7.5M8 4L11.5 7.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <path
                      d="M16 20V4M16 20L12.5 16.5M16 20L19.5 16.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <span>{selectedSort.label}</span>

                  <svg
                    className="sort-chevron"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m7 10 5 5 5-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {sortOpen && (
                  <div
                    className="products-sort-options"
                    role="listbox"
                    aria-label="Sort products"
                  >
                    {sortOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={
                          sortBy === option.value
                        }
                        className={
                          sortBy === option.value
                            ? "products-sort-option selected"
                            : "products-sort-option"
                        }
                        onClick={() => {
                          setSortBy(option.value);
                          setSortOpen(false);
                        }}
                      >
                        <span>{option.label}</span>

                        {sortBy === option.value && (
                          <span className="sort-check">
                            ✓
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CLEAR FILTERS */}

          {(selectedCategory !== "all" ||
            searchFromUrl) && (
            <div className="products-toolbar-actions">
              <button
                type="button"
                className="products-clear-filters"
                onClick={clearFilters}
              >
                <span>↺</span>
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div
            className="products-error"
            role="alert"
          >
            <div className="products-error-icon">
              !
            </div>

            <div>
              <h3>Unable to load products</h3>

              <p>
                Something went wrong while fetching
                the products. Please try again.
              </p>

              <button
                type="button"
                onClick={handleRetry}
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : "Try Again"}
              </button>
            </div>
          </div>
        )}

        {/* PRODUCT GRID */}

        {(!error || filteredProducts.length > 0) && (
          <ProductGrid
            products={filteredProducts}
            onAddToCart={addToCart}
            loading={loading}
            className="products-grid products-page-grid"
          />
        )}
      </section>
    </main>
  );
}

// =========================================
// MAIN PRODUCTS PAGE
// =========================================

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
