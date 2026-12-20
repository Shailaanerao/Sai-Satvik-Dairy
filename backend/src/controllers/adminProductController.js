// // import supabase from "../config/supabase.js";

// // /*
// //  * Shared product selection.
// //  *
// //  * Includes product information, category information
// //  * and all associated product variants.
// //  */
// // const ADMIN_PRODUCT_SELECT = `
// //   id,
// //   category_id,
// //   name,
// //   slug,
// //   description,
// //   long_description,
// //   price,
// //   old_price,
// //   unit,
// //   image_url,
// //   images,
// //   stock_quantity,
// //   is_active,
// //   featured,
// //   rating,
// //   review_count,
// //   created_at,
// //   updated_at,
// //   categories (
// //     id,
// //     name,
// //     slug
// //   ),
// //   product_variants (
// //     id,
// //     product_id,
// //     label,
// //     sku,
// //     price,
// //     old_price,
// //     stock_quantity,
// //     is_active,
// //     sort_order,
// //     created_at,
// //     updated_at
// //   )
// // `;

// // /*
// //  * GET ALL ADMIN PRODUCTS
// //  *
// //  * Includes active and inactive products.
// //  * Also includes all associated variants.
// //  */
// // async function getAdminProducts(req, res) {
// //   try {
// //     const {
// //       data: products,
// //       error,
// //     } = await supabase
// //       .from("products")
// //       .select(ADMIN_PRODUCT_SELECT)
// //       .order("created_at", {
// //         ascending: false,
// //       });

// //     if (error) {
// //       console.error(
// //         "Admin get products database error:",
// //         error
// //       );

// //       return res.status(500).json({
// //         success: false,
// //         message: "Failed to fetch products",
// //       });
// //     }

// //     return res.json({
// //       success: true,
// //       products: products || [],
// //     });
// //   } catch (error) {
// //     console.error(
// //       "Admin get products error:",
// //       error
// //     );

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to fetch products",
// //     });
// //   }
// // }

// // /*
// //  * CREATE ADMIN PRODUCT
// //  *
// //  * Creates the main product.
// //  * Variants are managed separately through
// //  * the product variant API endpoints.
// //  */
// // async function createAdminProduct(req, res) {
// //   try {
// //     const {
// //       categoryId,
// //       name,
// //       slug,
// //       description,
// //       longDescription,
// //       price,
// //       oldPrice,
// //       unit,
// //       imageUrl,
// //       images,
// //       stockQuantity,
// //       isActive,
// //       featured,
// //     } = req.body;

// //     if (
// //       !name?.trim() ||
// //       !slug?.trim() ||
// //       price === undefined ||
// //       !unit?.trim()
// //     ) {
// //       return res.status(400).json({
// //         success: false,
// //         message:
// //           "Name, slug, price and unit are required",
// //       });
// //     }

// //     const productData = {
// //       category_id:
// //         categoryId || null,

// //       name: name.trim(),

// //       slug: slug.trim(),

// //       description:
// //         description?.trim() || null,

// //       long_description:
// //         longDescription?.trim() || null,

// //       price: Number(price),

// //       old_price:
// //         oldPrice === undefined ||
// //         oldPrice === null ||
// //         oldPrice === ""
// //           ? null
// //           : Number(oldPrice),

// //       unit: unit.trim(),

// //       image_url:
// //         imageUrl?.trim() || null,

// //       images:
// //         Array.isArray(images)
// //           ? images
// //           : [],

// //       stock_quantity:
// //         stockQuantity === undefined
// //           ? 0
// //           : Number(stockQuantity),

// //       is_active:
// //         isActive === undefined
// //           ? true
// //           : Boolean(isActive),

// //       featured:
// //         featured === undefined
// //           ? false
// //           : Boolean(featured),
// //     };

// //     if (
// //       !Number.isFinite(productData.price) ||
// //       productData.price < 0
// //     ) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Invalid product price",
// //       });
// //     }

// //     if (
// //       !Number.isInteger(
// //         productData.stock_quantity
// //       ) ||
// //       productData.stock_quantity < 0
// //     ) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Invalid stock quantity",
// //       });
// //     }

// //     if (
// //       productData.old_price !== null &&
// //       (
// //         !Number.isFinite(productData.old_price) ||
// //         productData.old_price < 0
// //       )
// //     ) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Invalid old price",
// //       });
// //     }

