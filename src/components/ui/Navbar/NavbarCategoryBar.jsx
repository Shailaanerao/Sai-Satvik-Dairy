// // // // "use client";

// // // // import { Suspense, useEffect, useState } from "react";
// // // // import Image from "next/image";
// // // // import Link from "next/link";
// // // // import { usePathname, useSearchParams } from "next/navigation";

// // // // import { categoriesData } from "@/app/data/categoriesData";
// // // // import "./NavbarCategoryBar.css";

// // // // function CategoryBarContent({
// // // //   selectedCategory,
// // // //   isFallback = false,
// // // // }) {
// // // //   const pathname = usePathname();
// // // //   const [isScrolled, setIsScrolled] = useState(false);

// // // //   useEffect(() => {
// // // //     const handleScroll = () => {
// // // //       setIsScrolled(window.scrollY > 100);
// // // //     };

// // // //     handleScroll();

// // // //     window.addEventListener("scroll", handleScroll, {
// // // //       passive: true,
// // // //     });

// // // //     return () => {
// // // //       window.removeEventListener("scroll", handleScroll);
// // // //     };
// // // //   }, []);

// // // //   return (
// // // //     <section
// // // //       className={`navbar-category-container ${
// // // //         isScrolled ? "category-scrolled" : ""
// // // //       }`}
// // // //     >
// // // //       <div className="navbar-category-inner">
// // // //         <nav
// // // //           className="navbar-category-strip"
// // // //           aria-label="Shop by category"
// // // //         >
// // // //           {categoriesData.map((category) => {
// // // //             const isActive =
// // // //               !isFallback &&
// // // //               pathname === "/products" &&
// // // //               selectedCategory === category.slug;

// // // //             return (
// // // //               <Link
// // // //                 href={`/products?category=${category.slug}`}
// // // //                 className={`navbar-category-item ${
// // // //                   isActive ? "active" : ""
// // // //                 }`}
// // // //                 key={category.id}
// // // //                 aria-current={isActive ? "page" : undefined}
// // // //               >
// // // //                 <span className="navbar-category-image">
// // // //                   <Image
// // // //                     src={category.image || "/logo.jpeg"}
// // // //                     alt={category.name}
// // // //                     width={80}
// // // //                     height={80}
// // // //                     sizes="80px"
// // // //                   />
// // // //                 </span>

// // // //                 <span className="navbar-category-name">
// // // //                   {category.name}
// // // //                 </span>
// // // //               </Link>
// // // //             );
// // // //           })}
// // // //         </nav>
// // // //       </div>
// // // //     </section>
// // // //   );
// // // // }

// // // // function CategoryBarWithSearchParams() {
// // // //   const searchParams = useSearchParams();

// // // //   return (
// // // //     <CategoryBarContent
// // // //       selectedCategory={searchParams.get("category")}
// // // //     />
// // // //   );
// // // // }

// // // // export default function NavbarCategoryBar() {
// // // //   return (
// // // //     <Suspense
// // // //       fallback={
// // // //         <CategoryBarContent
// // // //           selectedCategory={null}
// // // //           isFallback={true}
// // // //         />
// // // //       }
// // // //     >
// // // //       <CategoryBarWithSearchParams />
// // // //     </Suspense>
// // // //   );
// // // // }


// // // "use client";

// // // import { Suspense } from "react";
// // // import Image from "next/image";
// // // import Link from "next/link";
// // // import { usePathname, useSearchParams } from "next/navigation";

// // // import { categoriesData } from "@/app/data/categoriesData";
// // // import "./NavbarCategoryBar.css";

// // // function CategoryBarContent({
// // //     selectedCategory,
// // //     isFallback = false,
// // // }) {
// // //     const pathname = usePathname();

// // //     return (
// // //         <section className="navbar-category-container">
// // //             <div className="navbar-category-inner">
// // //                 <nav
// // //                     className="navbar-category-strip"
// // //                     aria-label="Shop by category"
// // //                 >
// // //                     {categoriesData.map((category) => {
// // //                         const isActive =
// // //                             !isFallback &&
// // //                             pathname === "/products" &&
// // //                             selectedCategory === category.slug;

