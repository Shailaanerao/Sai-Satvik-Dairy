

import supabase from "../config/supabase.js";

function normalizeCode(value) {
  return typeof value === "string"
    ? value.trim().toUpperCase()
    : "";
}

function calculateDiscount(coupon, subtotal) {
  let discount = 0;

  if (coupon.discount_type === "percentage") {
    discount = (subtotal * Number(coupon.discount_value)) / 100;

    if (coupon.maximum_discount != null) {
      discount = Math.min(
        discount,
        Number(coupon.maximum_discount)
      );
    }
  } else if (coupon.discount_type === "fixed") {
    discount = Number(coupon.discount_value);
  }

  return Math.round(
    Math.min(subtotal, discount) * 100
  ) / 100;
}

function couponIsInDateRange(coupon) {
  const now = Date.now();

  if (
    coupon.starts_at &&
    now < new Date(coupon.starts_at).getTime()
  ) {
    return false;
  }

  if (
    coupon.expires_at &&
    now >= new Date(coupon.expires_at).getTime()
  ) {
    return false;
  }

  return true;
}

async function getCustomerCouponStatus(coupon, userId) {
  const { count: totalRedemptions, error: totalError } =
    await supabase
      .from("coupon_redemptions")
      .select("id", { count: "exact", head: true })
      .eq("coupon_id", coupon.id);

  if (totalError) throw totalError;

  const { count: customerRedemptions, error: customerError } =
    await supabase
      .from("coupon_redemptions")
      .select("id", { count: "exact", head: true })
      .eq("coupon_id", coupon.id)
      .eq("user_id", userId);

  if (customerError) throw customerError;

  const { count: previousOrders, error: ordersError } =
    await supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);

  if (ordersError) throw ordersError;

  return {
    totalRedemptions: totalRedemptions ?? 0,
    customerRedemptions: customerRedemptions ?? 0,
    hasPreviousOrders: (previousOrders ?? 0) > 0,
  };
}

async function getCartSubtotal(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      error: "Add products to your cart first.",
    };
  }

  if (items.length > 100) {
    return {
      error: "Too many products in the cart.",
    };
  }

  const normalizedItems = [];
  const seenIds = new Set();

  for (const item of items) {
    const productId = Number(item?.productId);
    const quantity = Number(item?.quantity);

    if (
      !Number.isSafeInteger(productId) ||
      productId < 1 ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 1000
    ) {
      return {
        error: "Invalid product or quantity in cart.",
      };
    }

    if (seenIds.has(productId)) {
      return {
        error: "Duplicate products are not allowed.",
      };
    }

    seenIds.add(productId);
    normalizedItems.push({ productId, quantity });
  }

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, price, is_active, stock_quantity")
    .in(
      "id",
      normalizedItems.map((item) => item.productId)
    );

  if (error) throw error;

  if (!products || products.length !== normalizedItems.length) {
    return {
      error: "One or more products are unavailable.",
    };
  }

  const productMap = new Map(
    products.map((product) => [
      Number(product.id),
      product,
    ])
  );

  let subtotal = 0;

  for (const item of normalizedItems) {
    const product = productMap.get(item.productId);

    if (!product || !product.is_active) {
      return {
        error: "One or more products are unavailable.",
      };
    }

    if (
      Number(product.stock_quantity ?? 0) <
      item.quantity
    ) {
      return {
        error: `${product.name} does not have enough stock.`,
      };
    }

    const price = Number(product.price);

    if (!Number.isFinite(price) || price < 0) {
      return {
        error: "Invalid product price.",
      };
    }

    subtotal += price * item.quantity;
  }

  return {
    subtotal: Math.round(subtotal * 100) / 100,
  };
}

/*
 * GET /api/coupons
 *
 * Returns active coupons for the signed-in customer.
 * The subtotal-specific validation happens separately.
 */