// //     const {
// //       data: product,
// //       error,
// //     } = await supabase
// //       .from("products")
// //       .insert(productData)
// //       .select(ADMIN_PRODUCT_SELECT)
// //       .single();

// //     if (error) {
// //       console.error(
// //         "Admin create product database error:",
// //         error
// //       );

// //       return res.status(500).json({
// //         success: false,
// //         message: "Failed to create product",
// //       });
// //     }

// //     return res.status(201).json({
// //       success: true,
// //       message: "Product created successfully",
// //       product,
// //     });
// //   } catch (error) {
// //     console.error(
// //       "Admin create product error:",
// //       error
// //     );

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to create product",
// //     });
// //   }
// // }

// // /*
// //  * UPDATE ADMIN PRODUCT
// //  *
// //  * Updates the main product information.
// //  * Variants are updated through their own API.
// //  */
// // async function updateAdminProduct(req, res) {
// //   try {
// //     const { id } = req.params;

// //     if (!id) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Product ID is required",
// //       });
// //     }

// //     const {
// //       categoryId,
// //       name,
// //       slug,
// //       description,
// //       longDescription,
// //       price,
// //       oldPrice,
// //       unit,
// //       imageUrl,
// //       images,
// //       stockQuantity,
// //       isActive,
// //       featured,
// //     } = req.body;

// //     const updates = {};

// //     if (categoryId !== undefined) {
// //       updates.category_id =
// //         categoryId || null;
// //     }

// //     if (name !== undefined) {
// //       updates.name = name.trim();
// //     }

// //     if (slug !== undefined) {
// //       updates.slug = slug.trim();
// //     }

// //     if (description !== undefined) {
// //       updates.description =
// //         description.trim();
// //     }

// //     if (longDescription !== undefined) {
// //       updates.long_description =
// //         longDescription.trim();
// //     }

// //     if (price !== undefined) {
// //       updates.price = Number(price);
// //     }

// //     if (oldPrice !== undefined) {
// //       updates.old_price =
// //         oldPrice === null ||
// //         oldPrice === ""
// //           ? null
// //           : Number(oldPrice);
// //     }

// //     if (unit !== undefined) {
// //       updates.unit = unit.trim();
// //     }

// //     if (imageUrl !== undefined) {
// //       updates.image_url =
// //         imageUrl.trim();
// //     }

// //     if (images !== undefined) {
// //       updates.images = Array.isArray(images)
// //         ? images
// //         : [];
// //     }

// //     if (stockQuantity !== undefined) {
// //       updates.stock_quantity =
// //         Number(stockQuantity);
// //     }

// //     if (isActive !== undefined) {
// //       updates.is_active =
// //         Boolean(isActive);
// //     }

// //     if (featured !== undefined) {
// //       updates.featured =
// //         Boolean(featured);
// //     }

// //     if (updates.price !== undefined) {
// //       if (
// //         !Number.isFinite(updates.price) ||
// //         updates.price < 0
// //       ) {
// //         return res.status(400).json({
// //           success: false,
// //           message: "Invalid product price",
// //         });
// //       }
// //     }

// //     if (
// //       updates.old_price !== undefined &&
// //       updates.old_price !== null &&
// //       (
// //         !Number.isFinite(updates.old_price) ||
// //         updates.old_price < 0
// //       )
// //     ) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Invalid old price",
// //       });
// //     }

// //     if (
// //       updates.stock_quantity !== undefined &&
// //       (
// //         !Number.isInteger(updates.stock_quantity) ||
// //         updates.stock_quantity < 0
// //       )
// //     ) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Invalid stock quantity",
// //       });
// //     }

// //     if (
// //       Object.keys(updates).length === 0
// //     ) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "No product changes provided",
// //       });
// //     }

// //     const {
// //       data: product,
// //       error,
// //     } = await supabase
// //       .from("products")
// //       .update(updates)
// //       .eq("id", id)
// //       .select(ADMIN_PRODUCT_SELECT)
// //       .single();

// //     if (error || !product) {
// //       console.error(
// //         "Admin update product database error:",
// //         error
// //       );

// //       return res.status(404).json({
// //         success: false,
// //         message: "Product not found",
// //       });
// //     }

// //     return res.json({
// //       success: true,
// //       message: "Product updated successfully",
// //       product,
// //     });
// //   } catch (error) {
// //     console.error(
// //       "Admin update product error:",
// //       error
// //     );

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to update product",
// //     });
// //   }
// // }

