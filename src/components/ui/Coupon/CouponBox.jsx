
"use client";

import { useEffect, useState } from "react";
import { get } from "@/lib/api";

export default function CouponBox({
  onApply,
  onRemove,
  activeCoupon = null,
}) {
  const [coupon, setCoupon] = useState(
    activeCoupon?.code || ""
  );

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [availableCoupons, setAvailableCoupons] =
    useState([]);

  const [loadingCoupons, setLoadingCoupons] =
    useState(true);

  const [applying, setApplying] = useState(false);

  // Keep input synchronized with the applied coupon.
  // useEffect(() => {
  //   if (activeCoupon?.code) {
  //     setCoupon(activeCoupon.code);
  //   }
  // }, [activeCoupon?.code]);

  // Load available coupons.
  useEffect(() => {
    let cancelled = false;

    async function loadCoupons() {
      try {
        const response = await get("/coupons");

        if (cancelled) return;

        const payload = response?.data ?? response;

        const coupons = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.coupons)
            ? payload.coupons
            : Array.isArray(payload?.data?.coupons)
              ? payload.data.coupons
              : [];

        setAvailableCoupons(coupons);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load coupons:", error);
          setAvailableCoupons([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingCoupons(false);
        }
      }
    }

    loadCoupons();

    return () => {
      cancelled = true;
    };
  }, []);

  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  const handleApply = async (codeToApply = coupon) => {
    const code = String(codeToApply || "")
      .trim()
      .toUpperCase();

    if (!code) {
      showMessage("Please enter a coupon code.");
      return;
    }

    if (typeof onApply !== "function") {
      showMessage("Coupon validation is not configured.");
      return;
    }

    try {
      setApplying(true);
      setMessage("");
      setMessageType("");

      const result = await onApply(code);

      if (!result?.success) {
        showMessage(
          result?.message || "Unable to apply coupon."
        );
        return;
      }

      setCoupon(result?.coupon?.code || code);

      showMessage(
        result?.message || "Coupon applied successfully.",
        "success"
      );
    } catch (error) {
      console.error("Failed to apply coupon:", error);

      showMessage(
        error?.message ||
          "Unable to validate coupon. Please try again."
      );
    } finally {
      setApplying(false);
    }
  };

  const handleRemove = () => {
    onRemove?.();
    setCoupon("");
    showMessage("Coupon removed.", "success");
  };

  const handleSelectCoupon = (code) => {
    setCoupon(code);
    setMessage("");
    setMessageType("");
  };

  // Format discount information without inventing an offer.
  const getDiscountLabel = (item) => {
    if (!item || typeof item !== "object") {
      return "SPECIAL OFFER";
    }

    const type = String(
      item.discount_type || item.type || ""
    ).toLowerCase();

    const value =
      item.discount_value ?? item.value;

    if (value !== undefined && value !== null) {
      if (
        type === "percentage" ||
        type === "percent"
      ) {
        return `${value}% OFF`;
      }

      if (
        type === "fixed" ||
        type === "flat"
      ) {
        return `₹${value} OFF`;
      }
    }

    return item.discount_label ||
      item.offer ||
      "SPECIAL OFFER";
  };

  const getOfferDescription = (item) => {
    if (typeof item === "string") {
      return "Apply this code to your order and enjoy savings.";
    }

    return (
      item?.description ||
      item?.offer_description ||
      "Enjoy exclusive savings on your dairy order."
    );
  };

  const getMinimumOrder = (item) => {
    const amount =
      item?.minimum_order_amount ??
      item?.min_order_amount ??
      item?.minimum_amount;

    if (amount === undefined || amount === null) {
      return "";
    }

    return `Minimum order ₹${amount}`;
  };

  return (
    <div className="coupon-box">

      {/* HEADER */}
      <div className="coupon-box-top">
        <div className="coupon-heading-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.59 13.41 11 3.83H4v7l9.59 9.58a2 2 0 0 0 2.82 0l4.18-4.18a2 2 0 0 0 0-2.82Z" />
            <circle cx="7.5" cy="7.5" r="1" />
          </svg>
        </div>

        <div className="coupon-heading-content">
          <span className="coupon-eyebrow">
            EXCLUSIVE SAVINGS
          </span>

          <h3>Offers & savings</h3>

          <p>
            A little extra goodness in every order.
          </p>
        </div>

        <span className="coupon-sparkle" aria-hidden="true">
          ✦
        </span>
      </div>

      {/* COUPON INPUT */}
      <div className="coupon-entry-label">
        HAVE A PROMO CODE?
      </div>

      <div className="coupon-input-wrapper">
        <div className="coupon-input-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.59 13.41 11 3.83H4v7l9.59 9.58a2 2 0 0 0 2.82 0l4.18-4.18a2 2 0 0 0 0-2.82Z" />
            <circle cx="7.5" cy="7.5" r="1" />
          </svg>
        </div>

        <input
          type="text"
          placeholder="Enter coupon code"
          value={coupon}
          onChange={(event) => {
            setCoupon(event.target.value);
            setMessage("");
            setMessageType("");
          }}
          disabled={applying || Boolean(activeCoupon?.code)}
          autoComplete="off"
          aria-label="Coupon code"
        />

        <button
          type="button"
          className="coupon-apply-btn"
          onClick={() => handleApply()}
          disabled={applying || Boolean(activeCoupon?.code)}
        >
          {applying ? (
            <>
              <span className="coupon-button-spinner" />
              Checking
            </>
          ) : activeCoupon?.code ? (
            "Applied"
          ) : (
            "Apply offer"
          )}
        </button>
      </div>

      {/* APPLIED COUPON */}
      {activeCoupon?.code && (
        <div className="coupon-active-card">
          <div className="coupon-active-check">
            ✓
          </div>

          <div className="coupon-active-details">
            <span>OFFER SUCCESSFULLY APPLIED</span>
            <strong>{activeCoupon.code}</strong>
          </div>

          <button
            type="button"
            className="coupon-remove-btn"
            onClick={handleRemove}
            disabled={applying}
          >
            Remove
          </button>
        </div>
      )}

      {/* FEEDBACK */}
      {message && (
        <div
          className={`coupon-message ${
            messageType === "success"
              ? "coupon-message-success"
              : "coupon-message-error"
          }`}
          role="status"
          aria-live="polite"
        >
          <span>
            {messageType === "success" ? "✓" : "!"}
          </span>

          {message}
        </div>
      )}

      {/* AVAILABLE OFFERS */}
      <div className="coupon-divider">
        <span />
        <p>AVAILABLE OFFERS</p>
        <span />
      </div>

      <div className="available-coupons">

        {loadingCoupons ? (
          <div className="coupon-loading">
            <span className="coupon-loading-spinner" />
            <p>Finding the best offers for you...</p>
          </div>
        ) : availableCoupons.length > 0 ? (
          availableCoupons.map((item, index) => {
            const code =
              typeof item === "string"
                ? item
                : item?.code;

            if (!code) return null;

            const normalizedCode = String(code)
              .trim()
              .toUpperCase();

            if (!normalizedCode) return null;

            const isSelected =
              coupon.toUpperCase() === normalizedCode;

            const isApplied =
              activeCoupon?.code?.toUpperCase() ===
              normalizedCode;

            const minimumOrder = getMinimumOrder(item);

            return (
              <div
                className={`coupon-offer-card ${
                  isSelected ? "coupon-offer-selected" : ""
                }`}
                key={`${normalizedCode}-${index}`}
              >
                <div className="coupon-offer-left">
                  <span className="coupon-offer-icon">
                    %
                  </span>
                </div>

                <div className="coupon-offer-content">
                  <span className="coupon-discount-label">
                    {getDiscountLabel(item)}
                  </span>

                  <strong>{normalizedCode}</strong>

                  <p>
                    {getOfferDescription(item)}
                  </p>

                  {minimumOrder && (
                    <p>{minimumOrder}</p>
                  )}
                </div>

                <button
                  type="button"
                  className={`coupon-select-btn ${
                    isApplied ? "coupon-select-active" : ""
                  }`}
                  onClick={() => {
                    if (isApplied || applying) return;

                    handleSelectCoupon(normalizedCode);
                  }}
                  disabled={applying || isApplied}
                >
                  {isApplied
                    ? "Applied"
                    : isSelected
                      ? "Selected"
                      : "Select"}
                </button>
              </div>
            );
          })
        ) : (
          <div className="coupon-empty">
            <span>✦</span>
            <p>
              No active offers available right now.
            </p>
          </div>
        )}

      </div>

      {/* FOOTER */}
      <div className="coupon-footer-note">
        <span>♧</span>

        <p>
          Offers are subject to eligibility and applicable
          order conditions. Your savings will appear in
          the order summary.
        </p>
      </div>

    </div>
  );
}
