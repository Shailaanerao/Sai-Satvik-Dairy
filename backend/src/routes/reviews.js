
// import express from "express";

// import {
//   getProductReviews,
//   createProductReview,
// } from "../controllers/reviewController.js";

// import { requireAuth } from "../middleware/auth.js";

// const router = express.Router();

// // Get all reviews for a product.
// // Public access: customers can read reviews without logging in.
// router.get(
//   "/product/:productId",
//   getProductReviews
// );

// // Submit a review.
// // Authentication is mandatory.
// router.post(
//   "/",
//   requireAuth,
//   createProductReview
// );

// export default router;



import express from "express";

import {
  getProductReviews,
  createProductReview,
} from "../controllers/reviewController.js";

import {
  requireAuth,
  optionalAuth,
} from "../middleware/auth.js";

const router = express.Router();

// Guests can view reviews; logged-in customers can identify their own.
router.get("/product/:productId", optionalAuth, getProductReviews);

// Only authenticated customers can submit reviews.
router.post("/", requireAuth, createProductReview);

export default router;
