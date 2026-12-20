
// "use client";

// import Image from "next/image";
// import Link from "next/link";
// import { useEffect, useRef, useState } from "react";
// import { createPortal } from "react-dom";

// import { useCart } from "@/app/context/CartContext";
// import { getProductUrl } from "@/utils/productUrl";
// import "./ProductCard.css";

// function getVariants(product) {
//   const possibleVariants =
//     product?.variants ??
//     product?.product_variants ??
//     product?.variant_options ??
//     [];

//   return Array.isArray(possibleVariants)
//     ? possibleVariants.filter(Boolean)
//     : [];
// }

// function getVariantLabel(variant) {
//   return (
//     variant?.variant_label ||
//     variant?.label ||
//     variant?.name ||
//     variant?.size ||
//     variant?.weight ||
//     variant?.quantity_label ||
//     variant?.unit ||
//     "Standard"
//   );
// }

// function getVariantKey(variant) {
//   return String(
//     variant?.id ??
//       variant?.variant_id ??
//       variant?.variantId ??
//       getVariantLabel(variant)
//   );
// }

// function getVariantPrice(variant, product) {
//   const value =
//     variant?.selling_price ??
//     variant?.price ??
//     variant?.final_price ??
//     variant?.amount ??
//     product?.price;

//   return Number(value) || 0;
// }

// function getVariantOldPrice(variant, product) {
//   const value =
//     variant?.old_price ??
//     variant?.oldPrice ??
//     variant?.mrp ??
//     product?.old_price ??
//     product?.oldPrice;

//   return Number(value) || 0;
// }

// function getVariantUnit(variant, product) {
//   return (
//     variant?.unit ||
//     variant?.size ||
//     variant?.weight ||
//     variant?.variant_label ||
//     variant?.label ||
//     product?.unit ||
//     ""
//   );
// }

// function getVariantStock(variant, product) {
//   const value =
//     variant?.stock_quantity ??
//     variant?.stock ??
//     variant?.available_stock ??
//     product?.stock_quantity;

//   if (value === null || value === undefined || value === "") {
//     return null;
//   }

//   const stock = Number(value);
//   return Number.isFinite(stock) ? stock : null;
// }

// export default function ProductCard({ product, onAddToCart }) {
//   const { addToCart } = useCart();

//   const [imageLoadFailed, setImageLoadFailed] = useState(false);
//   const [showAddedMessage, setShowAddedMessage] = useState(false);
//   const [wishlistMessage, setWishlistMessage] = useState(false);
//   const [selectedVariantKey, setSelectedVariantKey] = useState("");
//   const [hoverPreview, setHoverPreview] = useState(false);

//   const [previewPosition, setPreviewPosition] = useState({
//     top: 100,
//     left: 100,
//   });

//   const cardRef = useRef(null);
//   const closeTimerRef = useRef(null);

//   if (!product) return null;

//   const variants = getVariants(product);
//   const hasVariants = variants.length > 0;

//   const productName = product.name || "Dairy Product";

//   const productImage =
//     product.image ||
//     product.image_url ||
//     product.images?.[0] ||
//     "";

//   const imageSrc =
//     imageLoadFailed || !productImage
//       ? "/logo.jpeg"
//       : productImage;

//   const productUrl = getProductUrl(product);

//   const selectedVariant =
//     variants.find(
//       (variant) => getVariantKey(variant) === selectedVariantKey
//     ) ||
//     variants[0] ||
//     null;

//   const price = selectedVariant
//     ? getVariantPrice(selectedVariant, product)
//     : Number(product.price) || 0;

//   const oldPrice = selectedVariant
//     ? getVariantOldPrice(selectedVariant, product)
//     : Number(product.oldPrice ?? product.old_price) || 0;

//   const unit = selectedVariant
//     ? getVariantUnit(selectedVariant, product)
//     : product.unit || "";

//   const stock = selectedVariant
//     ? getVariantStock(selectedVariant, product)
//     : getVariantStock({}, product);

//   const isOutOfStock = stock !== null && stock <= 0;
//   const hasDiscount = oldPrice > price && price > 0;

//   const rating = Number(product.rating) || 0;

//   const reviewCount = Number(
//     product.reviewCount ?? product.review_count ?? 0
//   );