export async function getAvailableCoupons(req, res) {
  try {
    const { data: coupons, error } = await supabase
      .from("coupons")
      .select(
        "id, code, description, discount_type, discount_value, minimum_order_amount, maximum_discount, starts_at, expires_at, is_welcome_offer"
      )
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const now = Date.now();
    const available = [];

    for (const coupon of coupons ?? []) {
      if (!couponIsInDateRange(coupon)) continue;

      if (
        coupon.is_welcome_offer ||
        coupon.per_customer_limit
      ) {
        const { data: fullCoupon, error: detailError } =
          await supabase
            .from("coupons")
            .select("id, per_customer_limit, usage_limit")
            .eq("id", coupon.id)
            .single();

        if (detailError) throw detailError;

        const status = await getCustomerCouponStatus(
          {
            ...coupon,
            ...fullCoupon,
          },
          req.user.id
        );

        if (
          fullCoupon.usage_limit != null &&
          status.totalRedemptions >= fullCoupon.usage_limit
        ) {
          continue;
        }

        if (
          status.customerRedemptions >=
          fullCoupon.per_customer_limit
        ) {
          continue;
        }

        if (
          coupon.is_welcome_offer &&
          status.hasPreviousOrders
        ) {
          continue;
        }
      }

      available.push(coupon);
    }

    return res.json({
      success: true,
      coupons: available,
    });
  } catch (error) {
    console.error("Get available coupons error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load coupons.",
    });
  }
}

/*
 * POST /api/coupons/validate
 *
 * Body:
 * {
 *   "code": "WELCOME10",
 *   "items": [
 *     { "productId": 1, "quantity": 2 }
 *   ]
 * }
 *
 * Subtotal and discount are calculated from database prices.
 */