// // //                         return (
// // //                             <Link
// // //                                 href={`/products?category=${category.slug}`}
// // //                                 className={`navbar-category-item ${isActive ? "active" : ""
// // //                                     }`}
// // //                                 key={category.id}
// // //                                 aria-current={isActive ? "page" : undefined}
// // //                             >
// // //                                 <span className="navbar-category-image">
// // //                                     <Image
// // //                                         src={category.image || "/logo.jpeg"}
// // //                                         alt={category.name}
// // //                                         width={80}
// // //                                         height={80}
// // //                                         sizes="(max-width: 680px) 50px, 58px"
// // //                                     />
// // //                                 </span>

// // //                                 <span className="navbar-category-name">
// // //                                     {category.name}
// // //                                 </span>
// // //                             </Link>
// // //                         );
// // //                     })}
// // //                 </nav>
// // //             </div>
// // //         </section>
// // //     );
// // // }

// // // function CategoryBarWithSearchParams() {
// // //     const searchParams = useSearchParams();

// // //     return (
// // //         <CategoryBarContent
// // //             selectedCategory={searchParams.get("category")}
// // //         />
// // //     );
// // // }

// // // export default function NavbarCategoryBar() {
// // //     return (
// // //         <Suspense
// // //             fallback={
// // //                 <CategoryBarContent
// // //                     selectedCategory={null}
// // //                     isFallback={true}
// // //                 />
// // //             }
// // //         >
// // //             <CategoryBarWithSearchParams />
// // //         </Suspense>
// // //     );
// // // }


// // "use client";

// // import { Suspense, useEffect } from "react";
// // import Image from "next/image";
// // import Link from "next/link";
// // import { usePathname, useSearchParams } from "next/navigation";

// // import useProducts from "@/hooks/useProducts";

// // import "./NavbarCategoryBar.css";

// // function CategoryBarContent({
// //   categories,
// //   selectedCategory,
// //   isFallback = false,
// // }) {
// //   const pathname = usePathname();

// //   if (!categories.length) {
// //     return null;
// //   }

// //   return (
// //     <section className="navbar-category-container">
// //       <div className="navbar-category-inner">
// //         <nav
// //           className="navbar-category-strip"
// //           aria-label="Shop by category"
// //           style={{
// //             "--category-count": categories.length,
// //           }}
// //         >
// //           {categories.map((category) => {
// //             const categorySlug =
// //               category.slug ||
// //               category.name
// //                 ?.toLowerCase()
// //                 .trim()
// //                 .replace(/[^a-z0-9]+/g, "-")
// //                 .replace(/^-|-$/g, "");

// //             const imageUrl =
// //               category.image_url ||
// //               category.image ||
// //               null;

// //             const isActive =
// //               !isFallback &&
// //               pathname === "/products" &&
// //               selectedCategory === categorySlug;

// //             return (
// //               <Link
// //                 href={`/products?category=${encodeURIComponent(
// //                   categorySlug
// //                 )}`}
// //                 className={`navbar-category-item ${
// //                   isActive ? "active" : ""
// //                 }`}
// //                 key={category.id}
// //                 aria-current={
// //                   isActive ? "page" : undefined
// //                 }
// //                 title={category.name}
// //               >
// //                 <span className="navbar-category-image">
// //                   {imageUrl ? (
// //                     <Image
// //                       src={imageUrl}
// //                       alt={category.name}
// //                       width={64}
// //                       height={64}
// //                       sizes="(max-width: 600px) 44px, 56px"
// //                       unoptimized
// //                     />
// //                   ) : (
// //                     <span className="navbar-category-placeholder">
// //                       {category.name?.charAt(0) || "S"}
// //                     </span>
// //                   )}
// //                 </span>

// //                 <span className="navbar-category-name">
// //                   {category.name}
// //                 </span>
// //               </Link>
// //             );
// //           })}
// //         </nav>
// //       </div>
// //     </section>
// //   );
// // }

// // function CategoryBarWithSearchParams({
// //   categories,
// // }) {
// //   const searchParams = useSearchParams();

// //   return (
// //     <CategoryBarContent
// //       categories={categories}
// //       selectedCategory={searchParams.get("category")}
// //     />
// //   );
// // }

