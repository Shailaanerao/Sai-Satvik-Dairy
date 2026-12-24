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

//   const isScrolledRef = useRef(false);

//   const [isScrolled, setIsScrolled] = useState(false);
//   const [canScrollLeft, setCanScrollLeft] = useState(false);
//   const [canScrollRight, setCanScrollRight] = useState(false);
//   const [hasOverflow, setHasOverflow] = useState(false);

//   // Stable scroll state: enter at 120px, exit at 70px.
//   // This prevents repeated switching near the threshold.
//    // Stable scroll state with wider hysteresis.
//   // The wider gap prevents flickering while the bar collapses.
//   // Stable category bar state — prevent flickering
//   // Stable scroll state — respond only to actual user scroll direction
//   useEffect(() => {
//     const ENTER_THRESHOLD = 180;
//     const EXIT_THRESHOLD = 80;

//     let ticking = false;
//     let compact = window.scrollY >= ENTER_THRESHOLD;

//     const userDirectionRef = { current: 0 };
//     let previousTouchY = null;

//     isScrolledRef.current = compact;
//     setIsScrolled(compact);

//     // Detect genuine user scroll direction
//     const handleWheel = (event) => {
//       if (event.deltaY > 0) {
//         userDirectionRef.current = 1;
//       } else if (event.deltaY < 0) {
//         userDirectionRef.current = -1;
//       }
//     };

//     const handleTouchStart = (event) => {
//       previousTouchY = event.touches[0].clientY;
//     };

//     const handleTouchMove = (event) => {
//       if (previousTouchY === null) return;

//       const currentTouchY = event.touches[0].clientY;

//       userDirectionRef.current =
//         currentTouchY < previousTouchY ? 1 : -1;

//       previousTouchY = currentTouchY;
//     };

//     const handleTouchEnd = () => {
//       previousTouchY = null;
//     };

//     const handleKeyDown = (event) => {
//       if (
//         ["ArrowDown", "PageDown", "End"].includes(event.key)
//       ) {
//         userDirectionRef.current = 1;
//       } else if (
//         ["ArrowUp", "PageUp", "Home"].includes(event.key)
//       ) {
//         userDirectionRef.current = -1;
//       }
//     };

//     const handleScroll = () => {
//       if (ticking) return;

//       ticking = true;

//       window.requestAnimationFrame(() => {
//         const currentY = window.scrollY;
//         const direction = userDirectionRef.current;

//         let nextCompact = compact;

//         // Collapse only when the user scrolls down
//         if (
//           !compact &&
//           direction === 1 &&
//           currentY >= ENTER_THRESHOLD
//         ) {
//           nextCompact = true;
//         }

//         // Expand only when the user scrolls up near the top
//         if (
//           compact &&
//           direction === -1 &&
//           currentY <= EXIT_THRESHOLD
//         ) {
//           nextCompact = false;
//         }

//         if (nextCompact !== compact) {
//           compact = nextCompact;
//           isScrolledRef.current = compact;
//           setIsScrolled(compact);
//         }

//         ticking = false;
//       });
//     };

//     window.addEventListener("wheel", handleWheel, {
//       passive: true,
//     });

//     window.addEventListener("touchstart", handleTouchStart, {
//       passive: true,
//     });

//     window.addEventListener("touchmove", handleTouchMove, {
//       passive: true,
//     });

//     window.addEventListener("touchend", handleTouchEnd);

//     window.addEventListener("keydown", handleKeyDown);

//     window.addEventListener("scroll", handleScroll, {
//       passive: true,
//     });

//     return () => {
//       window.removeEventListener("wheel", handleWheel);
//       window.removeEventListener("touchstart", handleTouchStart);
//       window.removeEventListener("touchmove", handleTouchMove);
//       window.removeEventListener("touchend", handleTouchEnd);
//       window.removeEventListener("keydown", handleKeyDown);
//       window.removeEventListener("scroll", handleScroll);
//     };
//   }, []);



//   // Update arrow visibility only when values actually change.
//   const updateScrollState = useCallback(() => {
//     const strip = stripRef.current;

//     if (!strip) return;

//     const maxScroll = Math.max(
//       0,
//       strip.scrollWidth - strip.clientWidth
//     );