// // /*
// //  * ACTIVATE OR DEACTIVATE PRODUCT
// //  */
// // async function updateProductStatus(req, res) {
// //   try {
// //     const { id } = req.params;
// //     const { isActive } = req.body;

// //     if (!id) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Product ID is required",
// //       });
// //     }

// //     if (typeof isActive !== "boolean") {
// //       return res.status(400).json({
// //         success: false,
// //         message: "isActive must be true or false",
// //       });
// //     }

// //     const {
// //       data: product,
// //       error,
// //     } = await supabase
// //       .from("products")
// //       .update({
// //         is_active: isActive,
// //       })
// //       .eq("id", id)
// //       .select(ADMIN_PRODUCT_SELECT)
// //       .single();

// //     if (error || !product) {
// //       console.error(
// //         "Admin update product status database error:",
// //         error
// //       );

// //       return res.status(404).json({
// //         success: false,
// //         message: "Product not found",
// //       });
// //     }

// //     return res.json({
// //       success: true,
// //       message: isActive
// //         ? "Product activated successfully"
// //         : "Product deactivated successfully",
// //       product,
// //     });
// //   } catch (error) {
// //     console.error(
// //       "Admin update product status error:",
// //       error
// //     );

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to update product status",
// //     });
// //   }
// // }

// // /*
// //  * SOFT DELETE PRODUCT
// //  *
// //  * The product is not physically deleted.
// //  * Existing order history remains protected.
// //  */
// // async function deleteAdminProduct(req, res) {
// //   try {
// //     const { id } = req.params;

// //     if (!id) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Product ID is required",
// //       });
// //     }

// //     const {
// //       data: product,
// //       error,
// //     } = await supabase
// //       .from("products")
// //       .update({
// //         is_active: false,
// //       })
// //       .eq("id", id)
// //       .select(`
// //         id,
// //         name,
// //         is_active
// //       `)
// //       .single();

// //     if (error || !product) {
// //       return res.status(404).json({
// //         success: false,
// //         message: "Product not found",
// //       });
// //     }

// //     return res.json({
// //       success: true,
// //       message: "Product deactivated successfully",
// //       product,
// //     });
// //   } catch (error) {
// //     console.error(
// //       "Admin delete product error:",
// //       error
// //     );

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to deactivate product",
// //     });
// //   }
// // }

// // export {
// //   getAdminProducts,
// //   createAdminProduct,
// //   updateAdminProduct,
// //   deleteAdminProduct,
// //   updateProductStatus,
// // };



// import supabase from "../config/supabase.js";

// /*
//  * SHARED ADMIN PRODUCT SELECTION
//  */
// const ADMIN_PRODUCT_SELECT = `
//   id,
//   category_id,
//   name,
//   slug,
//   description,
//   long_description,
//   price,
//   old_price,
//   unit,
//   image_url,
//   images,
//   stock_quantity,
//   is_active,
//   featured,
//   is_new_arrival,
//   is_best_seller,
//   rating,
//   review_count,
//   created_at,
//   updated_at,
//   categories (
//     id,
//     name,
//     slug
//   ),
//   product_variants (
//     id,
//     product_id,
//     label,
//     sku,
//     price,
//     old_price,
//     stock_quantity,
//     is_active,
//     sort_order,
//     created_at,
//     updated_at
//   )
// `;

// /*
//  * GET ALL ADMIN PRODUCTS
//  */
// async function getAdminProducts(req, res) {
//   try {
//     const {
//       data: products,
//       error,
//     } = await supabase
//       .from("products")
//       .select(ADMIN_PRODUCT_SELECT)
//       .order("created_at", {
//         ascending: false,
//       });

//     if (error) {
//       console.error(
//         "Admin get products database error:",
//         error
//       );

//       return res.status(500).json({
//         success: false,
//         message: "Failed to fetch products",
//       });
//     }

//     return res.json({
//       success: true,
//       products: products || [],
//     });
//   } catch (error) {
//     console.error(
//       "Admin get products error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch products",
//     });
//   }
// }

// /*
//  * CREATE ADMIN PRODUCT
//  */
// async function createAdminProduct(req, res) {
//   try {
//     const {
//       categoryId,
//       name,
//       slug,
//       description,
//       longDescription,
//       price,
//       oldPrice,
//       unit,
//       imageUrl,
//       images,
//       stockQuantity,
//       isActive,
//       featured,
//       isNewArrival,
//       isBestSeller,
//     } = req.body;