// // export default function NavbarCategoryBar() {
// //   const { categories, fetchCategories } = useProducts();

// //   useEffect(() => {
// //     let isMounted = true;

// //     const loadCategories = async () => {
// //       try {
// //         await fetchCategories();
// //       } catch (error) {
// //         if (isMounted) {
// //           console.error(
// //             "Failed to load navbar categories:",
// //             error
// //           );
// //         }
// //       }
// //     };

// //     loadCategories();

// //     return () => {
// //       isMounted = false;
// //     };
// //   }, [fetchCategories]);

// //   return (
// //     <Suspense
// //       fallback={
// //         <CategoryBarContent
// //           categories={categories}
// //           selectedCategory={null}
// //           isFallback={true}
// //         />
// //       }
// //     >
// //       <CategoryBarWithSearchParams
// //         categories={categories}
// //       />
// //     </Suspense>
// //   );
// // }



// "use client";

// import {
//   Suspense,
//   useCallback,
//   useEffect,
//   useRef,
//   useState,
// } from "react";

// import Image from "next/image";
// import Link from "next/link";

// import {
//   usePathname,
//   useSearchParams,
// } from "next/navigation";

// import useProducts from "@/hooks/useProducts";

// import "./NavbarCategoryBar.css";

// function CategoryBarContent({
//   categories,
//   selectedCategory,
//   isFallback = false,
// }) {
//   const pathname = usePathname();

//   const stripRef = useRef(null);

//   const [isScrolled, setIsScrolled] = useState(false);
//   const [canScrollLeft, setCanScrollLeft] = useState(false);
//   const [canScrollRight, setCanScrollRight] = useState(false);
//   const [hasOverflow, setHasOverflow] = useState(false);

//   // Detect page scrolling.
//   useEffect(() => {
//     const handleScroll = () => {
//       setIsScrolled(window.scrollY > 100);
//     };

//     handleScroll();

//     window.addEventListener("scroll", handleScroll, {
//       passive: true,
//     });

//     return () => {
//       window.removeEventListener("scroll", handleScroll);
//     };
//   }, []);

//   // Update horizontal scroll button states.
//   const updateScrollState = useCallback(() => {
//     const strip = stripRef.current;

//     if (!strip) return;

//     const maxScroll =
//       strip.scrollWidth - strip.clientWidth;

//     setHasOverflow(maxScroll > 2);

//     setCanScrollLeft(strip.scrollLeft > 2);

//     setCanScrollRight(
//       strip.scrollLeft < maxScroll - 2
//     );
//   }, []);

//   useEffect(() => {
//     const strip = stripRef.current;

//     if (!strip) return;

//     updateScrollState();

//     strip.addEventListener(
//       "scroll",
//       updateScrollState,
//       { passive: true }
//     );

//     window.addEventListener(
//       "resize",
//       updateScrollState
//     );

//     return () => {
//       strip.removeEventListener(
//         "scroll",
//         updateScrollState
//       );

//       window.removeEventListener(
//         "resize",
//         updateScrollState
//       );
//     };
//   }, [categories, updateScrollState]);

//   // Scroll left or right.
//   const scrollCategories = (direction) => {
//     const strip = stripRef.current;

//     if (!strip) return;

//     strip.scrollBy({
//       left: direction * Math.max(
//         strip.clientWidth * 0.65,
//         220
//       ),
//       behavior: "smooth",
//     });
//   };

//   const isAllProductsActive =
//     !isFallback &&
//     pathname === "/products" &&
//     !selectedCategory;

//   return (
//     <section
//       className={`navbar-category-container ${
//         isScrolled ? "category-scrolled" : ""
//       } ${
//         hasOverflow ? "has-category-overflow" : ""
//       }`}
//     >
//       <div className="navbar-category-inner">

//         <nav
//           ref={stripRef}
//           className="navbar-category-strip"
//           aria-label="Shop by category"
//         >
//           {/* All Products */}
//           <Link
//             href="/products"
//             className={`navbar-category-item ${
//               isAllProductsActive ? "active" : ""
//             }`}
//             aria-current={
//               isAllProductsActive ? "page" : undefined
//             }
//           >
//             <span className="navbar-category-image category-all-image">
//               <span aria-hidden="true">✦</span>
//             </span>