//     const nextOverflow = maxScroll > 2;
//     const nextLeft = strip.scrollLeft > 2;
//     const nextRight =
//       strip.scrollLeft < maxScroll - 2;

//     setHasOverflow((previous) =>
//       previous === nextOverflow ? previous : nextOverflow
//     );

//     setCanScrollLeft((previous) =>
//       previous === nextLeft ? previous : nextLeft
//     );

//     setCanScrollRight((previous) =>
//       previous === nextRight ? previous : nextRight
//     );
//   }, []);

//   useEffect(() => {
//     const strip = stripRef.current;

//     if (!strip) return;

//     updateScrollState();

//     const resizeObserver = new ResizeObserver(() => {
//       updateScrollState();
//     });

//     resizeObserver.observe(strip);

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
//       resizeObserver.disconnect();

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

//   return (
//     <section
//       className={`navbar-category-container ${
//         isScrolled ? "category-scrolled" : ""
//       }`}
//     >
//       <div className="navbar-category-inner">

//         <nav
//           ref={stripRef}
//           className="navbar-category-strip"
//           aria-label="Shop by category"
//         >
//           {categories.map((category) => {
//             const isActive =
//               !isFallback &&
//               pathname === "/products" &&
//               selectedCategory === category.slug;

//             return (
//               <Link
//                 href={`/products?category=${encodeURIComponent(
//                   category.slug
//                 )}`}
//                 className={`navbar-category-item ${
//                   isActive ? "active" : ""
//                 }`}
//                 key={category.id}
//                 aria-current={
//                   isActive ? "page" : undefined
//                 }
//               >
//                 {/* <span className="navbar-category-image">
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
//                 </span> */}
//                 <span className="navbar-category-image">
//   <span
//     className="navbar-category-arch"
//     aria-hidden="true"
//   />

//   {category.image_url ? (
//     <span className="navbar-category-cutout">
//       <Image
//         src={category.image_url}
//         alt={category.name}
//         width={80}
//         height={80}
//         sizes="65px"
//         unoptimized
//       />
//     </span>
//   ) : (
//     <span className="category-image-placeholder">
//       {category.name?.charAt(0)?.toUpperCase()}
//     </span>
//   )}
// </span>

//                 <span className="navbar-category-name">
//                   {category.name}
//                 </span>
//               </Link>
//             );
//           })}
//         </nav>

//         {hasOverflow && (
//           <>
//             <button
//               type="button"
//               className={`category-scroll-arrow category-scroll-left ${
//                 canScrollLeft ? "visible" : ""
//               }`}
//               onClick={() => scrollCategories(-1)}
//               disabled={!canScrollLeft}
//               aria-label="Scroll categories left"
//             >
//               ‹
//             </button>

//             <button
//               type="button"
//               className={`category-scroll-arrow category-scroll-right ${
//                 canScrollRight ? "visible" : ""
//               }`}
//               onClick={() => scrollCategories(1)}
//               disabled={!canScrollRight}
//               aria-label="Scroll categories right"
//             >
//               ›
//             </button>
//           </>
//         )}

//       </div>
//     </section>
//   );
// }

// function CategoryBarWithSearchParams({ categories }) {
//   const searchParams = useSearchParams();

//   return (
//     <CategoryBarContent
//       categories={categories}
//       selectedCategory={searchParams.get("category")}
//     />
//   );
// }

// // export default function NavbarCategoryBar() {
// //   const {
// //     categories,
// //     fetchCategories,
// //   } = useProducts();

// //   useEffect(() => {
// //     fetchCategories().catch((error) => {
// //       console.error(
// //         "Failed to load navbar categories:",
// //         error
// //       );
// //     });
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

// export default function NavbarCategoryBar() {
//   const pathname = usePathname();

//   const {
//     categories,
//     fetchCategories,
//   } = useProducts();

//   // Show category navigation only on shopping pages.
//   const allowedPaths = [
//     "/",
//     "/home",
//     "/products",
//     "/dairy-products",
//     "/pairings",
//   ];

//   const shouldShowCategoryBar =
//     allowedPaths.includes(pathname) ||
//     pathname.startsWith("/dairy-products/");

//   useEffect(() => {
//     if (!shouldShowCategoryBar) return;

//     fetchCategories().catch((error) => {
//       console.error(
//         "Failed to load navbar categories:",
//         error
//       );
//     });
//   }, [fetchCategories, shouldShowCategoryBar]);