//   const roundedRating = Math.min(
//     5,
//     Math.max(0, Math.round(rating))
//   );

//   useEffect(() => {
//     setSelectedVariantKey(
//       variants.length ? getVariantKey(variants[0]) : ""
//     );

//     // Reset selection when the displayed product changes.
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [product?.id]);

//   useEffect(() => {
//     if (!showAddedMessage && !wishlistMessage) return;

//     const timer = setTimeout(() => {
//       setShowAddedMessage(false);
//       setWishlistMessage(false);
//     }, 1800);

//     return () => clearTimeout(timer);
//   }, [showAddedMessage, wishlistMessage]);

//   useEffect(() => {
//     if (!hoverPreview) return;

//     const closeOnScroll = () => setHoverPreview(false);
//     const closeOnResize = () => setHoverPreview(false);

//     document.addEventListener("scroll", closeOnScroll, true);
//     window.addEventListener("resize", closeOnResize);

//     return () => {
//       document.removeEventListener("scroll", closeOnScroll, true);
//       window.removeEventListener("resize", closeOnResize);
//     };
//   }, [hoverPreview]);

//   useEffect(() => {
//     return () => {
//       if (closeTimerRef.current) {
//         clearTimeout(closeTimerRef.current);
//       }
//     };
//   }, []);

//   const getSelectedCartProduct = () => {
//     if (!selectedVariant) return product;

//     const variantId =
//       selectedVariant.id ??
//       selectedVariant.variant_id ??
//       selectedVariant.variantId ??
//       getVariantLabel(selectedVariant);

//     return {
//       ...product,
//       variant_id: variantId,
//       variant_label: getVariantLabel(selectedVariant),
//       variant_name: getVariantLabel(selectedVariant),
//       unit,
//       price,
//       old_price: oldPrice || null,
//       stock_quantity: stock,
//       selected_variant: selectedVariant,
//     };
//   };

//   const handleAdd = (event) => {
//     event.preventDefault();
//     event.stopPropagation();

//     if (isOutOfStock) return;

//     const cartProduct = getSelectedCartProduct();

//     if (onAddToCart) {
//       onAddToCart(cartProduct, 1);
//     } else {
//       addToCart(cartProduct, 1);
//     }

//     setShowAddedMessage(true);
//     setWishlistMessage(false);
//   };

//   const handleVariantChange = (event) => {
//     setSelectedVariantKey(event.target.value);
//     setShowAddedMessage(false);
//   };

//   // Wishlist account integration will be added in the next step.
//   const handleWishlistClick = (event) => {
//     event.preventDefault();
//     event.stopPropagation();

//     setWishlistMessage(true);
//     setShowAddedMessage(false);
//   };

//   // Keep the existing homepage-only desktop preview.
//   const openHoverPreview = () => {
//     const card = cardRef.current;
//     if (!card) return;

//     const isDesktop = window.matchMedia(
//       "(hover: hover) and (pointer: fine)"
//     ).matches;

//     const isHomeProductCard = card.closest(
//       ".featured-grid, .best-sellers-grid, .new-arrivals-grid"
//     );

//     if (!isDesktop || !isHomeProductCard) return;

//     if (closeTimerRef.current) {
//       clearTimeout(closeTimerRef.current);
//     }

//     const rect = card.getBoundingClientRect();
//     const previewWidth = Math.min(340, window.innerWidth - 24);
//     const previewHeight = 430;

//     const left = Math.max(
//       12,
//       Math.min(
//         rect.left + rect.width / 2 - previewWidth / 2,
//         window.innerWidth - previewWidth - 12
//       )
//     );

//     const top = Math.max(
//       90,
//       Math.min(
//         rect.top - 30,
//         window.innerHeight - previewHeight - 16
//       )
//     );

//     setPreviewPosition({ top, left });
//     setHoverPreview(true);
//   };

//   const schedulePreviewClose = () => {
//     if (closeTimerRef.current) {
//       clearTimeout(closeTimerRef.current);
//     }

//     closeTimerRef.current = setTimeout(() => {
//       setHoverPreview(false);
//     }, 260);
//   };

//   const keepPreviewOpen = () => {
//     if (closeTimerRef.current) {
//       clearTimeout(closeTimerRef.current);
//     }
//   };