export async function validateCoupon(req, res) {
  try {
    const code = normalizeCode(req.body?.code);
    const items = req.body?.items;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Enter a coupon code.",
      });
    }

    const cart = await getCartSubtotal(items);

    if (cart.error) {
      return res.status(400).json({
        success: false,
        message: cart.error,
      });
    }

    const { data: coupon, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (error) throw error;

    if (!coupon || !coupon.is_active) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon code.",
      });
    }

    if (!couponIsInDateRange(coupon)) {
      return res.status(400).json({
        success: false,
        message: "This coupon is not currently valid.",
      });
    }

    const subtotal = cart.subtotal;

    if (subtotal < Number(coupon.minimum_order_amount)) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount for this coupon is ₹${Number(
          coupon.minimum_order_amount
        ).toFixed(2)}.`,
      });
    }

    const status = await getCustomerCouponStatus(
      coupon,
      req.user.id
    );

    if (
      coupon.usage_limit != null &&
      status.totalRedemptions >= coupon.usage_limit
    ) {
      return res.status(400).json({
        success: false,
        message: "This coupon has reached its usage limit.",
      });
    }

    if (
      status.customerRedemptions >=
      coupon.per_customer_limit
    ) {
      return res.status(400).json({
        success: false,
        message: "You have already used this coupon the maximum number of times.",
      });
    }

    if (
      coupon.is_welcome_offer &&
      status.hasPreviousOrders
    ) {
      return res.status(400).json({
        success: false,
        message: "Welcome offers are available to new customers only.",
      });
    }

    const discount = calculateDiscount(coupon, subtotal);

    return res.json({
      success: true,
      message: "Coupon applied successfully.",
      coupon: {
        id: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discount_type,
        discountValue: Number(coupon.discount_value),
        minimumOrderAmount: Number(coupon.minimum_order_amount),
        maximumDiscount:
          coupon.maximum_discount == null
            ? null
            : Number(coupon.maximum_discount),
      },
      subtotal,
      discount,
    });
  } catch (error) {
    console.error("Validate coupon error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to validate coupon.",
    });
  }
}

/*
 * GET /api/admin/coupons
 */
export async function getAdminCoupons(req, res) {
  try {
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return res.json({
      success: true,
      coupons: data ?? [],
    });
  } catch (error) {
    console.error("Admin list coupons error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load coupons.",
    });
  }
}

/*
 * POST /api/admin/coupons
 */
export async function createCoupon(req, res) {
  try {
    const input = req.body ?? {};

    const code = normalizeCode(input.code);
    const discountType = input.discountType;
    const discountValue = Number(input.discountValue);
    const minimumOrderAmount = Number(
      input.minimumOrderAmount ?? 0
    );
    const maximumDiscount =
      input.maximumDiscount == null ||
      input.maximumDiscount === ""
        ? null
        : Number(input.maximumDiscount);
    const usageLimit =
      input.usageLimit == null || input.usageLimit === ""
        ? null
        : Number(input.usageLimit);
    const perCustomerLimit = Number(
      input.perCustomerLimit ?? 1
    );

    if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: "Code must be 3–40 characters using letters, numbers, hyphens or underscores.",
      });
    }

    if (
      !["percentage", "fixed"].includes(discountType) ||
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      (discountType === "percentage" && discountValue > 100) ||
      !Number.isFinite(minimumOrderAmount) ||
      minimumOrderAmount < 0 ||
      (maximumDiscount !== null &&
        (!Number.isFinite(maximumDiscount) ||
          maximumDiscount <= 0)) ||
      (usageLimit !== null &&
        (!Number.isSafeInteger(usageLimit) || usageLimit < 1)) ||
      !Number.isSafeInteger(perCustomerLimit) ||
      perCustomerLimit < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon settings.",
      });
    }

    const row = {
      code,
      description:
        typeof input.description === "string"
          ? input.description.trim() || null
          : null,
      discount_type: discountType,
      discount_value: discountValue,
      minimum_order_amount: minimumOrderAmount,
      maximum_discount: maximumDiscount,
      starts_at: input.startsAt || null,
      expires_at: input.expiresAt || null,
      is_active: input.isActive ?? true,
      is_welcome_offer: input.isWelcomeOffer ?? false,
      usage_limit: usageLimit,
      per_customer_limit: perCustomerLimit,
      updated_at: new Date().toISOString(),
    };

    if (
      typeof row.is_active !== "boolean" ||
      typeof row.is_welcome_offer !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon status settings.",
      });
    }

    if (
      row.starts_at &&
      row.expires_at &&
      new Date(row.expires_at) <= new Date(row.starts_at)
    ) {
      return res.status(400).json({
        success: false,
        message: "Expiry date must be later than the start date.",
      });
    }

    const { data, error } = await supabase
      .from("coupons")
      .insert(row)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          success: false,
          message: "That coupon code already exists.",
        });
      }

      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully.",
      coupon: data,
    });
  } catch (error) {
    console.error("Create coupon error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create coupon.",
    });
  }
}

/*
 * PUT /api/admin/coupons/:id
 */
export async function updateCoupon(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID.",
      });
    }

    const input = req.body ?? {};
    const updates = {};

    if (input.code !== undefined) {
      const code = normalizeCode(input.code);

      if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
        return res.status(400).json({
          success: false,
          message: "Invalid coupon code.",
        });
      }

      updates.code = code;
    }

    const fieldMap = {
      description: "description",
      discountType: "discount_type",
      discountValue: "discount_value",
      minimumOrderAmount: "minimum_order_amount",
      maximumDiscount: "maximum_discount",
      startsAt: "starts_at",
      expiresAt: "expires_at",
      isActive: "is_active",
      isWelcomeOffer: "is_welcome_offer",
      usageLimit: "usage_limit",
      perCustomerLimit: "per_customer_limit",
    };

    for (const [inputKey, dbKey] of Object.entries(fieldMap)) {
      if (input[inputKey] !== undefined) {
        updates[dbKey] = input[inputKey];
      }
    }

    if (updates.discount_type !== undefined &&
        !["percentage", "fixed"].includes(updates.discount_type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount type.",
      });
    }

    if (
      updates.discount_value !== undefined &&
      (!Number.isFinite(Number(updates.discount_value)) ||
        Number(updates.discount_value) <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount value must be greater than zero.",
      });
    }

    if (updates.discount_value !== undefined) {
      updates.discount_value = Number(updates.discount_value);
    }

    if (updates.minimum_order_amount !== undefined) {
      updates.minimum_order_amount = Number(
        updates.minimum_order_amount
      );

      if (
        !Number.isFinite(updates.minimum_order_amount) ||
        updates.minimum_order_amount < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum order amount cannot be negative.",
        });
      }
    }

    if (updates.maximum_discount !== undefined) {
      updates.maximum_discount =
        updates.maximum_discount === "" ||
        updates.maximum_discount === null
          ? null
          : Number(updates.maximum_discount);

      if (
        updates.maximum_discount !== null &&
        (!Number.isFinite(updates.maximum_discount) ||
          updates.maximum_discount <= 0)
      ) {
        return res.status(400).json({
          success: false,
          message: "Maximum discount must be greater than zero.",
        });
      }
    }

    if (updates.usage_limit !== undefined) {
      updates.usage_limit =
        updates.usage_limit === "" ||
        updates.usage_limit === null
          ? null
          : Number(updates.usage_limit);

      if (
        updates.usage_limit !== null &&
        (!Number.isSafeInteger(updates.usage_limit) ||
          updates.usage_limit < 1)
      ) {
        return res.status(400).json({
          success: false,
          message: "Usage limit must be a positive whole number.",
        });
      }
    }

    if (updates.per_customer_limit !== undefined) {
      updates.per_customer_limit = Number(
        updates.per_customer_limit
      );

      if (
        !Number.isSafeInteger(updates.per_customer_limit) ||
        updates.per_customer_limit < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Per-customer limit must be a positive whole number.",
        });
      }
    }

    if (
      updates.is_active !== undefined &&
      typeof updates.is_active !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid active status.",
      });
    }

    if (
      updates.is_welcome_offer !== undefined &&
      typeof updates.is_welcome_offer !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid welcome-offer setting.",
      });
    }

    if (updates.starts_at === "") updates.starts_at = null;
    if (updates.expires_at === "") updates.expires_at = null;

    if (
      updates.starts_at &&
      updates.expires_at &&
      new Date(updates.expires_at) <= new Date(updates.starts_at)
    ) {
      return res.status(400).json({
        success: false,
        message: "Expiry date must be later than the start date.",
      });
    }

    // Read current settings to validate the final combined values.
    const { data: current, error: currentError } =
      await supabase
        .from("coupons")
        .select("discount_type, discount_value")
        .eq("id", id)
        .maybeSingle();

    if (currentError) throw currentError;

    if (!current) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    const finalType =
      updates.discount_type ?? current.discount_type;
    const finalValue = Number(
      updates.discount_value ?? current.discount_value
    );

    if (
      finalType === "percentage" &&
      finalValue > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Percentage discount cannot exceed 100.",
      });
    }

    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from("coupons")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          success: false,
          message: "That coupon code already exists.",
        });
      }

      throw error;
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    return res.json({
      success: true,
      message: "Coupon updated successfully.",
      coupon: data,
    });
  } catch (error) {
    console.error("Update coupon error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update coupon.",
    });
  }
}

/*
 * PATCH /api/admin/coupons/:id/status
 *
 * Body: { "isActive": false }
 */
export async function updateCouponStatus(req, res) {
  try {
    const id = Number(req.params.id);
    const { isActive } = req.body ?? {};

    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      typeof isActive !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid coupon ID and isActive boolean.",
      });
    }

    const { data, error } = await supabase
      .from("coupons")
      .update({
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    return res.json({
      success: true,
      message: isActive
        ? "Coupon activated."
        : "Coupon deactivated.",
      coupon: data,
    });
  } catch (error) {
    console.error("Update coupon status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update coupon status.",
    });
  }
}
