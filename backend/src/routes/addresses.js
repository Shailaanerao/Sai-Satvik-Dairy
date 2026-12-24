// // // // // // import express from "express";

// // // // // // import {
// // // // // //   getAddresses,
// // // // // //   getAddressById,
// // // // // //   createAddress,
// // // // // //   updateAddress,
// // // // // //   deleteAddress,
// // // // // //   setDefaultAddress,
// // // // // // } from "../controllers/addressController.js";

// // // // // // import { requireAuth } from "../middleware/auth.js";

// // // // // // const router = express.Router();

// // // // // // router.get(
// // // // // //   "/",
// // // // // //   requireAuth,
// // // // // //   getAddresses
// // // // // // );

// // // // // // router.get(
// // // // // //   "/:id",
// // // // // //   requireAuth,
// // // // // //   getAddressById
// // // // // // );

// // // // // // router.post(
// // // // // //   "/",
// // // // // //   requireAuth,
// // // // // //   createAddress
// // // // // // );

// // // // // // router.put(
// // // // // //   "/:id",
// // // // // //   requireAuth,
// // // // // //   updateAddress
// // // // // // );

// // // // // // router.delete(
// // // // // //   "/:id",
// // // // // //   requireAuth,
// // // // // //   deleteAddress
// // // // // // );

// // // // // // router.patch(
// // // // // //   "/:id/default",
// // // // // //   requireAuth,
// // // // // //   setDefaultAddress
// // // // // // );

// // // // // // export default router;

// // // // // javascript
// // // // // import express from "express";

// // // // // import {
// // // // //   getAddresses,
// // // // //   getAddressById,
// // // // //   createAddress,
// // // // //   updateAddress,
// // // // //   deleteAddress,
// // // // //   setDefaultAddress,
// // // // // } from "../controllers/addressController.js";

// // // // // import { requireAuth } from "../middleware/auth.js";

// // // // // const router = express.Router();

// // // // // // Get all addresses belonging to the authenticated customer.
// // // // // router.get(
// // // // //   "/",
// // // // //   requireAuth,
// // // // //   getAddresses
// // // // // );

// // // // // // Get one address belonging to the authenticated customer.
// // // // // router.get(
// // // // //   "/:id",
// // // // //   requireAuth,
// // // // //   getAddressById
// // // // // );

// // // // // // Create a new customer address.
// // // // // router.post(
// // // // //   "/",
// // // // //   requireAuth,
// // // // //   createAddress
// // // // // );

// // // // // // Update an existing customer address.
// // // // // router.put(
// // // // //   "/:id",
// // // // //   requireAuth,
// // // // //   updateAddress
// // // // // );

// // // // // // Delete an existing customer address.
// // // // // router.delete(
// // // // //   "/:id",
// // // // //   requireAuth,
// // // // //   deleteAddress
// // // // // );

// // // // // // Set an existing customer address as the default.
// // // // // router.patch(
// // // // //   "/:id/default",
// // // // //   requireAuth,
// // // // //   setDefaultAddress
// // // // // );

// // // // // export default router;


// // // // js
// // // // import express from "express";

// // // // import {
// // // //   getAddresses,
// // // //   getAddressById,
// // // //   createAddress,
// // // //   updateAddress,
// // // //   deleteAddress,
// // // //   setDefaultAddress,
// // // // } from "../controllers/addressController.js";

// // // // import { requireAuth } from "../middleware/auth.js";

// // // // const router = express.Router();

// // // // router.get("/", requireAuth, getAddresses);
// // // // router.get("/:id", requireAuth, getAddressById);
// // // // router.post("/", requireAuth, createAddress);
// // // // router.put("/:id", requireAuth, updateAddress);
// // // // router.delete("/:id", requireAuth, deleteAddress);
// // // // router.patch("/:id/default", requireAuth, setDefaultAddress);

// // // // export default router;


// // // import express from "express";

// // // import {
// // //   getAddresses,
// // //   getAddressById,
// // //   createAddress,
// // //   updateAddress,
// // //   deleteAddress,
// // //   setDefaultAddress,
// // // } from "../controllers/addressController.js";

// // // import { requireAuth } from "../middleware/auth.js";

// // // const router = express.Router();

// // // router.get("/", requireAuth, getAddresses);
// // // router.get("/:id", requireAuth, getAddressById);
// // // router.post("/", requireAuth, createAddress);
// // // router.put("/:id", requireAuth, updateAddress);
// // // router.delete("/:id", requireAuth, deleteAddress);
// // // router.patch("/:id/default", requireAuth, setDefaultAddress);

// // // export default router;
// // import express from "express";

// // import {
// //   getAddresses,
// //   getAddressById,
// //   createAddress,
// //   updateAddress,
// //   deleteAddress,
// //   setDefaultAddress,
// // } from "../controllers/addressController.js";

// // import { requireAuth } from "../middleware/auth.js";

// // const router = express.Router();

// // router.get("/", requireAuth, getAddresses);
// // router.get("/:id", requireAuth, getAddressById);
// // router.post("/", requireAuth, createAddress);
// // router.put("/:id", requireAuth, updateAddress);
// // router.delete("/:id", requireAuth, deleteAddress);
// // router.patch("/:id/default", requireAuth, setDefaultAddress);

// // export default router;

// import express from "express";

// import {
//   getAddresses,
//   getAddressById,
//   createAddress,
//   updateAddress,
//   deleteAddress,
//   setDefaultAddress,
// } from "../controllers/addressController.js";

// import { requireAuth } from "../middleware/auth.js";

// const router = express.Router();

// router.get("/", requireAuth, getAddresses);
// router.get("/:id", requireAuth, getAddressById);
// router.post("/", requireAuth, createAddress);
// router.put("/:id", requireAuth, updateAddress);
// router.delete("/:id", requireAuth, deleteAddress);
// router.patch("/:id/default", requireAuth, setDefaultAddress);

// export default router;


import express from "express";

import {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../controllers/addressController.js";

import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth, getAddresses);
router.get("/:id", requireAuth, getAddressById);
router.post("/", requireAuth, createAddress);
router.put("/:id", requireAuth, updateAddress);
router.delete("/:id", requireAuth, deleteAddress);
router.patch("/:id/default", requireAuth, setDefaultAddress);

export default router;
