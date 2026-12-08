
import crypto from "crypto";
import { fileTypeFromBuffer } from "file-type";

import supabase from "../config/supabase.js";

const PRODUCT_IMAGES_BUCKET = "product-images";

const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

async function uploadProductImage(req, res) {
  let uploadedFilePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Product image is required",
      });
    }

    // Verify the actual file contents.
    const detectedType = await fileTypeFromBuffer(
      req.file.buffer
    );

    if (!detectedType) {
      return res.status(400).json({
        success: false,
        message: "Invalid or unsupported image file",
      });
    }

    // Only allow supported image formats.
    const safeExtension =
      ALLOWED_IMAGE_TYPES[detectedType.mime];

    if (!safeExtension) {
      return res.status(400).json({
        success: false,
        message: "Only JPG, PNG, WebP and AVIF images are allowed",
      });
    }

    // Check that the detected type matches the declared MIME type.
    if (req.file.mimetype !== detectedType.mime) {
      return res.status(400).json({
        success: false,
        message: "Image file type does not match its contents",
      });
    }

    // Generate a unique server-controlled filename.
    const fileName = `${Date.now()}-${crypto.randomUUID()}.${safeExtension}`;

    uploadedFilePath = `products/${fileName}`;

    // Upload verified image to Supabase Storage.
    const { error: uploadError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(
        uploadedFilePath,
        req.file.buffer,
        {
          contentType: detectedType.mime,
          cacheControl: "31536000",
          upsert: false,
        }
      );

    if (uploadError) {
      console.error(
        "Product image upload error:",
        uploadError
      );

      return res.status(500).json({
        success: false,
        message: "Failed to upload product image",
      });
    }

    // Generate the public URL.
    const { data: publicUrlData } = supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .getPublicUrl(uploadedFilePath);

    const imageUrl = publicUrlData?.publicUrl;

    if (!imageUrl) {
      // Remove the uploaded file if URL generation fails.
      const { error: cleanupError } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .remove([uploadedFilePath]);

      if (cleanupError) {
        console.error(
          "Product image cleanup error:",
          cleanupError
        );
      }

      return res.status(500).json({
        success: false,
        message: "Image uploaded but public URL could not be created",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Product image uploaded successfully",
      imageUrl,
      path: uploadedFilePath,
    });

  } catch (error) {
    console.error(
      "Admin product image upload error:",
      error
    );

    // Attempt cleanup if upload already happened.
    if (uploadedFilePath) {
      const { error: cleanupError } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .remove([uploadedFilePath]);

      if (cleanupError) {
        console.error(
          "Product image cleanup error:",
          cleanupError
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to upload product image",
    });
  }
}

export {
  uploadProductImage,
};
