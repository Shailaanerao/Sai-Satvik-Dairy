
import express from "express";

import {
  requireAuth,
  requireAdmin,
} from "../middleware/auth.js";

import {
  getPublicFooter,
  getAdminFooter,
  updateFooterSettings,
  createFooterAddress,
  updateFooterAddress,
  deleteFooterAddress,
} from "../controllers/footerController.js";

const router = express.Router();

// Public footer information
router.get("/", getPublicFooter);

// All routes below require administrator access
router.use(requireAuth, requireAdmin);

// Admin footer information
router.get("/admin", getAdminFooter);

// Footer settings
router.put("/settings", updateFooterSettings);

// Footer addresses
router.post("/addresses", createFooterAddress);

router.put("/addresses/:id", updateFooterAddress);

router.delete("/addresses/:id", deleteFooterAddress);

export default router;