//   const closePreview = () => {
//     if (closeTimerRef.current) {
//       clearTimeout(closeTimerRef.current);
//     }

//     setHoverPreview(false);
//   };

//   return (
//     <>
//       <article
//         ref={cardRef}
//         className="products-card products-card--arch"
//         onMouseEnter={openHoverPreview}
//         onMouseLeave={schedulePreviewClose}
//       >
//         <Link
//           href={productUrl}
//           className="products-card-image"
//           aria-label={`View ${productName}`}
//         >
//           <Image
//             src={imageSrc}
//             alt={productName}
//             fill
//             unoptimized
//             sizes="
//               (max-width: 640px) 50vw,
//               (max-width: 1024px) 25vw,
//               17vw
//             "
//             style={{
//               objectFit: "contain",
//               objectPosition: "center",
//             }}
//             onError={() => setImageLoadFailed(true)}
//           />
//         </Link>

//         <div className="products-card-content">
//           <Link href={productUrl} className="products-card-name">
//             {productName}
//           </Link>

//           <div
//             className="products-card-rating"
//             aria-label={`${rating} out of 5 stars`}
//           >
//             {rating > 0 ? (
//               <>
//                 <span className="rating-stars">
//                   {"★".repeat(roundedRating)}
//                   {"☆".repeat(5 - roundedRating)}
//                 </span>

//                 <strong>{rating.toFixed(1)}</strong>

//                 {reviewCount > 0 && (
//                   <span className="products-card-review-count">
//                     ({reviewCount})
//                   </span>
//                 )}
//               </>
//             ) : (
//               <span className="products-card-no-rating">
//                 No reviews yet
//               </span>
//             )}
//           </div>

//           <div className="products-card-variant">
//             <label
//               className="products-card-variant-label"
//               htmlFor={`variant-${product.id}`}
//             >
//               Select size
//             </label>

//             <select
//               id={`variant-${product.id}`}
//               className="products-card-variant-select"
//               value={getVariantKey(selectedVariant)}
//               onChange={handleVariantChange}
//               onClick={(event) => event.stopPropagation()}
//               onMouseDown={(event) => event.stopPropagation()}
//               aria-label={`Select size for ${productName}`}
//               disabled={!hasVariants}
//             >
//               {hasVariants ? (
//                 variants.map((variant) => {
//                   const variantStock = getVariantStock(
//                     variant,
//                     product
//                   );

//                   const unavailable =
//                     variantStock !== null && variantStock <= 0;

//                   return (
//                     <option
//                       key={getVariantKey(variant)}
//                       value={getVariantKey(variant)}
//                       disabled={unavailable}
//                     >
//                       {getVariantLabel(variant)}
//                       {unavailable ? " — Out of stock" : ""}
//                     </option>
//                   );
//                 })
//               ) : (
//                 <option value="Standard">
//                   {unit || "Standard"}
//                 </option>
//               )}
//             </select>
//           </div>

//           <div className="products-card-footer">
//             <div className="products-card-price">
//               <strong>₹{price}</strong>

//               {hasDiscount && <del>₹{oldPrice}</del>}
//             </div>

//             <div className="products-card-actions">
//               <button
//                 type="button"
//                 className="products-card-add"
//                 onClick={handleAdd}
//                 disabled={isOutOfStock}
//                 aria-label={
//                   isOutOfStock
//                     ? `${productName} is out of stock`
//                     : `Add ${productName}${unit ? `, ${unit}` : ""} to cart`
//                 }
//               >
//                 {isOutOfStock ? (
//                   "Out of stock"
//                 ) : (
//                   <>
//                     <span className="products-card-add-icon">+</span>
//                     <span>Add to Cart</span>
//                   </>
//                 )}
//               </button>

//               <button
//                 type="button"
//                 className="products-card-wishlist"
//                 onClick={handleWishlistClick}
//                 aria-label={`Add ${productName} to wishlist`}
//                 title="Wishlist"
//               >
//                 <svg
//                   viewBox="0 0 24 24"
//                   aria-hidden="true"
//                   focusable="false"
//                 >
//                   <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
//                 </svg>
//               </button>
//             </div>
//           </div>
//         </div>

