
import crypto from "crypto";
import multer from "multer";
import sharp from "sharp";
import { fileTypeFromBuffer } from "file-type";

import supabase from "../config/supabase.js";

const STORAGE_BUCKET = "product-images";

const categoryImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, callback) {
    const allowedTypes = ["image/png", "image/webp"];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error("Only transparent PNG and WebP images are accepted.")
      );
    }

    callback(null, true);
  },
});

async function uploadCategoryImage(req, res) {
  let uploadedFilePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PNG or WebP category image.",
      });
    }

    // Verify the actual file format.
    const detectedType = await fileTypeFromBuffer(req.file.buffer);

    if (
      !detectedType ||
      !["image/png", "image/webp"].includes(detectedType.mime) ||
      detectedType.mime !== req.file.mimetype
    ) {
      return res.status(400).json({
        success: false,
        message: "The image file is invalid or its format does not match.",
      });
    }

    // Decode the image and confirm that it contains transparent pixels.
    const image = sharp(req.file.buffer, {
      failOn: "error",
      limitInputPixels: 40000000,
    });

    const metadata = await image.metadata();

    if (
      !["png", "webp"].includes(metadata.format) ||
      !metadata.hasAlpha
    ) {
      return res.status(400).json({
        success: false,
        message: "The image must have a transparent background.",
      });
    }

    const { data, info } = await sharp(req.file.buffer)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    let transparentPixels = 0;

    for (let i = 3; i < data.length; i += info.channels) {
      if (data[i] === 0) {
        transparentPixels += 1;
      }
    }

    const totalPixels = info.width * info.height;

    if (
      totalPixels === 0 ||
      transparentPixels / totalPixels < 0.005
    ) {
      return res.status(400).json({
        success: false,
        message:
          "The image must contain a genuinely transparent background, not just transparent edges.",
      });
    }

    const extension = detectedType.mime === "image/png" ? "png" : "webp";

    const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    uploadedFilePath = `categories/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(uploadedFilePath, req.file.buffer, {
        contentType: detectedType.mime,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("Category image upload error:", uploadError);

      return res.status(500).json({
        success: false,
        message: "Failed to upload category image.",
      });
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(uploadedFilePath);

    const imageUrl = publicUrlData?.publicUrl;

    if (!imageUrl) {
      const { error: cleanupError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([uploadedFilePath]);

      if (cleanupError) {
        console.error("Category image cleanup error:", cleanupError);
      }

      return res.status(500).json({
        success: false,
        message: "The image uploaded, but its public URL could not be created.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Category image uploaded successfully.",
      imageUrl,
      path: uploadedFilePath,
    });
  } catch (error) {
    console.error("Admin category image upload error:", error);

    if (uploadedFilePath) {
      const { error: cleanupError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([uploadedFilePath]);

      if (cleanupError) {
        console.error("Category image cleanup error:", cleanupError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to process or upload category image.",
    });
  }
}

export {
  categoryImageUpload,
  uploadCategoryImage,
};
