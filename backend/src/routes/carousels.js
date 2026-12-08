
import express from "express";
import multer from "multer";

import {
  requireAuth,
  requireAdmin,
} from "../middleware/auth.js";

import {
  getPublicCarousels,
  getAdminCarousels,
  uploadCarouselImage,
  createCarousel,
  updateCarousel,
  updateCarouselStatus,
  deleteCarousel,
} from "../controllers/adminCarouselController.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter(req, file, callback) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error("Only JPG, PNG, WebP and AVIF images are allowed")
      );
    }

    callback(null, true);
  },
});

// Public: customers can view active slides.
router.get("/", getPublicCarousels);

// All routes below require an authenticated admin.
router.use(requireAuth, requireAdmin);

router.get("/admin", getAdminCarousels);

router.post(
  "/upload-image",
  upload.single("image"),
  uploadCarouselImage
);

router.post("/", createCarousel);

router.put("/:id", updateCarousel);

router.patch("/:id/status", updateCarouselStatus);

router.delete("/:id", deleteCarousel);

export default router;
