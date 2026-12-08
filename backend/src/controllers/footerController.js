
import supabase from "../config/supabase.js";

const SETTINGS_FIELDS = `
  id,
  brand_name,
  brand_subtitle,
  brand_description,
  logo_url,
  newsletter_enabled,
  newsletter_title,
  newsletter_description,
  locations_heading,
  contact_phone,
  contact_whatsapp,
  contact_email,
  business_hours,
  quick_links,
  product_links,
  social_links,
  legal_links,
  bottom_meta,
  copyright_text,
  is_active,
  created_at,
  updated_at
`;

const ADDRESS_FIELDS = `
  id,
  label,
  name,
  address_line,
  city,
  state,
  postal_code,
  phone,
  email,
  map_url,
  sort_order,
  is_active,
  created_at,
  updated_at
`;

const JSON_FIELDS = [
  "quick_links",
  "product_links",
  "social_links",
  "legal_links",
  "bottom_meta",
];

function normalizeSettings(body = {}) {
  const allowedFields = [
    "brand_name",
    "brand_subtitle",
    "brand_description",
    "logo_url",
    "newsletter_enabled",
    "newsletter_title",
    "newsletter_description",
    "locations_heading",
    "contact_phone",
    "contact_whatsapp",
    "contact_email",
    "business_hours",
    "copyright_text",
    "is_active",
  ];

  const result = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  }

  for (const field of JSON_FIELDS) {
    if (body[field] !== undefined) {
      if (!Array.isArray(body[field])) {
        throw new Error(`${field} must be an array.`);
      }

      result[field] = body[field];
    }
  }

  result.updated_at = new Date().toISOString();

  return result;
}

function normalizeAddress(body = {}) {
  return {
    label: body.label?.trim() || "LOCATION",
    name: body.name?.trim() || "",
    address_line: body.address_line?.trim() || "",
    city: body.city?.trim() || "",
    state: body.state?.trim() || "",
    postal_code: body.postal_code?.trim() || "",
    phone: body.phone?.trim() || "",
    email: body.email?.trim() || "",
    map_url: body.map_url?.trim() || "",
    sort_order: Number(body.sort_order) || 0,
    is_active:
      typeof body.is_active === "boolean"
        ? body.is_active
        : true,
    updated_at: new Date().toISOString(),
  };
}

function validateAddress(address) {
  if (!address.name) {
    return "Address name is required.";
  }

  if (!address.address_line) {
    return "Address line is required.";
  }

  if (!Number.isInteger(address.sort_order) || address.sort_order < 0) {
    return "Display order must be a non-negative whole number.";
  }

  return null;
}

// =====================================================
// PUBLIC FOOTER
// GET /api/footer
// =====================================================

export async function getPublicFooter(req, res) {
  try {
    const [
      settingsResult,
      addressesResult,
    ] = await Promise.all([
      supabase
        .from("footer_settings")
        .select(SETTINGS_FIELDS)
        .eq("id", 1)
        .eq("is_active", true)
        .maybeSingle(),

      supabase
        .from("footer_addresses")
        .select(ADDRESS_FIELDS)
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
    ]);

    if (settingsResult.error) {
      throw settingsResult.error;
    }

    if (addressesResult.error) {
      throw addressesResult.error;
    }

    return res.json({
      success: true,
      settings: settingsResult.data,
      addresses: addressesResult.data || [],
    });
  } catch (error) {
    console.error("Public footer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load footer information.",
    });
  }
}

// =====================================================
// ADMIN FOOTER SETTINGS
// GET /api/footer/admin
// =====================================================

export async function getAdminFooter(req, res) {
  try {
    const [
      settingsResult,
      addressesResult,
    ] = await Promise.all([
      supabase
        .from("footer_settings")
        .select(SETTINGS_FIELDS)
        .eq("id", 1)
        .maybeSingle(),

      supabase
        .from("footer_addresses")
        .select(ADDRESS_FIELDS)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
    ]);

    if (settingsResult.error) {
      throw settingsResult.error;
    }

    if (addressesResult.error) {
      throw addressesResult.error;
    }

    return res.json({
      success: true,
      settings: settingsResult.data,
      addresses: addressesResult.data || [],
    });
  } catch (error) {
    console.error("Admin footer fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load footer settings.",
    });
  }
}

// =====================================================
// UPDATE FOOTER SETTINGS
// PUT /api/footer/settings
// =====================================================

export async function updateFooterSettings(req, res) {
  try {
    const settings = normalizeSettings(req.body);

    if (
      settings.brand_name !== undefined &&
      !String(settings.brand_name).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Brand name cannot be empty.",
      });
    }

    const { data, error } = await supabase
      .from("footer_settings")
      .upsert(
        {
          id: 1,
          ...settings,
        },
        { onConflict: "id" }
      )
      .select(SETTINGS_FIELDS)
      .single();

    if (error) {
      throw error;
    }

    return res.json({
      success: true,
      message: "Footer settings saved successfully.",
      settings: data,
    });
  } catch (error) {
    console.error("Footer settings update error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to save footer settings.",
    });
  }
}

// =====================================================
// ADD FOOTER ADDRESS
// POST /api/footer/addresses
// =====================================================

export async function createFooterAddress(req, res) {
  try {
    const address = normalizeAddress(req.body);
    const validationError = validateAddress(address);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { data, error } = await supabase
      .from("footer_addresses")
      .insert(address)
      .select(ADDRESS_FIELDS)
      .single();

    if (error) {
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Footer address added successfully.",
      address: data,
    });
  } catch (error) {
    console.error("Create footer address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add footer address.",
    });
  }
}

// =====================================================
// UPDATE FOOTER ADDRESS
// PUT /api/footer/addresses/:id
// =====================================================

export async function updateFooterAddress(req, res) {
  try {
    const address = normalizeAddress(req.body);
    const validationError = validateAddress(address);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { data, error } = await supabase
      .from("footer_addresses")
      .update(address)
      .eq("id", req.params.id)
      .select(ADDRESS_FIELDS)
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Footer address not found.",
      });
    }

    return res.json({
      success: true,
      message: "Footer address updated successfully.",
      address: data,
    });
  } catch (error) {
    console.error("Update footer address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update footer address.",
    });
  }
}

// =====================================================
// DELETE FOOTER ADDRESS
// DELETE /api/footer/addresses/:id
// =====================================================

export async function deleteFooterAddress(req, res) {
  try {
    const { data, error } = await supabase
      .from("footer_addresses")
      .delete()
      .eq("id", req.params.id)
      .select("id")
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Footer address not found.",
      });
    }

    return res.json({
      success: true,
      message: "Footer address deleted successfully.",
    });
  } catch (error) {
    console.error("Delete footer address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete footer address.",
    });
  }
}