//     if (
//       !name?.trim() ||
//       !slug?.trim() ||
//       price === undefined ||
//       !unit?.trim()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Name, slug, price and unit are required",
//       });
//     }

//     const productData = {
//       category_id: categoryId || null,

//       name: name.trim(),

//       slug: slug.trim(),

//       description:
//         description?.trim() || null,

//       long_description:
//         longDescription?.trim() || null,

//       price: Number(price),

//       old_price:
//         oldPrice === undefined ||
//         oldPrice === null ||
//         oldPrice === ""
//           ? null
//           : Number(oldPrice),

//       unit: unit.trim(),

//       image_url:
//         imageUrl?.trim() || null,

//       images:
//         Array.isArray(images)
//           ? images
//           : [],

//       stock_quantity:
//         stockQuantity === undefined
//           ? 0
//           : Number(stockQuantity),

//       is_active:
//         isActive === undefined
//           ? true
//           : Boolean(isActive),

//       featured:
//         featured === undefined
//           ? false
//           : Boolean(featured),

//       is_new_arrival:
//         isNewArrival === undefined
//           ? false
//           : Boolean(isNewArrival),

//       is_best_seller:
//         isBestSeller === undefined
//           ? false
//           : Boolean(isBestSeller),
//     };

//     if (
//       !Number.isFinite(productData.price) ||
//       productData.price < 0
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid product price",
//       });
//     }

//     if (
//       !Number.isInteger(
//         productData.stock_quantity
//       ) ||
//       productData.stock_quantity < 0
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid stock quantity",
//       });
//     }

//     if (
//       productData.old_price !== null &&
//       (
//         !Number.isFinite(productData.old_price) ||
//         productData.old_price < 0
//       )
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid old price",
//       });
//     }

//     const {
//       data: product,
//       error,
//     } = await supabase
//       .from("products")
//       .insert(productData)
//       .select(ADMIN_PRODUCT_SELECT)
//       .single();

//     if (error) {
//       console.error(
//         "Admin create product database error:",
//         error
//       );

//       return res.status(500).json({
//         success: false,
//         message: "Failed to create product",
//       });
//     }

//     return res.status(201).json({
//       success: true,
//       message: "Product created successfully",
//       product,
//     });
//   } catch (error) {
//     console.error(
//       "Admin create product error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to create product",
//     });
//   }
// }

// /*
//  * UPDATE ADMIN PRODUCT
//  */
// async function updateAdminProduct(req, res) {
//   try {
//     const { id } = req.params;

//     if (!id) {
//       return res.status(400).json({
//         success: false,
//         message: "Product ID is required",
//       });
//     }

//     const {
//       categoryId,
//       name,
//       slug,
//       description,
//       longDescription,
//       price,
//       oldPrice,
//       unit,
//       imageUrl,
//       images,
//       stockQuantity,
//       isActive,
//       featured,
//       isNewArrival,
//       isBestSeller,
//     } = req.body;

//     const updates = {};

//     if (categoryId !== undefined) {
//       updates.category_id =
//         categoryId || null;
//     }

//     if (name !== undefined) {
//       updates.name = name.trim();
//     }

//     if (slug !== undefined) {
//       updates.slug = slug.trim();
//     }

//     if (description !== undefined) {
//       updates.description =
//         description.trim();
//     }

//     if (longDescription !== undefined) {
//       updates.long_description =
//         longDescription.trim();
//     }

//     if (price !== undefined) {
//       updates.price = Number(price);
//     }

//     if (oldPrice !== undefined) {
//       updates.old_price =
//         oldPrice === null ||
//         oldPrice === ""
//           ? null
//           : Number(oldPrice);
//     }

//     if (unit !== undefined) {
//       updates.unit = unit.trim();
//     }

//     if (imageUrl !== undefined) {
//       updates.image_url =
//         imageUrl.trim();
//     }

//     if (images !== undefined) {
//       updates.images = Array.isArray(images)
//         ? images
//         : [];
//     }

//     if (stockQuantity !== undefined) {
//       updates.stock_quantity =
//         Number(stockQuantity);
//     }

//     if (isActive !== undefined) {
//       updates.is_active =
//         Boolean(isActive);
//     }

