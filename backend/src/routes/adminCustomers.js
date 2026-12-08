
import express from "express";

import {
  requireAuth,
  requireAdmin,
} from "../middleware/auth.js";

import {
  getAdminCustomers,
} from "../controllers/adminCustomerController.js";

const router = express.Router();

router.get(
  "/",
  requireAuth,
  requireAdmin,
  getAdminCustomers
);

export default router;
