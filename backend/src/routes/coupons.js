
import express from "express";
import { requireAuth } from "../middleware/auth.js";

import {
  getAvailableCoupons,
  validateCoupon,
} from "../controllers/couponController.js";

const router = express.Router();

router.get("/", requireAuth, getAvailableCoupons);
router.post("/validate", requireAuth, validateCoupon);

export default router;