//             <span className="navbar-category-name">
//               All Products
//             </span>
//           </Link>

//           {/* Categories from backend database */}
//           {categories.map((category) => {
//             const categorySlug = category.slug;

//             const isActive =
//               !isFallback &&
//               pathname === "/products" &&
//               selectedCategory === categorySlug;

//             return (
//               <Link
//                 href={`/products?category=${encodeURIComponent(
//                   categorySlug
//                 )}`}
//                 className={`navbar-category-item ${
//                   isActive ? "active" : ""
//                 }`}
//                 key={category.id}
//                 aria-current={
//                   isActive ? "page" : undefined
//                 }
//               >
//                 <span className="navbar-category-image">
//                   {category.image_url ? (
//                     <Image
//                       src={category.image_url}
//                       alt={category.name}
//                       width={80}
//                       height={80}
//                       sizes="65px"
//                       unoptimized
//                     />
//                   ) : (
//                     <span className="category-image-placeholder">
//                       {category.name?.charAt(0)?.toUpperCase()}
//                     </span>
//                   )}
//                 </span>

//                 <span className="navbar-category-name">
//                   {category.name}
//                 </span>
//               </Link>
//             );
//           })}
//         </nav>

//         {/* Left scroll arrow */}
//         {hasOverflow && (
//           <button
//             type="button"
//             className={`category-scroll-arrow category-scroll-left ${
//               canScrollLeft ? "visible" : "disabled"
//             }`}
//             onClick={() => scrollCategories(-1)}
//             disabled={!canScrollLeft}
//             aria-label="Scroll categories left"
//           >
//             <span aria-hidden="true">‹</span>
//           </button>
//         )}

//         {/* Right scroll arrow */}
//         {hasOverflow && (
//           <button
//             type="button"
//             className={`category-scroll-arrow category-scroll-right ${
//               canScrollRight ? "visible" : "disabled"
//             }`}
//             onClick={() => scrollCategories(1)}
//             disabled={!canScrollRight}
//             aria-label="Scroll categories right"
//           >
//             <span aria-hidden="true">›</span>
//           </button>
//         )}

//       </div>
//     </section>
//   );
// }

// function CategoryBarWithSearchParams({
//   categories,
// }) {
//   const searchParams = useSearchParams();

//   return (
//     <CategoryBarContent
//       categories={categories}
//       selectedCategory={searchParams.get("category")}
//     />
//   );
// }

// export default function NavbarCategoryBar() {
//   const {
//     categories,
//     fetchCategories,
//   } = useProducts();

//   // Load categories directly from the backend.
//   useEffect(() => {
//     fetchCategories().catch((error) => {
//       console.error(
//         "Failed to load navbar categories:",
//         error
//       );
//     });
//   }, [fetchCategories]);

//   return (
//     <Suspense
//       fallback={
//         <CategoryBarContent
//           categories={categories}
//           selectedCategory={null}
//           isFallback={true}
//         />
//       }
//     >
//       <CategoryBarWithSearchParams
//         categories={categories}
//       />
//     </Suspense>
//   );
// }



"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import Image from "next/image";
import Link from "next/link";

import {
  usePathname,
  useSearchParams,
} from "next/navigation";

import useProducts from "@/hooks/useProducts";

import "./NavbarCategoryBar.css";

