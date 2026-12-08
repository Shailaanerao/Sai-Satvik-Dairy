
import supabase from "../config/supabase.js";

const VARIANT_FIELDS = `
  id,
  product_id,
  label,
  sku,
  price,
  old_price,
  stock_quantity,
  is_active,
  sort_order,
  created_at,
  updated_at
`;

function validateVariant(data, partial = false) {
  const errors = [];

  if (!partial || data.label !== undefined) {
    if (
      typeof data.label !== "string" ||
      !data.label.trim()
    ) {
      errors.push("A valid variant label is required");
    }
  }

  if (!partial || data.price !== undefined) {
    const price = Number(data.price);

    if (
      data.price === undefined ||
      data.price === null ||
      data.price === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      errors.push("A valid variant price is required");
    }
  }

  if (
    data.oldPrice !== undefined &&
    data.oldPrice !== null &&
    data.oldPrice !== ""
  ) {
    const oldPrice = Number(data.oldPrice);

    if (
      !Number.isFinite(oldPrice) ||
      oldPrice < 0
    ) {
      errors.push("Invalid old price");
    }
  }

  if (
    !partial ||
    data.stockQuantity !== undefined
  ) {
    const stock = Number(data.stockQuantity ?? 0);

    if (
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      errors.push("Stock must be a non-negative integer");
    }
  }

  if (
    data.sortOrder !== undefined &&
    (
      !Number.isInteger(Number(data.sortOrder)) ||
      Number(data.sortOrder) < 0
    )
  ) {
    errors.push("Sort order must be a non-negative integer");
  }

  return errors;
}

function toDatabaseVariant(data) {
  return {
    label: data.label.trim(),
    sku: data.sku?.trim() || null,
    price: Number(data.price),

    old_price:
      data.oldPrice === undefined ||
      data.oldPrice === null ||
      data.oldPrice === ""
        ? null
        : Number(data.oldPrice),

    stock_quantity:
      data.stockQuantity === undefined
        ? 0
        : Number(data.stockQuantity),

    is_active:
      data.isActive === undefined
        ? true
        : Boolean(data.isActive),

    sort_order:
      data.sortOrder === undefined
        ? 0
        : Number(data.sortOrder),
  };
}

// GET /admin/products/:id/variants
async function getProductVariants(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const {
      data: product,
      error: productError,
    } = await supabase
      .from("products")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (productError) {
      throw productError;
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const {
      data: variants,
      error,
    } = await supabase
      .from("product_variants")
      .select(VARIANT_FIELDS)
      .eq("product_id", id)
      .order("sort_order", {
        ascending: true,
      })
      .order("id", {
        ascending: true,
      });

    if (error) {
      throw error;
    }

    return res.json({
      success: true,
      variants: variants || [],
    });
  } catch (error) {
    console.error("Get product variants error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product variants",
    });
  }
}

// POST /admin/products/:id/variants
async function createProductVariant(req, res) {
  try {
    const { id } = req.params;
    const errors = validateVariant(req.body);

    if (errors.length) {
      return res.status(400).json({
        success: false,
        message: errors[0],
      });
    }

    const {
      data: product,
      error: productError,
    } = await supabase
      .from("products")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (productError) {
      throw productError;
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const variantData = {
      product_id: Number(id),
      ...toDatabaseVariant(req.body),
    };

    const {
      data: variant,
      error,
    } = await supabase
      .from("product_variants")
      .insert(variantData)
      .select(VARIANT_FIELDS)
      .single();

    if (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          success: false,
          message:
            "This size label or SKU already exists for this product",
        });
      }

      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Product variant created successfully",
      variant,
    });
  } catch (error) {
    console.error("Create product variant error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create product variant",
    });
  }
}

// PUT /admin/products/:id/variants/:variantId
async function updateProductVariant(req, res) {
  try {
    const { id, variantId } = req.params;
    const errors = validateVariant(req.body, true);

    if (errors.length) {
      return res.status(400).json({
        success: false,
        message: errors[0],
      });
    }

    const updates = {};

    if (req.body.label !== undefined) {
      updates.label = req.body.label.trim();
    }

    if (req.body.sku !== undefined) {
      updates.sku = req.body.sku?.trim() || null;
    }

    if (req.body.price !== undefined) {
      updates.price = Number(req.body.price);
    }

    if (req.body.oldPrice !== undefined) {
      updates.old_price =
        req.body.oldPrice === null ||
        req.body.oldPrice === ""
          ? null
          : Number(req.body.oldPrice);
    }

    if (req.body.stockQuantity !== undefined) {
      updates.stock_quantity =
        Number(req.body.stockQuantity);
    }

    if (req.body.isActive !== undefined) {
      if (typeof req.body.isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false",
        });
      }

      updates.is_active = req.body.isActive;
    }

    if (req.body.sortOrder !== undefined) {
      updates.sort_order = Number(req.body.sortOrder);
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "No variant changes provided",
      });
    }

    const {
      data: variant,
      error,
    } = await supabase
      .from("product_variants")
      .update(updates)
      .eq("id", variantId)
      .eq("product_id", id)
      .select(VARIANT_FIELDS)
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          success: false,
          message:
            "This size label or SKU already exists for this product",
        });
      }

      throw error;
    }

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found",
      });
    }

    return res.json({
      success: true,
      message: "Product variant updated successfully",
      variant,
    });
  } catch (error) {
    console.error("Update product variant error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product variant",
    });
  }
}

// PATCH /admin/products/:id/variants/:variantId/status
async function updateProductVariantStatus(req, res) {
  try {
    const { id, variantId } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const {
      data: variant,
      error,
    } = await supabase
      .from("product_variants")
      .update({
        is_active: isActive,
      })
      .eq("id", variantId)
      .eq("product_id", id)
      .select(VARIANT_FIELDS)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found",
      });
    }

    return res.json({
      success: true,
      message: isActive
        ? "Variant activated successfully"
        : "Variant deactivated successfully",
      variant,
    });
  } catch (error) {
    console.error("Update variant status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update variant status",
    });
  }
}

export {
  getProductVariants,
  createProductVariant,
  updateProductVariant,
  updateProductVariantStatus,
};
