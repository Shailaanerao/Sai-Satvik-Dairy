// // // // // import express from "express";

// // // // // import {
// // // // //   getOrders,
// // // // //   getOrderById,
// // // // //   createOrder,
// // // // //   cancelOrder,
// // // // //   getOrderTracking,
// // // // // } from "../controllers/orderController.js";

// // // // // import { requireAuth } from "../middleware/auth.js";

// // // // // const router = express.Router();

// // // // // router.get(
// // // // //   "/",
// // // // //   requireAuth,
// // // // //   getOrders
// // // // // );

// // // // // router.get(
// // // // //   "/:id",
// // // // //   requireAuth,
// // // // //   getOrderById
// // // // // );

// // // // // router.post(
// // // // //   "/",
// // // // //   requireAuth,
// // // // //   createOrder
// // // // // );

// // // // // router.patch(
// // // // //   "/:id/cancel",
// // // // //   requireAuth,
// // // // //   cancelOrder
// // // // // );

// // // // // router.get(
// // // // //   "/:id/tracking",
// // // // //   requireAuth,
// // // // //   getOrderTracking
// // // // // );

// // // // // export default router;


// // // // import express from "express";

// // // // import {
// // // //   getOrders,
// // // //   getOrderById,
// // // //   createOrder,
// // // //   cancelOrder,
// // // //   getOrderTracking,
// // // // } from "../controllers/orderController.js";

// // // // import { requireAuth } from "../middleware/auth.js";

// // // // const router = express.Router();

// // // // /*
// // // //  * =========================================
// // // //  * CUSTOMER ORDERS
// // // //  * =========================================
// // // //  */

// // // // // Get all customer orders
// // // // router.get(
// // // //   "/",
// // // //   requireAuth,
// // // //   getOrders
// // // // );

// // // // // Create new order
// // // // router.post(
// // // //   "/",
// // // //   requireAuth,
// // // //   createOrder
// // // // );

// // // // /*
// // // //  * =========================================
// // // //  * PUBLIC ORDER CODE ROUTES
// // // //  * =========================================
// // // //  */

// // // // // Get one order
// // // // router.get(
// // // //   "/public/:orderCode",
// // // //   requireAuth,
// // // //   getOrderById
// // // // );

// // // // // Cancel order
// // // // router.patch(
// // // //   "/public/:orderCode/cancel",
// // // //   requireAuth,
// // // //   cancelOrder
// // // // );

// // // // // Track order
// // // // router.get(
// // // //   "/public/:orderCode/tracking",
// // // //   requireAuth,
// // // //   getOrderTracking
// // // // );

// // // // export default router;


// // // import express from "express";

// // // import {
// // //   getOrders,
// // //   getOrderById,
// // //   createOrder,
// // //   cancelOrder,
// // //   getOrderTracking,
// // // } from "../controllers/orderController.js";

// // // import { requireAuth } from "../middleware/auth.js";

// // // const router = express.Router();

// // // /*
// // //  * CUSTOMER ORDERS
// // //  */

// // // // Get all customer orders
// // // router.get(
// // //   "/",
// // //   requireAuth,
// // //   getOrders
// // // );

// // // // Create new order
// // // router.post(
// // //   "/",
// // //   requireAuth,
// // //   createOrder
// // // );

// // // /*
// // //  * PUBLIC ORDER CODE ROUTES
// // //  */

// // // // Get one order
// // // router.get(
// // //   "/public/:orderCode",
// // //   requireAuth,
// // //   getOrderById
// // // );

// // // // Cancel customer's own pending order
// // // router.patch(
// // //   "/public/:orderCode/cancel",
// // //   requireAuth,
// // //   cancelOrder
// // // );

// // // // Track order
// // // router.get(
// // //   "/public/:orderCode/tracking",
// // //   requireAuth,
// // //   getOrderTracking
// // // );

// // // export default router;

// // import express from "express";

// // import {
// //   getOrders,
// //   getOrderById,
// //   createOrder,
// //   cancelOrder,
// //   getOrderTracking,
// // } from "../controllers/orderController.js";

// // import { requireAuth } from "../middleware/auth.js";

// // const router = express.Router();

// // // Get all customer orders
// // router.get("/", requireAuth, getOrders);

// // // Create a new order
// // router.post("/", requireAuth, createOrder);

// // // Get one order using its public order code
// // router.get(
// //   "/public/:orderCode",
// //   requireAuth,
// //   getOrderById
// // );

// // // Cancel customer's own pending order
// // router.patch(
// //   "/public/:orderCode/cancel",
// //   requireAuth,
// //   cancelOrder
// // );

// // // Track an order using its public order code
// // router.get(
// //   "/public/:orderCode/tracking",
// //   requireAuth,
// //   getOrderTracking
// // );

// // export default router;


// import express from "express";

// import {
//   getOrders,
//   getOrderById,
//   createOrder,
//   cancelOrder,
//   getOrderTracking,
// } from "../controllers/orderController.js";

// import { requireAuth } from "../middleware/auth.js";

// const router = express.Router();

// // Get all orders belonging to the authenticated customer.
// router.get("/", requireAuth, getOrders);

// // Create an order for the authenticated customer.
// router.post("/", requireAuth, createOrder);

// // Get one order using its public order code.
// router.get(
//   "/public/:orderCode",
//   requireAuth,
//   getOrderById
// );

// // Cancel the authenticated customer's own pending order.
// router.patch(
//   "/public/:orderCode/cancel",
//   requireAuth,
//   cancelOrder
// );

// // Track an order belonging to the authenticated customer.
// router.get(
//   "/public/:orderCode/tracking",
//   requireAuth,
//   getOrderTracking
// );

// export default router;


import express from "express";

import {
  getOrders,
  getOrderById,
  createOrder,
  cancelOrder,
  getOrderTracking,
} from "../controllers/orderController.js";

import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Get all orders belonging to the authenticated customer.
router.get("/", requireAuth, getOrders);

// Create an order for the authenticated customer.
router.post("/", requireAuth, createOrder);

// Get one order using its public order code.
router.get(
  "/public/:orderCode",
  requireAuth,
  getOrderById
);

// Cancel the authenticated customer's own pending order.
router.patch(
  "/public/:orderCode/cancel",
  requireAuth,
  cancelOrder
);

// Track an order belonging to the authenticated customer.
router.get(
  "/public/:orderCode/tracking",
  requireAuth,
  getOrderTracking
);

export default router;