//         {(showAddedMessage || wishlistMessage) && (
//           <div
//             className="products-card-added-message"
//             role="status"
//             aria-live="polite"
//           >
//             {showAddedMessage
//               ? `${unit ? `${unit} ` : ""}Added to cart`
//               : "Wishlist account connection is the next step"}
//           </div>
//         )}
//       </article>

//       {hoverPreview &&
//         typeof document !== "undefined" &&
//         createPortal(
//           <div
//             className="products-hover-preview"
//             style={{
//               top: `${previewPosition.top}px`,
//               left: `${previewPosition.left}px`,
//               width: `${Math.min(340, window.innerWidth - 24)}px`,
//             }}
//             onMouseEnter={keepPreviewOpen}
//             onMouseLeave={schedulePreviewClose}
//           >
//             <Link
//               href={productUrl}
//               className="products-hover-preview-image"
//               onClick={closePreview}
//             >
//               <Image
//                 src={imageSrc}
//                 alt={productName}
//                 fill
//                 unoptimized
//                 sizes="340px"
//                 style={{
//                   objectFit: "cover",
//                   objectPosition: "center",
//                 }}
//               />

//               <span className="preview-image-label">
//                 SAI SATVIK · FARM FRESH
//               </span>

//               {hasDiscount && (
//                 <span className="products-hover-preview-discount">
//                   {Math.round(
//                     ((oldPrice - price) / oldPrice) * 100
//                   )}% OFF
//                 </span>
//               )}
//             </Link>

//             <div className="products-hover-preview-content">
//               <Link
//                 href={productUrl}
//                 className="products-hover-preview-title"
//                 onClick={closePreview}
//               >
//                 {productName}
//               </Link>

//               <div className="products-hover-preview-meta">
//                 {unit && <span>{unit}</span>}

//                 {rating > 0 && (
//                   <>
//                     <span className="preview-meta-dot">·</span>
//                     <span className="preview-stars">
//                       ★ {rating.toFixed(1)}
//                     </span>
//                   </>
//                 )}

//                 {reviewCount > 0 && (
//                   <span>({reviewCount} reviews)</span>
//                 )}
//               </div>

//               <div className="products-hover-preview-footer">
//                 <div className="products-hover-preview-price">
//                   <strong>₹{price}</strong>
//                   {hasDiscount && <del>₹{oldPrice}</del>}
//                 </div>

//                 <button
//                   type="button"
//                   className="products-hover-preview-add"
//                   onClick={handleAdd}
//                   disabled={isOutOfStock}
//                 >
//                   {isOutOfStock ? (
//                     "Out of stock"
//                   ) : (
//                     <>
//                       <span className="products-card-add-icon">+</span>
//                       <span>Add to Cart</span>
//                     </>
//                   )}
//                 </button>
//               </div>

//               <Link
//                 href={productUrl}
//                 className="products-hover-preview-link"
//                 onClick={closePreview}
//               >
//                 View Full Product Details
//                 <span>→</span>
//               </Link>
//             </div>
//           </div>,
//           document.body
//         )}
//     </>
//   );
// }



"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useCart } from "@/app/context/CartContext";
import { getProductUrl } from "@/utils/productUrl";
import "./ProductCard.css";