//     if (featured !== undefined) {
//       updates.featured =
//         Boolean(featured);
//     }

//     if (isNewArrival !== undefined) {
//       updates.is_new_arrival =
//         Boolean(isNewArrival);
//     }

//     if (isBestSeller !== undefined) {
//       updates.is_best_seller =
//         Boolean(isBestSeller);
//     }

//     if (updates.price !== undefined) {
//       if (
//         !Number.isFinite(updates.price) ||
//         updates.price < 0
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid product price",
//         });
//       }
//     }

//     if (
//       updates.old_price !== undefined &&
//       updates.old_price !== null &&
//       (
//         !Number.isFinite(updates.old_price) ||
//         updates.old_price < 0
//       )
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid old price",
//       });
//     }

//     if (
//       updates.stock_quantity !== undefined &&
//       (
//         !Number.isInteger(updates.stock_quantity) ||
//         updates.stock_quantity < 0
//       )
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid stock quantity",
//       });
//     }

//     if (
//       Object.keys(updates).length === 0
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "No product changes provided",
//       });
//     }

//     const {
//       data: product,
//       error,
//     } = await supabase
//       .from("products")
//       .update(updates)
//       .eq("id", id)
//       .select(ADMIN_PRODUCT_SELECT)
//       .single();

//     if (error || !product) {
//       console.error(
//         "Admin update product database error:",
//         error
//       );

//       return res.status(404).json({
//         success: false,
//         message: "Product not found",
//       });
//     }

//     return res.json({
//       success: true,
//       message: "Product updated successfully",
//       product,
//     });
//   } catch (error) {
//     console.error(
//       "Admin update product error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to update product",
//     });
//   }
// }

// /*
//  * ACTIVATE OR DEACTIVATE PRODUCT
//  */
// async function updateProductStatus(req, res) {
//   try {
//     const { id } = req.params;
//     const { isActive } = req.body;

//     if (!id) {
//       return res.status(400).json({
//         success: false,
//         message: "Product ID is required",
//       });
//     }

//     if (typeof isActive !== "boolean") {
//       return res.status(400).json({
//         success: false,
//         message: "isActive must be true or false",
//       });
//     }

//     const {
//       data: product,
//       error,
//     } = await supabase
//       .from("products")
//       .update({
//         is_active: isActive,
//       })
//       .eq("id", id)
//       .select(ADMIN_PRODUCT_SELECT)
//       .single();

//     if (error || !product) {
//       console.error(
//         "Admin update product status database error:",
//         error
//       );

//       return res.status(404).json({
//         success: false,
//         message: "Product not found",
//       });
//     }

//     return res.json({
//       success: true,
//       message: isActive
//         ? "Product activated successfully"
//         : "Product deactivated successfully",
//       product,
//     });
//   } catch (error) {
//     console.error(
//       "Admin update product status error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to update product status",
//     });
//   }
// }

// /*
//  * SOFT DELETE PRODUCT
//  */
// async function deleteAdminProduct(req, res) {
//   try {
//     const { id } = req.params;

//     if (!id) {
//       return res.status(400).json({
//         success: false,
//         message: "Product ID is required",
//       });
//     }

//     const {
//       data: product,
//       error,
//     } = await supabase
//       .from("products")
//       .update({
//         is_active: false,
//       })
//       .eq("id", id)
//       .select(`
//         id,
//         name,
//         is_active
//       `)
//       .single();

//     if (error || !product) {
//       return res.status(404).json({
//         success: false,
//         message: "Product not found",
//       });
//     }

//     return res.json({
//       success: true,
//       message: "Product deactivated successfully",
//       product,
//     });
//   } catch (error) {
//     console.error(
//       "Admin delete product error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Failed to deactivate product",
//     });
//   }
// }

// export {
//   getAdminProducts,
//   createAdminProduct,
//   updateAdminProduct,
//   deleteAdminProduct,
//   updateProductStatus,
// };



import supabase from "../config/supabase.js";

/*
 * VALIDATE PRODUCT DETAILS
 *
 * product_details is stored as JSONB.
 */
