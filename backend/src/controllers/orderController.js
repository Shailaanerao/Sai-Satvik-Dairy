
import supabase from "../config/supabase.js";

/*
 * =========================================
 * GET ALL CUSTOMER ORDERS
 * =========================================
 */

async function getOrders(req, res) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const {
      data: orders,
      error,
    } = await supabase
      .from("orders")
      .select(`
        id,
        public_order_code,
        user_id,
        status,
        payment_status,
        payment_method,
        subtotal,
        discount,
        delivery_charge,
        total_amount,
        coupon_code,
        shipping_address,
        created_at,
        updated_at,
        order_items (
          id,
          product_id,
          product_name,
          variant_id,
          variant_label,
          quantity,
          unit_price,
          total_price
        )
      `)
      .eq("user_id", userId)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error("Get orders database error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch orders",
      });
    }

    return res.json({
      success: true,
      orders: orders || [],
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
}

/*
 * =========================================
 * GET ONE CUSTOMER ORDER BY PUBLIC CODE
 * =========================================
 */

async function getOrderById(req, res) {
  try {
    const userId = req.user?.id;
    const { orderCode } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (
      !orderCode ||
      typeof orderCode !== "string" ||
      !/^ord[a-f0-9]{20}$/i.test(orderCode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid order code is required",
      });
    }

    const {
      data: order,
      error,
    } = await supabase
      .from("orders")
      .select(`
        id,
        public_order_code,
        user_id,
        status,
        payment_status,
        payment_method,
        subtotal,
        discount,
        delivery_charge,
        total_amount,
        coupon_code,
        shipping_address,
        created_at,
        updated_at,
        order_items (
          id,
          product_id,
          product_name,
          variant_id,
          variant_label,
          quantity,
          unit_price,
          total_price
        )
      `)
      .eq("public_order_code", orderCode)
      .eq("user_id", userId)
      .single();

    if (error || !order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Get product details for clickable product links.
    const productIds = [
      ...new Set(
        (order.order_items || [])
          .map((item) => item.product_id)
          .filter(Boolean)
      ),
    ];

    let productsById = {};

    if (productIds.length > 0) {
      const {
        data: products,
        error: productsError,
      } = await supabase
        .from("products")
        .select("id, slug, image_url")
        .in("id", productIds);

      if (productsError) {
        console.error(
          "Order product details error:",
          productsError
        );
      } else {
        productsById = Object.fromEntries(
          (products || []).map((product) => [
            product.id,
            product,
          ])
        );
      }
    }

    const enrichedOrder = {
      ...order,

      order_items: (order.order_items || []).map(
        (item) => ({
          ...item,

          product_slug:
            productsById[item.product_id]?.slug || null,

          product_image:
            productsById[item.product_id]?.image_url || null,
        })
      ),
    };

    return res.json({
      success: true,
      order: enrichedOrder,
    });
  } catch (error) {
    console.error("Get order by public code error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order",
    });
  }
}

/*
 * =========================================
 * CREATE ORDER
 * =========================================
 *
 * Supports:
 * - Legacy products without variants
 * - Products with selected variants
 * - Multiple sizes of the same product
 *
 * Database calculates all prices and stock.
 */

