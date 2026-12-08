

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";


import { useCart } from "@/app/context/CartContext";
import "./ProductCard.css";
import { getProductUrl } from "@/utils/productUrl";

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
  const { addToCart } = useCart();

  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const [showAddedMessage, setShowAddedMessage] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hoverPreview, setHoverPreview] = useState(false);
  const [selectedVariantKey, setSelectedVariantKey] = useState("");

  const [previewPosition, setPreviewPosition] = useState({
    top: 100,
    left: 100,
  });

  const [imageTone, setImageTone] = useState("fallback");

  const cardRef = useRef(null);
  const closeTimerRef = useRef(null);
  const productImageRef = useRef(null);

  const variants = getVariants(product);
  const hasVariants = variants.length > 1;

  useEffect(() => {
    if (!variants.length) {
      setSelectedVariantKey("");
      return;
    }

    setSelectedVariantKey(getVariantKey(variants[0]));
  }, [product?.id]);

  const selectedVariant =
    variants.find(
      (variant) =>
        getVariantKey(variant) === selectedVariantKey
    ) || variants[0] || null;

  useEffect(() => {
    if (!showAddedMessage) return;

    const timer = setTimeout(() => {
      setShowAddedMessage(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, [showAddedMessage]);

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

  // PRODUCT IMAGE

  const productImage =
    product.image ||
    product.image_url ||
    product.images?.[0] ||
    "";

  const imageSrc =
    imageLoadFailed || !productImage
      ? "/logo.jpeg"
      : productImage;

  const productName = product.name || "Dairy Product";

  // IMAGE COLOUR ANALYSIS FOR HOMEPAGE TITLE

  const analyzeProductImage = () => {
    const image = productImageRef.current;

    if (
      !image ||
      !image.complete ||
      !image.naturalWidth ||
      !image.naturalHeight
    ) {
      setImageTone("fallback");
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", {
        willReadFrequently: true,
      });

      if (!context) {
        setImageTone("fallback");
        return;
      }

      canvas.width = 100;
      canvas.height = 100;

      const sourceY = image.naturalHeight * 0.6;
      const sourceHeight = image.naturalHeight * 0.4;

      context.drawImage(
        image,
        0,
        sourceY,
        image.naturalWidth,
        sourceHeight,
        0,
        0,
        100,
        100
      );

      const pixels = context.getImageData(
        0,
        0,
        100,
        100
      ).data;

      let totalBrightness = 0;
      let pixelCount = 0;

      for (let i = 0; i < pixels.length; i += 16) {
        if (pixels[i + 3] < 200) continue;

        totalBrightness +=
          0.2126 * pixels[i] +
          0.7152 * pixels[i + 1] +
          0.0722 * pixels[i + 2];

        pixelCount++;
      }

      if (!pixelCount) {
        setImageTone("fallback");
        return;
      }

      setImageTone(
        totalBrightness / pixelCount >= 145
          ? "light"
          : "dark"
      );
    } catch {
      setImageTone("fallback");
    }
  };

  // CANONICAL PRODUCT URL
  // Example:
  // /dairy-products/paneer/fresh-malai-paneer-250g/p/SS-FRESHMAL-250G-0003
  const productUrl = getProductUrl(product);

  // SELECTED VARIANT DETAILS

  const price = selectedVariant
    ? getVariantPrice(selectedVariant, product)
    : Number(product.price) || 0;

  const oldPrice = selectedVariant
    ? getVariantOldPrice(selectedVariant, product)
    : Number(product.oldPrice ?? product.old_price) || 0;

  const unit = selectedVariant
    ? getVariantUnit(selectedVariant, product)
    : product.unit || "";

  const stock = selectedVariant
    ? getVariantStock(selectedVariant, product)
    : getVariantStock({}, product);

  const isOutOfStock = stock !== null && stock <= 0;

  const hasDiscount = oldPrice > price && price > 0;

  const discountPercentage = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;

  // PRODUCT INFORMATION

  const category =
    product.categoryName ||
    product.category ||
    product.categories?.name ||
    "Dairy Products";

  const description =
    product.description ||
    "Fresh and wholesome dairy goodness for your family.";

  const rating = Number(product.rating) || 0;

  const reviewCount = Number(
    product.reviewCount ?? product.review_count ?? 0
  );

  const roundedRating = Math.min(
    5,
    Math.max(0, Math.round(rating))
  );

  // BUILD THE EXACT PRODUCT VARIANT TO ADD

  const getSelectedCartProduct = () => {
    if (!selectedVariant) {
      return product;
    }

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

  // ADD TO CART

  const handleAdd = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (isOutOfStock) return;

    const cartProduct = getSelectedCartProduct();

    if (onAddToCart) {
      onAddToCart(cartProduct, 1);
    } else {
      addToCart(cartProduct, 1);
    }

    setShowAddedMessage(true);
  };

  // VARIANT SELECTION

  const handleVariantChange = (event) => {
    setSelectedVariantKey(event.target.value);
    setShowAddedMessage(false);
  };

  // MOBILE DETAILS

  const toggleDetails = () => {
    setIsExpanded((current) => !current);
  };

  // DESKTOP HOVER PREVIEW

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
        className={`products-card ${
          isExpanded ? "is-expanded" : ""
        }`}
        onMouseEnter={openHoverPreview}
        onMouseLeave={schedulePreviewClose}
      >
        {/* PRODUCT IMAGE */}

        <Link
          href={productUrl}
          className="products-card-image"
          data-image-tone={imageTone}
          aria-label={`View ${productName}`}
        >
          <Image
            ref={productImageRef}
            src={imageSrc}
            alt={productName}
            fill
            unoptimized
            onLoad={analyzeProductImage}
            sizes="
              (max-width: 640px) 50vw,
              (max-width: 1024px) 25vw,
              17vw
            "
            style={{
              objectFit: "cover",
              objectPosition: "center",
              padding: 0,
              background: "transparent",
            }}
            onError={() => {
              setImageLoadFailed(true);
              setImageTone("fallback");
            }}
          />

          {product.badge && (
            <span className="products-card-badge">
              {product.badge}
            </span>
          )}

          {hasDiscount && (
            <span className="products-card-discount">
              {discountPercentage}% OFF
            </span>
          )}

          <span className="products-card-image-title">
            {productName}
          </span>

          <span className="products-card-view">
            View Product
          </span>
        </Link>

        {/* MOBILE DETAILS CONTROL */}

        <button
          type="button"
          className="products-card-reveal"
          onClick={toggleDetails}
          aria-expanded={isExpanded}
          aria-label={
            isExpanded
              ? `Hide details for ${productName}`
              : `Show details for ${productName}`
          }
        >
          {isExpanded ? "Close details −" : "View details +"}
        </button>

        {/* PRODUCT DETAILS */}

        <div className="products-card-content">
          <span className="products-card-category">
            {category}
          </span>

          <Link
            href={productUrl}
            className="products-card-name"
          >
            {productName}
          </Link>

          <p className="products-card-description">
            {description}
          </p>

          {rating > 0 && (
            <div className="products-card-rating">
              <span className="rating-stars">
                {"★".repeat(roundedRating)}
                {"☆".repeat(5 - roundedRating)}
              </span>

              <strong>{rating.toFixed(1)}</strong>

              {reviewCount > 0 && (
                <span>({reviewCount})</span>
              )}
            </div>
          )}

          {/* PACK SIZE / VARIANT SELECTOR */}

          {hasVariants && (
            <div className="products-card-variant">
              <label
                className="products-card-variant-label"
                htmlFor={`variant-${product.id}`}
              >
                Choose size
              </label>

              <select
                id={`variant-${product.id}`}
                className="products-card-variant-select"
                value={getVariantKey(selectedVariant)}
                onChange={handleVariantChange}
                onClick={(event) => event.stopPropagation()}
                onMouseDown={(event) => event.stopPropagation()}
                aria-label={`Choose pack size for ${productName}`}
              >
                {variants.map((variant) => (
                  <option
                    key={getVariantKey(variant)}
                    value={getVariantKey(variant)}
                  >
                    {getVariantLabel(variant)} — ₹
                    {getVariantPrice(variant, product)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* PRICE AND CART */}

          <div className="products-card-footer">
            <div className="products-card-price">
              <strong>₹{price}</strong>

              {hasDiscount && (
                <del>₹{oldPrice}</del>
              )}

              {unit && <span>/ {unit}</span>}
            </div>

            <button
              type="button"
              className="products-card-add"
              onClick={handleAdd}
              disabled={isOutOfStock}
              aria-label={
                isOutOfStock
                  ? `${productName} is out of stock`
                  : `Add ${productName}, ${unit}, to cart`
              }
            >
              {isOutOfStock ? (
                <span>Out of stock</span>
              ) : (
                <>
                  <span>+</span>
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </div>

        {showAddedMessage && (
          <div
            className="products-card-added-message"
            role="status"
            aria-live="polite"
          >
            ✓ {unit ? `${unit} ` : ""}added to cart
          </div>
        )}
      </article>

      {/* HOMEPAGE DESKTOP HOVER PREVIEW */}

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
                  padding: 0,
                  background: "transparent",
                }}
              />

              <span className="preview-image-label">
                SAI SATVIK · FARM FRESH
              </span>

              {hasDiscount && (
                <span className="products-hover-preview-discount">
                  {discountPercentage}% OFF
                </span>
              )}
            </Link>

            <div className="products-hover-preview-content">
              <span className="products-hover-preview-category">
                {category}
              </span>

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

              <p className="products-hover-preview-description">
                {description}
              </p>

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
                  {isOutOfStock ? "Out of stock" : "+ Add to Cart"}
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