function validateProductDetails(details) {
  if (
    details === undefined ||
    details === null
  ) {
    return {
      valid: true,
      value: {},
    };
  }

  if (
    typeof details !== "object" ||
    Array.isArray(details)
  ) {
    return {
      valid: false,
      message: "Product details must be a valid object",
    };
  }

  const stringFields = [
    "shelfLife",
    "storageInstructions",
    "origin",
    "dietaryInfo",
    "manufacturingDetails",
    "netQuantity",
  ];

  for (const field of stringFields) {
    if (
      details[field] !== undefined &&
      typeof details[field] !== "string"
    ) {
      return {
        valid: false,
        message: `${field} must be text`,
      };
    }
  }

  if (
    details.ingredients !== undefined &&
    !Array.isArray(details.ingredients)
  ) {
    return {
      valid: false,
      message: "Ingredients must be an array",
    };
  }

  if (
    details.allergens !== undefined &&
    !Array.isArray(details.allergens)
  ) {
    return {
      valid: false,
      message: "Allergens must be an array",
    };
  }

  if (
    details.nutrition !== undefined &&
    (
      typeof details.nutrition !== "object" ||
      details.nutrition === null ||
      Array.isArray(details.nutrition)
    )
  ) {
    return {
      valid: false,
      message: "Nutrition must be a valid object",
    };
  }

  return {
    valid: true,
    value: details,
  };
}

/*
 * SHARED ADMIN PRODUCT SELECTION
 */
const ADMIN_PRODUCT_SELECT = `
  id,
  category_id,
  name,
  slug,
  description,
  long_description,
  price,
  old_price,
  unit,
  image_url,
  images,
  product_details,
  stock_quantity,
  is_active,
  featured,
  is_new_arrival,
  is_best_seller,
  rating,
  review_count,
  created_at,
  updated_at,
  categories (
    id,
    name,
    slug
  ),
  product_variants (
    id,
    product_id,
    label,
    sku,
    price,
    old_price,
    stock_quantity,
    is_active,
    sort_order,
    created_at,
    updated_at
  )
`;

/*
 * GET ALL ADMIN PRODUCTS
 */
