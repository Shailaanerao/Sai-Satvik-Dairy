
import crypto from "crypto";
import path from "path";
import supabase from "../config/supabase.js";

const BUCKET = "carousel-images";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const SLIDE_FIELDS = `
  id,
  badge,
  title,
  description,
  button_text,
  link_url,
  image_url,
  mobile_image_url,
  sort_order,
  is_active,
  starts_at,
  ends_at,
  created_at,
  updated_at
`;

async function getPublicCarousels(req, res) {
  try {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("carousels")
      .select(SLIDE_FIELDS)
      .eq("is_active", true)
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gt.${now}`)
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    if (error) throw error;

    return res.json({
      success: true,
      slides: data || [],
    });
  } catch (error) {
    console.error("Public carousel error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load carousel slides",
    });
  }
}

async function getAdminCarousels(req, res) {
  try {
    const { data, error } = await supabase
      .from("carousels")
      .select(SLIDE_FIELDS)
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    if (error) throw error;

    return res.json({
      success: true,
      slides: data || [],
    });
  } catch (error) {
    console.error("Admin carousel fetch error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch carousel slides",
    });
  }
}

async function uploadCarouselImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image",
      });
    }

    if (!ALLOWED_TYPES.has(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Only JPG, PNG, WebP and AVIF images are allowed",
      });
    }

    const extensions = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "image/avif": ".avif",
    };

    const extension = extensions[req.file.mimetype];
    const fileName = `${Date.now()}-${crypto.randomUUID()}${extension}`;
    const filePath = `slides/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, req.file.buffer, {
        contentType: req.file.mimetype,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(filePath);

    return res.status(201).json({
      success: true,
      message: "Carousel image uploaded successfully",
      imageUrl: data.publicUrl,
      path: filePath,
    });
  } catch (error) {
    console.error("Carousel image upload error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload carousel image",
    });
  }
}

function validateSlide(body) {
  if (!body.title?.trim()) {
    return "Slide title is required";
  }

  if (!body.imageUrl?.trim()) {
    return "Please upload a slide image";
  }

  if (
    body.sortOrder !== undefined &&
    (!Number.isInteger(Number(body.sortOrder)) ||
      Number(body.sortOrder) < 0)
  ) {
    return "Sort order must be a non-negative whole number";
  }

  for (const field of ["startsAt", "endsAt"]) {
    if (body[field] && Number.isNaN(Date.parse(body[field]))) {
      return `Invalid ${field} date`;
    }
  }

  if (
    body.startsAt &&
    body.endsAt &&
    new Date(body.endsAt) <= new Date(body.startsAt)
  ) {
    return "End date must be after start date";
  }

  return null;
}

function toDatabaseSlide(body) {
  return {
    badge: body.badge?.trim() || null,
    title: body.title.trim(),
    description: body.description?.trim() || null,
    button_text: body.buttonText?.trim() || "Explore Now",
    link_url: body.linkUrl?.trim() || "/products",
    image_url: body.imageUrl.trim(),
    mobile_image_url: body.mobileImageUrl?.trim() || null,
    sort_order:
      body.sortOrder === undefined || body.sortOrder === ""
        ? 0
        : Number(body.sortOrder),
    is_active:
      typeof body.isActive === "boolean" ? body.isActive : true,
    starts_at: body.startsAt || null,
    ends_at: body.endsAt || null,
    updated_at: new Date().toISOString(),
  };
}

async function createCarousel(req, res) {
  try {
    const validationError = validateSlide(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { data, error } = await supabase
      .from("carousels")
      .insert(toDatabaseSlide(req.body))
      .select(SLIDE_FIELDS)
      .single();

    if (error) throw error;

    return res.status(201).json({
      success: true,
      message: "Carousel slide created successfully",
      slide: data,
    });
  } catch (error) {
    console.error("Create carousel error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create carousel slide",
    });
  }
}

async function updateCarousel(req, res) {
  try {
    const validationError = validateSlide(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { data, error } = await supabase
      .from("carousels")
      .update(toDatabaseSlide(req.body))
      .eq("id", req.params.id)
      .select(SLIDE_FIELDS)
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Carousel slide not found",
      });
    }

    return res.json({
      success: true,
      message: "Carousel slide updated successfully",
      slide: data,
    });
  } catch (error) {
    console.error("Update carousel error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update carousel slide",
    });
  }
}

async function updateCarouselStatus(req, res) {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const { data, error } = await supabase
      .from("carousels")
      .update({
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", req.params.id)
      .select(SLIDE_FIELDS)
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Carousel slide not found",
      });
    }

    return res.json({
      success: true,
      message: isActive ? "Slide activated" : "Slide deactivated",
      slide: data,
    });
  } catch (error) {
    console.error("Carousel status error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update slide status",
    });
  }
}

async function deleteCarousel(req, res) {
  try {
    const { data, error } = await supabase
      .from("carousels")
      .delete()
      .eq("id", req.params.id)
      .select("id")
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Carousel slide not found",
      });
    }

    return res.json({
      success: true,
      message: "Carousel slide deleted successfully",
    });
  } catch (error) {
    console.error("Delete carousel error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete carousel slide",
    });
  }
}

export {
  getPublicCarousels,
  getAdminCarousels,
  uploadCarouselImage,
  createCarousel,
  updateCarousel,
  updateCarouselStatus,
  deleteCarousel,
};