//   if (!shouldShowCategoryBar) {
//     return null;
//   }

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

  const [isScrolled, setIsScrolled] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  // Collapse the category bar when scrolling down.
  // Expand it when scrolling back to the top.
  useEffect(() => {
    const ENTER_THRESHOLD = 180;
    const EXIT_THRESHOLD = 80;

    let ticking = false;
    let compact = window.scrollY >= ENTER_THRESHOLD;

    const userDirectionRef = { current: 0 };
    let previousTouchY = null;

    setIsScrolled(compact);

    const handleWheel = (event) => {
      if (event.deltaY > 0) {
        userDirectionRef.current = 1;
      } else if (event.deltaY < 0) {
        userDirectionRef.current = -1;
      }
    };

    const handleTouchStart = (event) => {
      previousTouchY = event.touches[0].clientY;
    };

    const handleTouchMove = (event) => {
      if (previousTouchY === null) return;

      const currentTouchY = event.touches[0].clientY;

      userDirectionRef.current =
        currentTouchY < previousTouchY ? 1 : -1;

      previousTouchY = currentTouchY;
    };

    const handleTouchEnd = () => {
      previousTouchY = null;
    };

    const handleKeyDown = (event) => {
      if (
        ["ArrowDown", "PageDown", "End"].includes(event.key)
      ) {
        userDirectionRef.current = 1;
      } else if (
        ["ArrowUp", "PageUp", "Home"].includes(event.key)
      ) {
        userDirectionRef.current = -1;
      }
    };

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const direction = userDirectionRef.current;

        let nextCompact = compact;

        if (
          !compact &&
          direction === 1 &&
          currentY >= ENTER_THRESHOLD
        ) {
          nextCompact = true;
        }

        if (
          compact &&
          direction === -1 &&
          currentY <= EXIT_THRESHOLD
        ) {
          nextCompact = false;
        }

        if (nextCompact !== compact) {
          compact = nextCompact;
          setIsScrolled(compact);
        }

        ticking = false;
      });
    };

    window.addEventListener("wheel", handleWheel, {
      passive: true,
    });

    window.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });

    window.addEventListener("touchmove", handleTouchMove, {
      passive: true,
    });

    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("keydown", handleKeyDown);

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Update category scroll arrows.
  const updateScrollState = useCallback(() => {
    const strip = stripRef.current;

    if (!strip) return;

    const maxScroll = Math.max(
      0,
      strip.scrollWidth - strip.clientWidth
    );

    const nextOverflow = maxScroll > 2;
    const nextLeft = strip.scrollLeft > 2;
    const nextRight = strip.scrollLeft < maxScroll - 2;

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

    strip.addEventListener("scroll", updateScrollState, {
      passive: true,
    });

    window.addEventListener("resize", updateScrollState);

    return () => {
      resizeObserver.disconnect();

      strip.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [categories, updateScrollState]);

  const scrollCategories = (direction) => {
    const strip = stripRef.current;

    if (!strip) return;

    strip.scrollBy({
      left:
        direction *
        Math.max(strip.clientWidth * 0.65, 220),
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
                aria-current={isActive ? "page" : undefined}
              >
                <span className="navbar-category-image">
                  <span
                    className="navbar-category-arch"
                    aria-hidden="true"
                  />

                  {category.image_url ? (
                    <span className="navbar-category-cutout">
                      <Image
                        src={category.image_url}
                        alt={category.name}
                        width={80}
                        height={80}
                        sizes="65px"
                        unoptimized
                      />
                    </span>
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
  const pathname = usePathname();

  const {
    categories,
    fetchCategories,
  } = useProducts();

  // Only display category navigation on shopping pages.
  const allowedPaths = [
    "/",
    "/home",
    "/products",
    "/dairy-products",
    "/pairings",
  ];

  const shouldShowCategoryBar =
    allowedPaths.includes(pathname) ||
    pathname.startsWith("/dairy-products/");

  useEffect(() => {
    if (!shouldShowCategoryBar) return;

    fetchCategories().catch((error) => {
      console.error(
        "Failed to load navbar categories:",
        error
      );
    });
  }, [fetchCategories, shouldShowCategoryBar]);

  if (!shouldShowCategoryBar) {
    return null;
  }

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