async function getAdminProducts(req, res) {
  try {
    const {
      data: products,
      error,
    } = await supabase
      .from("products")
      .select(ADMIN_PRODUCT_SELECT)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error(
        "Admin get products database error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Failed to fetch products",
      });
    }

    return res.json({
      success: true,
      products: products || [],
    });
  } catch (error) {
    console.error(
      "Admin get products error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
}

/*
 * CREATE ADMIN PRODUCT
 */
async function createAdminProduct(req, res) {
  try {
    const {
      categoryId,
      name,
      slug,
      description,
      longDescription,
      price,
      oldPrice,
      unit,
      imageUrl,
      images,
      productDetails,
      stockQuantity,
      isActive,
      featured,
      isNewArrival,
      isBestSeller,
    } = req.body;

    if (
      !name?.trim() ||
      !slug?.trim() ||
      price === undefined ||
      !unit?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, slug, price and unit are required",
      });
    }

    const detailsValidation =
      validateProductDetails(productDetails);

    if (!detailsValidation.valid) {
      return res.status(400).json({
        success: false,
        message: detailsValidation.message,
      });
    }

    const productData = {
      category_id: categoryId || null,

      name: name.trim(),

      slug: slug.trim(),

      description:
        description?.trim() || null,

      long_description:
        longDescription?.trim() || null,

      price: Number(price),

      old_price:
        oldPrice === undefined ||
        oldPrice === null ||
        oldPrice === ""
          ? null
          : Number(oldPrice),

      unit: unit.trim(),

      image_url:
        imageUrl?.trim() || null,

      images:
        Array.isArray(images)
          ? images
          : [],

      product_details:
        detailsValidation.value,

      stock_quantity:
        stockQuantity === undefined
          ? 0
          : Number(stockQuantity),

      is_active:
        isActive === undefined
          ? true
          : Boolean(isActive),

      featured:
        featured === undefined
          ? false
          : Boolean(featured),

      is_new_arrival:
        isNewArrival === undefined
          ? false
          : Boolean(isNewArrival),

      is_best_seller:
        isBestSeller === undefined
          ? false
          : Boolean(isBestSeller),
    };

    if (
      !Number.isFinite(productData.price) ||
      productData.price < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product price",
      });
    }

    if (
      !Number.isInteger(
        productData.stock_quantity
      ) ||
      productData.stock_quantity < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock quantity",
      });
    }

    if (
      productData.old_price !== null &&
      (
        !Number.isFinite(productData.old_price) ||
        productData.old_price < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid old price",
      });
    }

    const {
      data: product,
      error,
    } = await supabase
      .from("products")
      .insert(productData)
      .select(ADMIN_PRODUCT_SELECT)
      .single();

    if (error) {
      console.error(
        "Admin create product database error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Failed to create product",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error(
      "Admin create product error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
}

/*
 * UPDATE ADMIN PRODUCT
 */
async function updateAdminProduct(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const {
      categoryId,
      name,
      slug,
      description,
      longDescription,
      price,
      oldPrice,
      unit,
      imageUrl,
      images,
      productDetails,
      stockQuantity,
      isActive,
      featured,
      isNewArrival,
      isBestSeller,
    } = req.body;

    const updates = {};

    if (categoryId !== undefined) {
      updates.category_id =
        categoryId || null;
    }

    if (name !== undefined) {
      updates.name = name.trim();
    }

    if (slug !== undefined) {
      updates.slug = slug.trim();
    }

    if (description !== undefined) {
      updates.description =
        description.trim();
    }

    if (longDescription !== undefined) {
      updates.long_description =
        longDescription.trim();
    }

    if (price !== undefined) {
      updates.price = Number(price);
    }

    if (oldPrice !== undefined) {
      updates.old_price =
        oldPrice === null ||
        oldPrice === ""
          ? null
          : Number(oldPrice);
    }

    if (unit !== undefined) {
      updates.unit = unit.trim();
    }

    if (imageUrl !== undefined) {
      updates.image_url =
        imageUrl.trim() || null;
    }

    if (images !== undefined) {
      updates.images = Array.isArray(images)
        ? images
        : [];
    }

    if (productDetails !== undefined) {
      const detailsValidation =
        validateProductDetails(productDetails);

      if (!detailsValidation.valid) {
        return res.status(400).json({
          success: false,
          message: detailsValidation.message,
        });
      }

      updates.product_details =
        detailsValidation.value;
    }

    if (stockQuantity !== undefined) {
      updates.stock_quantity =
        Number(stockQuantity);
    }

    if (isActive !== undefined) {
      updates.is_active =
        Boolean(isActive);
    }

    if (featured !== undefined) {
      updates.featured =
        Boolean(featured);
    }

    if (isNewArrival !== undefined) {
      updates.is_new_arrival =
        Boolean(isNewArrival);
    }

    if (isBestSeller !== undefined) {
      updates.is_best_seller =
        Boolean(isBestSeller);
    }

    if (updates.price !== undefined) {
      if (
        !Number.isFinite(updates.price) ||
        updates.price < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price",
        });
      }
    }

    if (
      updates.old_price !== undefined &&
      updates.old_price !== null &&
      (
        !Number.isFinite(updates.old_price) ||
        updates.old_price < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid old price",
      });
    }

    if (
      updates.stock_quantity !== undefined &&
      (
        !Number.isInteger(updates.stock_quantity) ||
        updates.stock_quantity < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock quantity",
      });
    }

    if (
      Object.keys(updates).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "No product changes provided",
      });
    }

    const {
      data: product,
      error,
    } = await supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .select(ADMIN_PRODUCT_SELECT)
      .single();

    if (error || !product) {
      console.error(
        "Admin update product database error:",
        error
      );

      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error(
      "Admin update product error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
}

/*
 * ACTIVATE OR DEACTIVATE PRODUCT
 */
async function updateProductStatus(req, res) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const {
      data: product,
      error,
    } = await supabase
      .from("products")
      .update({
        is_active: isActive,
      })
      .eq("id", id)
      .select(ADMIN_PRODUCT_SELECT)
      .single();

    if (error || !product) {
      console.error(
        "Admin update product status database error:",
        error
      );

      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.json({
      success: true,
      message: isActive
        ? "Product activated successfully"
        : "Product deactivated successfully",
      product,
    });
  } catch (error) {
    console.error(
      "Admin update product status error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update product status",
    });
  }
}

/*
 * SOFT DELETE PRODUCT
 */
async function deleteAdminProduct(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const {
      data: product,
      error,
    } = await supabase
      .from("products")
      .update({
        is_active: false,
      })
      .eq("id", id)
      .select(`
        id,
        name,
        is_active
      `)
      .single();

    if (error || !product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.json({
      success: true,
      message: "Product deactivated successfully",
      product,
    });
  } catch (error) {
    console.error(
      "Admin delete product error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate product",
    });
  }
}

export {
  getAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  updateProductStatus,
};
