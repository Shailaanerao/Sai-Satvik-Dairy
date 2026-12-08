
import express from "express";
import {
  requireAuth,
  requireAdmin,
} from "../middleware/auth.js";

import {
  getAdminCoupons,
  createCoupon,
  updateCoupon,
  updateCouponStatus,
} from "../controllers/couponController.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/", getAdminCoupons);
router.post("/", createCoupon);
router.put("/:id", updateCoupon);
router.patch("/:id/status", updateCouponStatus);

export default router;
