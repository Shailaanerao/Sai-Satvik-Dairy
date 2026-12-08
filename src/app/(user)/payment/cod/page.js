
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useCart } from "@/app/context/CartContext";
import { createOrder } from "@/lib/createOrder";

export default function CODPage() {
  const router = useRouter();

  const {
    cartItems,
    totalAmount,
    appliedCoupon,
    clearCart,
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const placeOrder = async () => {
    if (loading) return;

    if (!cartItems.length) {
      router.push("/cart");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Get saved delivery address.
      const savedAddress = sessionStorage.getItem(
        "checkoutAddress"
      );

      const savedSlot = sessionStorage.getItem(
        "checkoutDeliverySlot"
      );

      const address = savedAddress
        ? JSON.parse(savedAddress)
        : null;

      const deliverySlot = savedSlot
        ? JSON.parse(savedSlot)
        : null;

      // Validate delivery information.
      if (!address?.id) {
        throw new Error(
          "Please select a delivery address."
        );
      }

      if (!deliverySlot?.date || !deliverySlot?.time) {
        throw new Error(
          "Please select a delivery slot."
        );
      }

      // Create order using the secure backend.
      // Variant IDs and quantities are passed through createOrder.
      // Product prices are calculated by the database.
      const order = await createOrder({
        cartItems,
        address,
        deliverySlot,
        paymentMethod: "cod",
        couponCode: appliedCoupon?.code || null,
      });

      if (!order?.id) {
        throw new Error(
          "Order was created, but its confirmation ID is missing."
        );
      }

      // Save the server-created order.
      sessionStorage.setItem(
        "checkoutOrder",
        JSON.stringify(order)
      );

      // Clear cart only after successful order creation.
      clearCart();

      // Clear temporary checkout information.
      sessionStorage.removeItem("checkoutAddress");
      sessionStorage.removeItem("checkoutAddressId");
      sessionStorage.removeItem("checkoutDeliverySlot");

      // Navigate to order confirmation.
      router.push(
        `/order-confirmation?id=${order.id}`
      );
    } catch (orderError) {
      console.error(
        "Place COD order error:",
        orderError
      );

      setError(
        orderError?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const formattedAmount = Number(
    totalAmount || 0
  ).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <main className="payment-page">
      <div className="payment-form">
        <div className="payment-form-icon">
          💵
        </div>

        <h2>Cash on Delivery</h2>

        <p>
          Pay in cash when your Sai Satvik Dairy
          order arrives at your doorstep.
        </p>

        <div className="cod-info">
          <strong>Amount Payable</strong>

          <span>₹{formattedAmount}</span>
        </div>

        {appliedCoupon?.code && (
          <div className="cod-info">
            <strong>Applied Coupon</strong>

            <span>{appliedCoupon.code}</span>
          </div>
        )}

        {error && (
          <p
            role="alert"
            style={{
              marginTop: "12px",
              color: "#b00020",
            }}
          >
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={placeOrder}
          disabled={loading || cartItems.length === 0}
        >
          {loading ? "Placing Order..." : "Place Order"}
        </button>

        <p className="cod-security-note">
          🔒 Your order will be confirmed securely.
          Payment will be collected upon delivery.
        </p>
      </div>
    </main>
  );
}
