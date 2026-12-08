
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import CouponBox from "@/components/ui/Coupon/CouponBox";
import { useCart } from "@/app/context/CartContext";
import useAuth from "@/hooks/useAuth";

import "@/components/ui/Coupon/coupon.css";
import "./checkout.css";

function CheckoutIcon({ name, size = 22 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "bag":
      return (
        <svg {...common}>
          <path d="M5 8h14l1 12H4L5 8Z" />
          <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        </svg>
      );

    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "truck":
      return (
        <svg {...common}>
          <path d="M3 6h11v11H3z" />
          <path d="M14 10h4l3 3v4h-7z" />
          <circle cx="7.5" cy="18" r="1.5" />
          <circle cx="17.5" cy="18" r="1.5" />
        </svg>
      );

    case "tag":
      return (
        <svg {...common}>
          <path d="m20 13-7 7L3 10V3h7l10 10Z" />
          <circle cx="7.5" cy="7.5" r="1" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );

    case "lock":
      return (
        <svg {...common}>
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
      );

    default:
      return null;
  }
}

function formatPrice(value) {
  const amount = Number(value);

  return (Number.isFinite(amount) ? amount : 0).toLocaleString(
    "en-IN",
    {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }
  );
}

export default function CheckoutPage() {
  const router = useRouter();

  const {
    cartItems,
    subtotal,
    deliveryCharge,
    discount,
    totalAmount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login?redirect=/checkout");
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <main className="checkout-page checkout-state-page">
        <div className="checkout-state-card">
          <div className="checkout-state-icon checkout-loading-icon">
            <CheckoutIcon name="bag" size={30} />
          </div>
          <h1>Preparing your checkout</h1>
          <p>Just a moment while we check your account.</p>
          <div className="checkout-loading-bar" />
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="checkout-page checkout-state-page">
        <div className="checkout-state-card">
          <div className="checkout-state-icon">
            <CheckoutIcon name="bag" size={30} />
          </div>
          <h1>Your basket is waiting</h1>
          <p>
            Your cart is currently empty. Explore our dairy products
            and add your favourites to continue.
          </p>
          <button
            type="button"
            className="checkout-primary-button"
            onClick={() => router.push("/products")}
          >
            Explore products
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <header className="checkout-header">
        <div className="checkout-eyebrow">
          <span className="checkout-eyebrow-dot" />
          SAI SATVIK DAIRY
        </div>

        <h1>Almost there, <span>freshness awaits.</span></h1>

        <p className="checkout-header-description">
          Review your order and savings before continuing.
        </p>

        <div
          className="checkout-progress"
          aria-label="Checkout progress: checkout, delivery address, payment, confirmation"
        >
          <div className="checkout-progress-step checkout-progress-active">
            <span className="checkout-step-number">1</span>
            <span>Checkout</span>
          </div>

          <span className="checkout-progress-line" />

          <div className="checkout-progress-step">
            <span className="checkout-step-number">2</span>
            <span>Address</span>
          </div>

          <span className="checkout-progress-line" />

          <div className="checkout-progress-step">
            <span className="checkout-step-number">3</span>
            <span>Payment</span>
          </div>
        </div>
      </header>

      <div className="checkout-layout">
        <section className="checkout-main-column">
          <div className="checkout-section-heading">
            <div className="checkout-heading-icon">
              <CheckoutIcon name="bag" />
            </div>
            <div>
              <h2>Your order</h2>
              <p>
                {cartItems.length}{" "}
                {cartItems.length === 1 ? "product" : "products"} in
                your basket
              </p>
            </div>
          </div>

          <div className="checkout-benefit-strip">
            <div className="checkout-benefit-icon">
              <CheckoutIcon name="truck" size={21} />
            </div>
            <div>
              <strong>Freshness delivered to your door</strong>
              <span>
                Carefully handled dairy products, from us to you.
              </span>
            </div>
          </div>

          <section className="checkout-coupon-section">
            <div className="checkout-section-heading checkout-coupon-heading">
              <div className="checkout-heading-icon">
                <CheckoutIcon name="tag" />
              </div>
              <div>
                <h2>Offers & savings</h2>
                <p>Have a coupon? Apply it to your order.</p>
              </div>
            </div>

            <div className="checkout-coupon-box">
              <CouponBox
                activeCoupon={appliedCoupon}
                onApply={applyCoupon}
                onRemove={removeCoupon}
              />
            </div>
          </section>

          <div className="checkout-trust-note">
            <CheckoutIcon name="shield" size={21} />
            <div>
              <strong>Your order, your peace of mind</strong>
              <p>
                Review your final amount before proceeding to the
                next step.
              </p>
            </div>
          </div>
        </section>

        <aside className="checkout-summary-card">
          <div className="checkout-summary-header">
            <div>
              <span className="checkout-summary-kicker">
                YOUR CHECKOUT
              </span>
              <h2>Order summary</h2>
            </div>

            <div className="checkout-summary-bag">
              <CheckoutIcon name="bag" size={23} />
            </div>
          </div>

          <div className="checkout-summary-items">
            <div className="checkout-summary-row">
              <span>Subtotal</span>
              <strong>₹{formatPrice(subtotal)}</strong>
            </div>

            <div className="checkout-summary-row">
              <span>Delivery fee</span>
              <strong
                className={
                  Number(deliveryCharge) === 0
                    ? "checkout-free-label"
                    : ""
                }
              >
                {Number(deliveryCharge) === 0
                  ? "FREE"
                  : `₹${formatPrice(deliveryCharge)}`}
              </strong>
            </div>

            {Number(discount) > 0 && (
              <div className="checkout-summary-row checkout-discount-row">
                <span>
                  <CheckoutIcon name="tag" size={15} />
                  Your savings
                </span>
                <strong>-₹{formatPrice(discount)}</strong>
              </div>
            )}
          </div>

          {Number(deliveryCharge) === 0 && (
            <div className="checkout-free-delivery">
              <CheckoutIcon name="check" size={17} />
              You&apos;ve got free delivery!
            </div>
          )}

          <div className="checkout-total-row">
            <div>
              <span>Total payable</span>
              <small>Inclusive of applicable charges</small>
            </div>
            <strong>₹{formatPrice(totalAmount)}</strong>
          </div>

          <button
            type="button"
            className="checkout-primary-button checkout-continue-button"
            onClick={() => router.push("/address")}
          >
            Continue to delivery address
            <span className="checkout-button-arrow" aria-hidden="true">
              →
            </span>
          </button>

          <div className="checkout-secure-note">
            <CheckoutIcon name="lock" size={16} />
            <span>Secure checkout · No payment taken yet</span>
          </div>

          <div className="checkout-summary-footer">
            <span>Made with care</span>
            <span className="checkout-footer-heart" aria-hidden="true">
              ♥
            </span>
            <span>by Sai Satvik Dairy</span>
          </div>
        </aside>
      </div>
    </main>
  );
}