function CategoryBarContent({
  categories,
  selectedCategory,
  isFallback = false,
}) {
  const pathname = usePathname();
  const stripRef = useRef(null);

  const isScrolledRef = useRef(false);

  const [isScrolled, setIsScrolled] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  // Stable scroll state: enter at 120px, exit at 70px.
  // This prevents repeated switching near the threshold.
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;

      if (
        !isScrolledRef.current &&
        scrollPosition >= 120
      ) {
        isScrolledRef.current = true;
        setIsScrolled(true);
      } else if (
        isScrolledRef.current &&
        scrollPosition <= 70
      ) {
        isScrolledRef.current = false;
        setIsScrolled(false);
      }
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Update arrow visibility only when values actually change.
  const updateScrollState = useCallback(() => {
    const strip = stripRef.current;

    if (!strip) return;

    const maxScroll = Math.max(
      0,
      strip.scrollWidth - strip.clientWidth
    );

    const nextOverflow = maxScroll > 2;
    const nextLeft = strip.scrollLeft > 2;
    const nextRight =
      strip.scrollLeft < maxScroll - 2;

    setHasOverflow((previous) =>
      previous === nextOverflow ? previous : nextOverflow
    );

    setCanScrollLeft((previous) =>
      previous === nextLeft ? previous : nextLeft
    );

    setCanScrollRight((previous) =>
      previous === nextRight ? previous : nextRight
    );
  }, []);

  useEffect(() => {
    const strip = stripRef.current;

    if (!strip) return;

    updateScrollState();

    const resizeObserver = new ResizeObserver(() => {
      updateScrollState();
    });

    resizeObserver.observe(strip);

    strip.addEventListener(
      "scroll",
      updateScrollState,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      updateScrollState
    );

    return () => {
      resizeObserver.disconnect();

      strip.removeEventListener(
        "scroll",
        updateScrollState
      );

      window.removeEventListener(
        "resize",
        updateScrollState
      );
    };
  }, [categories, updateScrollState]);

  const scrollCategories = (direction) => {
    const strip = stripRef.current;

    if (!strip) return;

    strip.scrollBy({
      left: direction * Math.max(
        strip.clientWidth * 0.65,
        220
      ),
      behavior: "smooth",
    });
  };

  return (
    <section
      className={`navbar-category-container ${
        isScrolled ? "category-scrolled" : ""
      }`}
    >
      <div className="navbar-category-inner">

        <nav
          ref={stripRef}
          className="navbar-category-strip"
          aria-label="Shop by category"
        >
          {categories.map((category) => {
            const isActive =
              !isFallback &&
              pathname === "/products" &&
              selectedCategory === category.slug;

            return (
              <Link
                href={`/products?category=${encodeURIComponent(
                  category.slug
                )}`}
                className={`navbar-category-item ${
                  isActive ? "active" : ""
                }`}
                key={category.id}
                aria-current={
                  isActive ? "page" : undefined
                }
              >
                <span className="navbar-category-image">
                  {category.image_url ? (
                    <Image
                      src={category.image_url}
                      alt={category.name}
                      width={80}
                      height={80}
                      sizes="65px"
                      unoptimized
                    />
                  ) : (
                    <span className="category-image-placeholder">
                      {category.name?.charAt(0)?.toUpperCase()}
                    </span>
                  )}
                </span>

                <span className="navbar-category-name">
                  {category.name}
                </span>
              </Link>
            );
          })}
        </nav>

        {hasOverflow && (
          <>
            <button
              type="button"
              className={`category-scroll-arrow category-scroll-left ${
                canScrollLeft ? "visible" : ""
              }`}
              onClick={() => scrollCategories(-1)}
              disabled={!canScrollLeft}
              aria-label="Scroll categories left"
            >
              ‹
            </button>

            <button
              type="button"
              className={`category-scroll-arrow category-scroll-right ${
                canScrollRight ? "visible" : ""
              }`}
              onClick={() => scrollCategories(1)}
              disabled={!canScrollRight}
              aria-label="Scroll categories right"
            >
              ›
            </button>
          </>
        )}

      </div>
    </section>
  );
}

function CategoryBarWithSearchParams({ categories }) {
  const searchParams = useSearchParams();

  return (
    <CategoryBarContent
      categories={categories}
      selectedCategory={searchParams.get("category")}
    />
  );
}

export default function NavbarCategoryBar() {
  const {
    categories,
    fetchCategories,
  } = useProducts();

  useEffect(() => {
    fetchCategories().catch((error) => {
      console.error(
        "Failed to load navbar categories:",
        error
      );
    });
  }, [fetchCategories]);

  return (
    <Suspense
      fallback={
        <CategoryBarContent
          categories={categories}
          selectedCategory={null}
          isFallback={true}
        />
      }
    >
      <CategoryBarWithSearchParams
        categories={categories}
      />
    </Suspense>
  );
}