function getVariants(product) {
  const possibleVariants =
    product?.variants ??
    product?.product_variants ??
    product?.variant_options ??
    [];

  return Array.isArray(possibleVariants)
    ? possibleVariants.filter(Boolean)
    : [];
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

function getVariantKey(variant) {
  return String(
    variant?.id ??
    variant?.variant_id ??
    variant?.variantId ??
    getVariantLabel(variant)
  );
}

function getVariantPrice(variant, product) {
  const value =
    variant?.selling_price ??
    variant?.price ??
    variant?.final_price ??
    variant?.amount ??
    product?.price;

  return Number(value) || 0;
}

function getVariantOldPrice(variant, product) {
  const value =
    variant?.old_price ??
    variant?.oldPrice ??
    variant?.mrp ??
    product?.old_price ??
    product?.oldPrice;

  return Number(value) || 0;
}

function getVariantUnit(variant, product) {
  return (
    variant?.unit ||
    variant?.size ||
    variant?.weight ||
    variant?.variant_label ||
    variant?.label ||
    product?.unit ||
    ""
  );
}

function getVariantStock(variant, product) {
  const value =
    variant?.stock_quantity ??
    variant?.stock ??
    variant?.available_stock ??
    product?.stock_quantity;

  if (value === null || value === undefined || value === "") {
    return null;
  }

  const stock = Number(value);
  return Number.isFinite(stock) ? stock : null;
}

export default function ProductCard({ product, onAddToCart }) {
  const {
    cartItems = [],
    addToCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCart();

  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const [showAddedMessage, setShowAddedMessage] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedVariantKey, setSelectedVariantKey] = useState("");
  const [hoverPreview, setHoverPreview] = useState(false);

  const [previewPosition, setPreviewPosition] = useState({
    top: 100,
    left: 100,
  });

  const cardRef = useRef(null);
  const closeTimerRef = useRef(null);

  const variants = getVariants(product);
  const hasVariants = variants.length > 0;

  const productName = product?.name || "Dairy Product";

  const productImage =
    product?.image ||
    product?.image_url ||
    product?.images?.[0] ||
    "";

  const imageSrc =
    imageLoadFailed || !productImage ? "/logo.jpeg" : productImage;

  const productUrl = product ? getProductUrl(product) : "/products";

  const selectedVariant =
    variants.find(
      (variant) => getVariantKey(variant) === selectedVariantKey
    ) ||
    variants[0] ||
    null;

  const price = selectedVariant
    ? getVariantPrice(selectedVariant, product)
    : Number(product?.price) || 0;

  const oldPrice = selectedVariant
    ? getVariantOldPrice(selectedVariant, product)
    : Number(product?.oldPrice ?? product?.old_price) || 0;

  const unit = selectedVariant
    ? getVariantUnit(selectedVariant, product)
    : product?.unit || "";

  const stock = selectedVariant
    ? getVariantStock(selectedVariant, product)
    : getVariantStock({}, product);

  const isOutOfStock = stock !== null && stock <= 0;
  const hasDiscount = oldPrice > price && price > 0;
  const rating = Number(product?.rating) || 0;

  const reviewCount = Number(
    product?.reviewCount ?? product?.review_count ?? 0
  );

  const roundedRating = Math.min(5, Math.max(0, Math.round(rating)));

  const selectedVariantId = selectedVariant
    ? selectedVariant.id ??
    selectedVariant.variant_id ??
    selectedVariant.variantId ??
    getVariantLabel(selectedVariant)
    : null;

  const cartLine = cartItems.find((item) => {
    const itemVariantId = item?.variant_id ?? item?.variantId ?? null;

    return (
      String(item?.id ?? item?.product_id) === String(product?.id) &&
      String(itemVariantId ?? "") === String(selectedVariantId ?? "")
    );
  });

  const cartQuantity = Number(cartLine?.quantity) || 0;
  const isMaxQuantity =
    stock !== null && cartQuantity >= stock;

  useEffect(() => {
    setSelectedVariantKey(
      variants.length ? getVariantKey(variants[0]) : ""
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  useEffect(() => {
    if (!showAddedMessage && !wishlistMessage) return;

    const timer = setTimeout(() => {
      setShowAddedMessage(false);
      setWishlistMessage(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, [showAddedMessage, wishlistMessage]);

  useEffect(() => {
    if (!hoverPreview) return;

    const closeOnScroll = () => setHoverPreview(false);
    const closeOnResize = () => setHoverPreview(false);

    document.addEventListener("scroll", closeOnScroll, true);
    window.addEventListener("resize", closeOnResize);

    return () => {
      document.removeEventListener("scroll", closeOnScroll, true);
      window.removeEventListener("resize", closeOnResize);
    };
  }, [hoverPreview]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!product) return null;

  const getSelectedCartProduct = () => {
    if (!selectedVariant) return product;

    const variantId =
      selectedVariant.id ??
      selectedVariant.variant_id ??
      selectedVariant.variantId ??
      getVariantLabel(selectedVariant);

    return {
      ...product,
      variant_id: variantId,
      variant_label: getVariantLabel(selectedVariant),
      variant_name: getVariantLabel(selectedVariant),
      unit,
      price,
      old_price: oldPrice || null,
      stock_quantity: stock,
      selected_variant: selectedVariant,
    };
  };

  const stopCardEvent = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleAdd = (event) => {
    stopCardEvent(event);

    if (isOutOfStock) return;

    const cartProduct = getSelectedCartProduct();

    if (onAddToCart) {
      onAddToCart(cartProduct, 1);
    } else {
      addToCart(cartProduct, 1);
    }

    setShowAddedMessage(true);
    setWishlistMessage(false);
  };

  const handleIncrease = (event) => {
    stopCardEvent(event);

    if (isOutOfStock || isMaxQuantity || !cartLine) return;

    increaseQuantity(cartLine);
    setShowAddedMessage(false);
  };

  const handleDecrease = (event) => {
    stopCardEvent(event);

    if (!cartLine || cartQuantity <= 0) return;

    decreaseQuantity(cartLine);
    setShowAddedMessage(false);
  };

  const handleVariantChange = (event) => {
    setSelectedVariantKey(event.target.value);
    setShowAddedMessage(false);
  };

  const handleWishlistClick = (event) => {
    stopCardEvent(event);

    setIsWishlisted((previous) => !previous);
    setWishlistMessage(false);
    setShowAddedMessage(false);
  };

  // Keep the existing homepage-only desktop preview.
  const openHoverPreview = () => {
    const card = cardRef.current;
    if (!card) return;

    const isDesktop = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    const isHomeProductCard = card.closest(
      ".featured-grid, .best-sellers-grid, .new-arrivals-grid"
    );

    if (!isDesktop || !isHomeProductCard) return;

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }

    const rect = card.getBoundingClientRect();
    const previewWidth = Math.min(340, window.innerWidth - 24);
    const previewHeight = 430;

    const left = Math.max(
      12,
      Math.min(
        rect.left + rect.width / 2 - previewWidth / 2,
        window.innerWidth - previewWidth - 12
      )
    );

    const top = Math.max(
      90,
      Math.min(
        rect.top - 30,
        window.innerHeight - previewHeight - 16
      )
    );

    setPreviewPosition({ top, left });
    setHoverPreview(true);
  };

  const schedulePreviewClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }

    closeTimerRef.current = setTimeout(() => {
      setHoverPreview(false);
    }, 260);
  };

  const keepPreviewOpen = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
  };

  const closePreview = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }

    setHoverPreview(false);
  };

  return (
    <>
      <article
        ref={cardRef}
        className="products-card products-card--arch"
        onMouseEnter={openHoverPreview}
        onMouseLeave={schedulePreviewClose}
      >
        <Link
          href={productUrl}
          className="products-card-image"
          aria-label={`View ${productName}`}
        >
          <Image
            src={imageSrc}
            alt={productName}
            fill
            unoptimized
            sizes="
              (max-width: 640px) 50vw,
              (max-width: 1024px) 25vw,
              17vw
            "
            style={{
              objectFit: "contain",
              objectPosition: "center",
            }}
            onError={() => setImageLoadFailed(true)}
          />
        </Link>

        <div className="products-card-content">
          <Link href={productUrl} className="products-card-name">
            {productName}
          </Link>

          <div
            className="products-card-rating"
            aria-label={`${rating} out of 5 stars`}
          >
            {rating > 0 ? (
              <>
                <span className="rating-stars">
                  {"★".repeat(roundedRating)}
                  {"☆".repeat(5 - roundedRating)}
                </span>

                <strong>{rating.toFixed(1)}</strong>

                {reviewCount > 0 && (
                  <span className="products-card-review-count">
                    ({reviewCount})
                  </span>
                )}
              </>
            ) : (
              <span className="products-card-no-rating">
                No reviews yet
              </span>
            )}
          </div>

          <div className="products-card-variant">
            <label
              className="products-card-variant-label"
              htmlFor={`variant-${product.id}`}
            >
              Select size
            </label>

            <select
              id={`variant-${product.id}`}
              className="products-card-variant-select"
              value={getVariantKey(selectedVariant)}
              onChange={handleVariantChange}
              onClick={(event) => event.stopPropagation()}
              onMouseDown={(event) => event.stopPropagation()}
              aria-label={`Select size for ${productName}`}
              disabled={!hasVariants}
            >
              {hasVariants ? (
                variants.map((variant) => {
                  const variantStock = getVariantStock(
                    variant,
                    product
                  );

                  const unavailable =
                    variantStock !== null && variantStock <= 0;

                  return (
                    <option
                      key={getVariantKey(variant)}
                      value={getVariantKey(variant)}
                      disabled={unavailable}
                    >
                      {getVariantLabel(variant)}
                      {unavailable ? " — Out of stock" : ""}
                    </option>
                  );
                })
              ) : (
                <option value="Standard">
                  {unit || "Standard"}
                </option>
              )}
            </select>
          </div>

          <div className="products-card-footer">
            <div className="products-card-price">
              <strong>₹{price}</strong>
              {hasDiscount && <del>₹{oldPrice}</del>}
            </div>

            <div className="products-card-actions">
              {isOutOfStock ? (
                <button
                  type="button"
                  className="products-card-add"
                  disabled
                >
                  Out of stock
                </button>
              ) : cartQuantity > 0 ? (
                <div
                  className="products-card-quantity"
                  aria-label={`Quantity of ${productName} in cart`}
                >
                  <button
                    type="button"
                    onClick={handleDecrease}
                    aria-label={`Decrease ${productName} quantity`}
                  >
                    −
                  </button>

                  <span aria-live="polite">{cartQuantity}</span>

                  <button
                    type="button"
                    onClick={handleIncrease}
                    disabled={isMaxQuantity}
                    aria-label={`Increase ${productName} quantity`}
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="products-card-add"
                  onClick={handleAdd}
                  aria-label={`Add ${productName}${unit ? `, ${unit}` : ""} to cart`}
                >
                  <span className="products-card-add-icon">+</span>
                  <span>Add to Cart</span>
                </button>
              )}

              <button
                type="button"
                className={`products-card-wishlist ${isWishlisted ? "is-active" : ""}`}
                onClick={handleWishlistClick}
                aria-label={
                  isWishlisted
                    ? `Remove ${productName} from wishlist`
                    : `Add ${productName} to wishlist`
                }
                title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {(showAddedMessage || wishlistMessage) && (
          <div
            className="products-card-added-message"
            role="status"
            aria-live="polite"
          >
            {showAddedMessage
              ? `${unit ? `${unit} ` : ""}Added to cart successfully`
              : "Wishlist account connection is the next step"}
          </div>
        )}
      </article>

      {hoverPreview &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="products-hover-preview"
            style={{
              top: `${previewPosition.top}px`,
              left: `${previewPosition.left}px`,
              width: `${Math.min(340, window.innerWidth - 24)}px`,
            }}
            onMouseEnter={keepPreviewOpen}
            onMouseLeave={schedulePreviewClose}
          >
            <Link
              href={productUrl}
              className="products-hover-preview-image"
              onClick={closePreview}
            >
              <Image
                src={imageSrc}
                alt={productName}
                fill
                unoptimized
                sizes="340px"
                style={{
                  objectFit: "cover",
                  objectPosition: "center",
                }}
              />

              <span className="preview-image-label">
                SAI SATVIK · FARM FRESH
              </span>

              {hasDiscount && (
                <span className="products-hover-preview-discount">
                  {Math.round(
                    ((oldPrice - price) / oldPrice) * 100
                  )}% OFF
                </span>
              )}
            </Link>

            <div className="products-hover-preview-content">
              <Link
                href={productUrl}
                className="products-hover-preview-title"
                onClick={closePreview}
              >
                {productName}
              </Link>

              <div className="products-hover-preview-meta">
                {unit && <span>{unit}</span>}

                {rating > 0 && (
                  <>
                    <span className="preview-meta-dot">·</span>
                    <span className="preview-stars">
                      ★ {rating.toFixed(1)}
                    </span>
                  </>
                )}

                {reviewCount > 0 && (
                  <span>({reviewCount} reviews)</span>
                )}
              </div>

              <div className="products-hover-preview-footer">
                <div className="products-hover-preview-price">
                  <strong>₹{price}</strong>
                  {hasDiscount && <del>₹{oldPrice}</del>}
                </div>

                <button
                  type="button"
                  className="products-hover-preview-add"
                  onClick={handleAdd}
                  disabled={isOutOfStock}
                >
                  {isOutOfStock ? (
                    "Out of stock"
                  ) : (
                    <>
                      <span className="products-card-add-icon">+</span>
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>

              <Link
                href={productUrl}
                className="products-hover-preview-link"
                onClick={closePreview}
              >
                View Full Product Details
                <span>→</span>
              </Link>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