async function createOrder(req, res) {
  try {
    // Always obtain customer identity from verified authentication.
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const {
      items,
      addressId,
      deliveryDate,
      deliveryTime,
      paymentMethod,
      couponCode,
    } = req.body ?? {};

    // Validate cart size.
    const MAX_CART_ITEMS = 50;
    const MAX_ITEM_QUANTITY = 1000;

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > MAX_CART_ITEMS
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Your cart must contain between 1 and 50 items.",
      });
    }

    // Validate address ID.
    if (
      !["string", "number"].includes(typeof addressId) ||
      String(addressId).trim() === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid delivery address is required.",
      });
    }

    const numericAddressId = Number(addressId);

    if (
      !Number.isSafeInteger(numericAddressId) ||
      numericAddressId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid delivery address is required.",
      });
    }

    // Validate delivery date.
    if (
      typeof deliveryDate !== "string" ||
      !deliveryDate.trim() ||
      deliveryDate.trim().length > 20
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid delivery date is required.",
      });
    }

    // Validate delivery time.
    if (
      typeof deliveryTime !== "string" ||
      !deliveryTime.trim() ||
      deliveryTime.trim().length > 60
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid delivery time is required.",
      });
    }

    const safeDeliveryDate = deliveryDate.trim();
    const safeDeliveryTime = deliveryTime.trim();

    // Validate payment method.
    const safePaymentMethod =
      paymentMethod === undefined ||
      paymentMethod === null ||
      paymentMethod === ""
        ? "cod"
        : typeof paymentMethod === "string"
          ? paymentMethod.trim().toLowerCase()
          : null;

    const allowedPaymentMethods = [
      "cod",
      "upi",
      "card",
      "netbanking",
    ];

    if (
      !safePaymentMethod ||
      !allowedPaymentMethods.includes(safePaymentMethod)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    // Validate coupon input.
    let safeCouponCode = null;

    if (
      couponCode !== undefined &&
      couponCode !== null &&
      couponCode !== ""
    ) {
      if (
        typeof couponCode !== "string" ||
        couponCode.trim().length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid coupon code.",
        });
      }

      safeCouponCode =
        couponCode.trim().toUpperCase() || null;
    }

    // Validate and normalize each cart item.
    const normalizedItems = [];

    for (const item of items) {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product information.",
        });
      }

      const rawProductId = item.productId;
      const rawQuantity = item.quantity;
      const rawVariantId = item.variantId ?? null;

      if (
        !["string", "number"].includes(typeof rawProductId) ||
        !["string", "number"].includes(typeof rawQuantity)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product information.",
        });
      }

      const productId = Number(rawProductId);
      const quantity = Number(rawQuantity);

      let variantId = null;

      if (rawVariantId !== null && rawVariantId !== "") {
        if (
          !["string", "number"].includes(typeof rawVariantId)
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid product variant.",
          });
        }

        variantId = Number(rawVariantId);
      }

      if (
        !Number.isSafeInteger(productId) ||
        productId < 1 ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_ITEM_QUANTITY ||
        (
          variantId !== null &&
          (
            !Number.isSafeInteger(variantId) ||
            variantId < 1
          )
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product information.",
        });
      }

      normalizedItems.push({
        productId,
        quantity,
        variantId,
      });
    }

    // Create the order using the trusted database function.
    // Never accept prices, discounts, totals or stock values
    // from the customer's request.
    const {
      data: orderIdData,
      error: rpcError,
    } = await supabase.rpc("create_order_secure", {
      p_user_id: userId,
      p_address_id: numericAddressId,
      p_items: normalizedItems,
      p_delivery_date: safeDeliveryDate,
      p_delivery_time: safeDeliveryTime,
      p_payment_method: safePaymentMethod,
      p_coupon_code: safeCouponCode,
    });

    if (rpcError) {
      console.error(
        "Secure order creation error:",
        rpcError
      );

      const rpcMessage =
        typeof rpcError.message === "string"
          ? rpcError.message
          : "";

      if (rpcMessage.startsWith("ORDER_VALIDATION:")) {
        return res.status(400).json({
          success: false,
          message: rpcMessage
            .replace("ORDER_VALIDATION:", "")
            .trim(),
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to create order.",
      });
    }

    // Validate the database-generated order ID.
    const orderId = Number(orderIdData);

    if (
      !Number.isSafeInteger(orderId) ||
      orderId < 1
    ) {
      console.error(
        "Invalid order ID returned from database:",
        orderIdData
      );

      return res.status(500).json({
        success: false,
        message:
          "Order was created but could not be retrieved.",
      });
    }

    // Retrieve only the order belonging to this customer.
    const {
      data: order,
      error: orderError,
    } = await supabase
      .from("orders")
      .select(`
        id,
        public_order_code,
        user_id,
        status,
        payment_status,
        payment_method,
        subtotal,
        discount,
        delivery_charge,
        total_amount,
        coupon_code,
        shipping_address,
        created_at,
        updated_at,
        order_items (
          id,
          order_id,
          product_id,
          product_name,
          variant_id,
          variant_label,
          quantity,
          unit_price,
          total_price,
          created_at
        )
      `)
      .eq("id", orderId)
      .eq("user_id", userId)
      .single();

    if (orderError || !order) {
      console.error(
        "Fetch newly created order error:",
        orderError
      );

      return res.status(500).json({
        success: false,
        message:
          "Order was created but could not be retrieved.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
}

/*
 * =========================================
 * CANCEL ORDER BY PUBLIC CODE
 * =========================================
 *
 * Customers can cancel only their own
 * orders and only while the order is
 * still pending.
 */

async function cancelOrder(req, res) {
  try {
    const userId = req.user?.id;
    const { orderCode } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      typeof orderCode !== "string" ||
      !/^ord[a-f0-9]{20}$/i.test(orderCode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid order code is required.",
      });
    }

    // Verify that this order belongs to the authenticated customer.
    const {
      data: existingOrder,
      error: findError,
    } = await supabase
      .from("orders")
      .select("id, public_order_code, status")
      .eq("public_order_code", orderCode)
      .eq("user_id", userId)
      .maybeSingle();

    if (findError) {
      console.error(
        "Find order before cancellation error:",
        findError
      );

      return res.status(500).json({
        success: false,
        message: "Unable to verify this order.",
      });
    }

    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Cancel through the secure database function.
    // It validates the cancellation and restores stock transactionally.
    const {
      data: cancellationResult,
      error: cancellationError,
    } = await supabase.rpc("cancel_order_secure", {
      p_public_order_code: orderCode,
      p_actor_id: userId,
      p_actor_role: "customer",
      p_cancellation_reason: "customer_request",
    });

    if (cancellationError) {
      console.error(
        "Secure customer cancellation error:",
        cancellationError
      );

      const message =
        cancellationError.message || "";

      const isBusinessRuleError =
        /invalid cancellation request|cannot be cancelled|only pending|already cancelled|not found|not authorized|not allowed|delivered orders|invalid admin cancellation reason|out-for-delivery orders require delivery refusal|admin authorization failed|customer cancellation is not allowed|invalid order item quantity|no order items found/i.test(
          message
        );

      return res.status(
        isBusinessRuleError ? 400 : 500
      ).json({
        success: false,
        message: isBusinessRuleError
          ? "This order cannot be cancelled under the current cancellation rules."
          : "Unable to cancel the order. Please try again.",
      });
    }

    if (
      !cancellationResult ||
      cancellationResult.success !== true
    ) {
      return res.status(400).json({
        success: false,
        message:
          "The order cancellation could not be completed.",
      });
    }

    // Fetch the updated order for the customer interface.
    const {
      data: updatedOrder,
      error: fetchError,
    } = await supabase
      .from("orders")
      .select(`
        id,
        public_order_code,
        status,
        payment_status,
        payment_method,
        subtotal,
        discount,
        delivery_charge,
        total_amount,
        shipping_address,
        created_at,
        updated_at
      `)
      .eq("public_order_code", orderCode)
      .eq("user_id", userId)
      .single();

    if (fetchError || !updatedOrder) {
      console.error(
        "Fetch cancelled order error:",
        fetchError
      );

      return res.status(500).json({
        success: false,
        message:
          "Order was cancelled but could not be retrieved.",
      });
    }

    return res.json({
      success: true,
      message: "Order cancelled successfully.",
      order: updatedOrder,
      cancellation: cancellationResult,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel order.",
    });
  }
}

/*
 * =========================================
 * ORDER TRACKING BY PUBLIC CODE
 * =========================================
 */

async function getOrderTracking(req, res) {
  try {
    const userId = req.user?.id;
    const { orderCode } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (
      !orderCode ||
      typeof orderCode !== "string" ||
      !/^ord[a-f0-9]{20}$/i.test(orderCode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid order code is required",
      });
    }

    const {
      data: order,
      error,
    } = await supabase
      .from("orders")
      .select(`
        id,
        public_order_code,
        status,
        payment_status,
        created_at,
        updated_at
      `)
      .eq("public_order_code", orderCode)
      .eq("user_id", userId)
      .single();

    if (error || !order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const trackingSteps = [
      "pending",
      "confirmed",
      "processing",
      "out_for_delivery",
      "delivered",
    ];

    const currentIndex =
      trackingSteps.indexOf(order.status);

    const tracking = trackingSteps.map(
      (status, index) => ({
        status,

        completed:
          order.status === "cancelled"
            ? false
            : currentIndex >= index,

        current:
          order.status === status,
      })
    );

    return res.json({
      success: true,

      tracking: {
        orderId: order.id,

        publicOrderCode: order.public_order_code,

        status: order.status,

        paymentStatus: order.payment_status,

        createdAt: order.created_at,

        updatedAt: order.updated_at,

        steps: tracking,
      },
    });
  } catch (error) {
    console.error(
      "Get order tracking error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order tracking",
    });
  }
}

/*
 * =========================================
 * EXPORTS
 * =========================================
 */

export {
  getOrders,
  getOrderById,
  createOrder,
  cancelOrder,
  getOrderTracking,
};
