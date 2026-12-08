
// import express from "express";

// import {
//   getProducts,
//   getProductBySlug,
// } from "../controllers/productController.js";

// const router = express.Router();

// // Get all active products
// router.get("/", getProducts);

// // Get a single product using its slug
// router.get("/:slug", getProductBySlug);

// export default router;


import express from "express";

import {
  getProducts,
  getProductBySlug,
  getProductPairings,
} from "../controllers/productController.js";

const router = express.Router();

// Get all products
router.get("/", getProducts);

// Get product pairings
// Keep this BEFORE /:slug
router.get("/pairings", getProductPairings);

// Get individual product by slug
router.get("/:slug", getProductBySlug);

export default router;
