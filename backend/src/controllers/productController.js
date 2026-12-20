// // // // // import supabase from "../config/supabase.js";

// // // // // async function getProducts(req, res) {
// // // // //   try {
// // // // //     const {
// // // // //       category,
// // // // //       featured,
// // // // //       search,
// // // // //     } = req.query;

// // // // //     let query = supabase
// // // // //       .from("products")
// // // // //       .select(`
// // // // //         id,
// // // // //         category_id,
// // // // //         name,
// // // // //         slug,
// // // // //         description,
// // // // //         long_description,
// // // // //         price,
// // // // //         old_price,
// // // // //         unit,
// // // // //         image_url,
// // // // //         images,
// // // // //         stock_quantity,
// // // // //         is_active,
// // // // //         featured,
// // // // //         rating,
// // // // //         review_count,
// // // // //         created_at,
// // // // //         updated_at,
// // // // //         categories!inner (
// // // // //           id,
// // // // //           name,
// // // // //           slug
// // // // //         )
// // // // //       `)
// // // // //       .eq("is_active", true)
// // // // //       .order("created_at", {
// // // // //         ascending: false,
// // // // //       });

// // // // //     if (category) {
// // // // //       query = query.eq(
// // // // //         "categories.slug",
// // // // //         category
// // // // //       );
// // // // //     }

// // // // //     if (featured === "true") {
// // // // //       query = query.eq(
// // // // //         "featured",
// // // // //         true
// // // // //       );
// // // // //     }

// // // // //     if (search) {
// // // // //       query = query.or(
// // // // //         `name.ilike.%${search}%,description.ilike.%${search}%`
// // // // //       );
// // // // //     }

// // // // //     const {
// // // // //       data,
// // // // //       error,
// // // // //     } = await query;

// // // // //     if (error) {
// // // // //       console.error(
// // // // //         "Get products database error:",
// // // // //         error
// // // // //       );

// // // // //       return res.status(500).json({
// // // // //         success: false,
// // // // //         message: "Failed to fetch products",
// // // // //       });
// // // // //     }

// // // // //     return res.json({
// // // // //       success: true,
// // // // //       products: data || [],
// // // // //     });
// // // // //   } catch (error) {
// // // // //     console.error(
// // // // //       "Get products error:",
// // // // //       error
// // // // //     );

// // // // //     return res.status(500).json({
// // // // //       success: false,
// // // // //       message: "Failed to fetch products",
// // // // //     });
// // // // //   }
// // // // // }

// // // // // async function getProductById(req, res) {
// // // // //   try {
// // // // //     const { id } = req.params;

// // // // //     const {
// // // // //       data: product,
// // // // //       error,
// // // // //     } = await supabase
// // // // //       .from("products")
// // // // //       .select(`
// // // // //         id,
// // // // //         category_id,
// // // // //         name,
// // // // //         slug,
// // // // //         description,
// // // // //         long_description,
// // // // //         price,
// // // // //         old_price,
// // // // //         unit,
// // // // //         image_url,
// // // // //         images,
// // // // //         stock_quantity,
// // // // //         is_active,
// // // // //         featured,
// // // // //         rating,
// // // // //         review_count,
// // // // //         created_at,
// // // // //         updated_at,
// // // // //         categories (
// // // // //           id,
// // // // //           name,
// // // // //           slug
// // // // //         )
// // // // //       `)
// // // // //       .eq("id", id)
// // // // //       .eq("is_active", true)
// // // // //       .single();

// // // // //     if (error || !product) {
// // // // //       return res.status(404).json({
// // // // //         success: false,
// // // // //         message: "Product not found",
// // // // //       });
// // // // //     }

// // // // //     return res.json({
// // // // //       success: true,
// // // // //       product,
// // // // //     });
// // // // //   } catch (error) {
// // // // //     console.error(
// // // // //       "Get product by ID error:",
// // // // //       error
// // // // //     );

// // // // //     return res.status(500).json({
// // // // //       success: false,
// // // // //       message: "Failed to fetch product",
// // // // //     });
// // // // //   }
// // // // // }

// // // // // export {
// // // // //   getProducts,
// // // // //   getProductById,
// // // // // };


// // // // import supabase from "../config/supabase.js";

// // // // async function getProducts(req, res) {
// // // //   try {
// // // //     const { category, featured, search } = req.query;

// // // //     let query = supabase
// // // //       .from("products")
// // // //       .select(`
// // // //         id,
// // // //         category_id,
// // // //         name,
// // // //         slug,
// // // //         description,
// // // //         long_description,
// // // //         price,
// // // //         old_price,
// // // //         unit,
// // // //         image_url,
// // // //         images,
// // // //         stock_quantity,
// // // //         is_active,
// // // //         featured,
// // // //         rating,
// // // //         review_count,
// // // //         created_at,
// // // //         updated_at,
// // // //         categories!inner (
// // // //           id,
// // // //           name,
// // // //           slug
// // // //         )
// // // //       `)
// // // //       .eq("is_active", true)
// // // //       .order("created_at", { ascending: false });

// // // //     if (category) {
// // // //       query = query.eq("categories.slug", category);
// // // //     }

// // // //     if (featured === "true") {
// // // //       query = query.eq("featured", true);
// // // //     }

// // // //     if (search) {
// // // //       query = query.or(
// // // //         `name.ilike.%${search}%,description.ilike.%${search}%`
// // // //       );
// // // //     }

// // // //     const { data, error } = await query;

// // // //     if (error) {
// // // //       console.error("Get products database error:", error);

// // // //       return res.status(500).json({
// // // //         success: false,
// // // //         message: "Failed to fetch products",
// // // //       });
// // // //     }

// // // //     return res.json({
// // // //       success: true,
// // // //       products: data || [],
// // // //     });
// // // //   } catch (error) {
// // // //     console.error("Get products error:", error);

// // // //     return res.status(500).json({
// // // //       success: false,
// // // //       message: "Failed to fetch products",
// // // //     });
// // // //   }
// // // // }

// // // // async function getProductBySlug(req, res) {
// // // //   try {
// // // //     const { slug } = req.params;

// // // //     if (!slug) {
// // // //       return res.status(400).json({
// // // //         success: false,
// // // //         message: "Product slug is required",
// // // //       });
// // // //     }

// // // //     const { data: product, error } = await supabase
// // // //       .from("products")
// // // //       .select(`
// // // //         id,
// // // //         category_id,
// // // //         name,
// // // //         slug,
// // // //         description,
// // // //         long_description,
// // // //         price,
// // // //         old_price,
// // // //         unit,
// // // //         image_url,
// // // //         images,
// // // //         stock_quantity,
// // // //         is_active,
// // // //         featured,
// // // //         rating,
// // // //         review_count,
// // // //         created_at,
// // // //         updated_at,
// // // //         categories (
// // // //           id,
// // // //           name,
// // // //           slug
// // // //         )
// // // //       `)
// // // //       .eq("slug", slug)
// // // //       .eq("is_active", true)
// // // //       .single();

// // // //     if (error || !product) {
// // // //       return res.status(404).json({
// // // //         success: false,
// // // //         message: "Product not found",
// // // //       });
// // // //     }

// // // //     return res.json({
// // // //       success: true,
// // // //       product,
// // // //     });
// // // //   } catch (error) {
// // // //     console.error("Get product by slug error:", error);

// // // //     return res.status(500).json({
// // // //       success: false,
// // // //       message: "Failed to fetch product",
// // // //     });
// // // //   }
// // // // }

// // // // export {
// // // //   getProducts,
// // // //   getProductBySlug,
// // // // };



// // // import supabase from "../config/supabase.js";

// // // // =====================================================
// // // // GET ALL PRODUCTS
// // // // =====================================================

// // // async function getProducts(req, res) {
// // //   try {
// // //     const { category, featured, search } = req.query;

// // //     let query = supabase
// // //       .from("products")
// // //       .select(`
// // //         id,
// // //         category_id,
// // //         name,
// // //         slug,
// // //         description,
// // //         long_description,
// // //         price,
// // //         old_price,
// // //         unit,
// // //         image_url,
// // //         images,
// // //         stock_quantity,
// // //         is_active,
// // //         featured,
// // //         rating,
// // //         review_count,
// // //         created_at,
// // //         updated_at,
// // //         categories!inner (
// // //           id,
// // //           name,
// // //           slug
// // //         )
// // //       `)
// // //       .eq("is_active", true)
// // //       .order("created_at", { ascending: false });

// // //     if (category) {
// // //       query = query.eq("categories.slug", category);
// // //     }

// // //     if (featured === "true") {
// // //       query = query.eq("featured", true);
// // //     }

// // //     if (search) {
// // //       query = query.or(
// // //         `name.ilike.%${search}%,description.ilike.%${search}%`
// // //       );
// // //     }

// // //     const { data, error } = await query;

// // //     if (error) {
// // //       console.error("Get products database error:", error);

// // //       return res.status(500).json({
// // //         success: false,
// // //         message: "Failed to fetch products",
// // //       });
// // //     }

// // //     return res.json({
// // //       success: true,
// // //       products: data || [],
// // //     });
// // //   } catch (error) {
// // //     console.error("Get products error:", error);

// // //     return res.status(500).json({
// // //       success: false,
// // //       message: "Failed to fetch products",
// // //     });
// // //   }
// // // }

// // // // =====================================================
// // // // GET PRODUCT BY SLUG
// // // // =====================================================

// // // async function getProductBySlug(req, res) {
// // //   try {
// // //     const { slug } = req.params;

// // //     if (!slug) {
// // //       return res.status(400).json({
// // //         success: false,
// // //         message: "Product slug is required",
// // //       });
// // //     }

// // //     const { data: product, error } = await supabase
// // //       .from("products")
// // //       .select(`
// // //         id,
// // //         category_id,
// // //         name,
// // //         slug,
// // //         description,
// // //         long_description,
// // //         price,
// // //         old_price,
// // //         unit,
// // //         image_url,
// // //         images,
// // //         stock_quantity,
// // //         is_active,
// // //         featured,
// // //         rating,
// // //         review_count,
// // //         created_at,
// // //         updated_at,
// // //         categories (
// // //           id,
// // //           name,
// // //           slug
// // //         )
// // //       `)
// // //       .eq("slug", slug)
// // //       .eq("is_active", true)
// // //       .single();

// // //     if (error || !product) {
// // //       return res.status(404).json({
// // //         success: false,
// // //         message: "Product not found",
// // //       });
// // //     }

// // //     return res.json({
// // //       success: true,
// // //       product,
// // //     });
// // //   } catch (error) {
// // //     console.error("Get product by slug error:", error);

// // //     return res.status(500).json({
// // //       success: false,
// // //       message: "Failed to fetch product",
// // //     });
// // //   }
// // // }

// // // // =====================================================
// // // // GET PRODUCT PAIRINGS
// // // // =====================================================

// // // async function getProductPairings(req, res) {
// // //   try {
// // //     const { data, error } = await supabase
// // //       .from("product_pairings")
// // //       .select(`
// // //         id,
// // //         title,
// // //         description,
// // //         image_url,
// // //         label,
// // //         display_order,
// // //         is_active,
// // //         created_at,
// // //         updated_at
// // //       `)
// // //       .eq("is_active", true)
// // //       .order("display_order", { ascending: true });

// // //     if (error) {
// // //       console.error(
// // //         "Get product pairings database error:",
// // //         error
// // //       );

// // //       return res.status(500).json({
// // //         success: false,
// // //         message: "Failed to fetch product pairings",
// // //       });
// // //     }

// // //     return res.json({
// // //       success: true,
// // //       pairings: data || [],
// // //     });
// // //   } catch (error) {
// // //     console.error("Get product pairings error:", error);

// // //     return res.status(500).json({
// // //       success: false,
// // //       message: "Failed to fetch product pairings",
// // //     });
// // //   }
// // // }

// // // // =====================================================
// // // // EXPORT CONTROLLERS
// // // // =====================================================

// // // export {
// // //   getProducts,
// // //   getProductBySlug,
// // //   getProductPairings,
// // // };



// // import supabase from "../config/supabase.js";

// // // =====================================================
// // // GET ALL PRODUCTS
// // // =====================================================

// // async function getProducts(req, res) {
// //   try {
// //     const { category, featured, search } = req.query;

// //     let query = supabase
// //       .from("products")
// //       .select(`
// //         id,
// //         category_id,
// //         name,
// //         slug,
// //         description,
// //         long_description,
// //         price,
// //         old_price,
// //         unit,
// //         image_url,
// //         images,
// //         stock_quantity,
// //         is_active,
// //         featured,
// //         rating,
// //         review_count,
// //         created_at,
// //         updated_at,
// //         categories!inner (
// //           id,
// //           name,
// //           slug
// //         )
// //       `)
// //       .eq("is_active", true)
// //       .order("created_at", { ascending: false });

// //     if (category) {
// //       query = query.eq("categories.slug", category);
// //     }

// //     if (featured === "true") {
// //       query = query.eq("featured", true);
// //     }

// //     if (search) {
// //       query = query.or(
// //         `name.ilike.%${search}%,description.ilike.%${search}%`
// //       );
// //     }

// //     const { data, error } = await query;

// //     if (error) {
// //       console.error("Get products database error:", error);

// //       return res.status(500).json({
// //         success: false,
// //         message: "Failed to fetch products",
// //       });
// //     }

// //     return res.json({
// //       success: true,
// //       products: data || [],
// //     });
// //   } catch (error) {
// //     console.error("Get products error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to fetch products",
// //     });
// //   }
// // }

// // // =====================================================
// // // GET PRODUCT BY SLUG
// // // Includes active product variants
// // // =====================================================

// // async function getProductBySlug(req, res) {
// //   try {
// //     const { slug } = req.params;

// //     if (!slug) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Product slug is required",
// //       });
// //     }

// //     const { data: product, error } = await supabase
// //       .from("products")
// //       .select(`
// //         id,
// //         category_id,
// //         name,
// //         slug,
// //         description,
// //         long_description,
// //         price,
// //         old_price,
// //         unit,
// //         image_url,
// //         images,
// //         stock_quantity,
// //         is_active,
// //         featured,
// //         rating,
// //         review_count,
// //         created_at,
// //         updated_at,

// //         categories (
// //           id,
// //           name,
// //           slug
// //         ),

// //         product_variants (
// //           id,
// //           product_id,
// //           label,
// //           sku,
// //           price,
// //           old_price,
// //           stock_quantity,
// //           is_active,
// //           sort_order,
// //           created_at,
// //           updated_at
// //         )
// //       `)
// //       .eq("slug", slug)
// //       .eq("is_active", true)
// //       .eq("product_variants.is_active", true)
// //       .order("sort_order", {
// //         referencedTable: "product_variants",
// //         ascending: true,
// //       })
// //       .single();

// //     if (error || !product) {
// //       console.error("Get product by slug database error:", error);

// //       return res.status(404).json({
// //         success: false,
// //         message: "Product not found",
// //       });
// //     }

// //     return res.json({
// //       success: true,
// //       product: {
// //         ...product,
// //         product_variants: product.product_variants || [],
// //       },
// //     });
// //   } catch (error) {
// //     console.error("Get product by slug error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to fetch product",
// //     });
// //   }
// // }

// // // =====================================================
// // // GET PRODUCT PAIRINGS
// // // =====================================================

// // async function getProductPairings(req, res) {
// //   try {
// //     const { data, error } = await supabase
// //       .from("product_pairings")
// //       .select(`
// //         id,
// //         title,
// //         description,
// //         image_url,
// //         label,
// //         display_order,
// //         is_active,
// //         created_at,
// //         updated_at
// //       `)
// //       .eq("is_active", true)
// //       .order("display_order", { ascending: true });

// //     if (error) {
// //       console.error(
// //         "Get product pairings database error:",
// //         error
// //       );

// //       return res.status(500).json({
// //         success: false,
// //         message: "Failed to fetch product pairings",
// //       });
// //     }

// //     return res.json({
// //       success: true,
// //       pairings: data || [],
// //     });
// //   } catch (error) {
// //     console.error("Get product pairings error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to fetch product pairings",
// //     });
// //   }
// // }

// // // =====================================================
// // // EXPORT CONTROLLERS
// // // =====================================================

// // export {
// //   getProducts,
// //   getProductBySlug,
// //   getProductPairings,
// // };



// import supabase from "../config/supabase.js";

// // =====================================================
// // GET ALL PRODUCTS
// // =====================================================

// async function getProducts(req, res) {
//   try {
//     const { category, featured, search } = req.query;

//     let query = supabase
//       .from("products")
//       .select(`
//         id,
//         category_id,
//         name,
//         slug,
//         description,
//         long_description,
//         price,
//         old_price,
//         unit,
//         image_url,
//         images,
//         stock_quantity,
//         is_active,
//         featured,
//         is_new_arrival,
//         is_best_seller,
//         rating,
//         review_count,
//         created_at,
//         updated_at,
//         categories!inner (
//           id,
//           name,
//           slug
//         )
//       `)
//       .eq("is_active", true)
//       .order("created_at", { ascending: false });

//     if (category) {
//       query = query.eq("categories.slug", category);
//     }

//     if (featured === "true") {
//       query = query.eq("featured", true);
//     }

//     if (search) {
//       query = query.or(
//         `name.ilike.%${search}%,description.ilike.%${search}%`
//       );
//     }

//     const { data, error } = await query;

//     if (error) {
//       console.error("Get products database error:", error);

//       return res.status(500).json({
//         success: false,
//         message: "Failed to fetch products",
//       });
//     }

//     return res.json({
//       success: true,
//       products: data || [],
//     });
//   } catch (error) {
//     console.error("Get products error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch products",
//     });
//   }
// }

// // =====================================================
// // GET PRODUCT BY SLUG
// // Includes active product variants
// // =====================================================

// async function getProductBySlug(req, res) {
//   try {
//     const { slug } = req.params;

//     if (!slug) {
//       return res.status(400).json({
//         success: false,
//         message: "Product slug is required",
//       });
//     }

//     const { data: product, error } = await supabase
//       .from("products")
//       .select(`
//         id,
//         category_id,
//         name,
//         slug,
//         description,
//         long_description,
//         price,
//         old_price,
//         unit,
//         image_url,
//         images,
//         stock_quantity,
//         is_active,
//         featured,
//         is_new_arrival,
//         is_best_seller,
//         rating,
//         review_count,
//         created_at,
//         updated_at,

//         categories (
//           id,
//           name,
//           slug
//         ),

//         product_variants (
//           id,
//           product_id,
//           label,
//           sku,
//           price,
//           old_price,
//           stock_quantity,
//           is_active,
//           sort_order,
//           created_at,
//           updated_at
//         )
//       `)
//       .eq("slug", slug)
//       .eq("is_active", true)
//       .eq("product_variants.is_active", true)
//       .order("sort_order", {
//         referencedTable: "product_variants",
//         ascending: true,
//       })
//       .single();

//     if (error || !product) {
//       console.error("Get product by slug database error:", error);

//       return res.status(404).json({
//         success: false,
//         message: "Product not found",
//       });
//     }

//     return res.json({
//       success: true,
//       product: {
//         ...product,
//         product_variants: product.product_variants || [],
//       },
//     });
//   } catch (error) {
//     console.error("Get product by slug error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch product",
//     });
//   }
// }

// // =====================================================
// // GET PRODUCT PAIRINGS
// // =====================================================

// async function getProductPairings(req, res) {
//   try {
//     const { data, error } = await supabase
//       .from("product_pairings")
//       .select(`
//         id,
//         title,
//         description,
//         image_url,
//         label,
//         display_order,
//         is_active,
//         created_at,
//         updated_at
//       `)
//       .eq("is_active", true)
//       .order("display_order", { ascending: true });

//     if (error) {
//       console.error(
//         "Get product pairings database error:",
//         error
//       );

//       return res.status(500).json({
//         success: false,
//         message: "Failed to fetch product pairings",
//       });
//     }

//     return res.json({
//       success: true,
//       pairings: data || [],
//     });
//   } catch (error) {
//     console.error("Get product pairings error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch product pairings",
//     });
//   }
// }

// // =====================================================
// // EXPORT CONTROLLERS
// // =====================================================

// export {
//   getProducts,
//   getProductBySlug,
//   getProductPairings,
// };


import supabase from "../config/supabase.js";

// Fields returned for products throughout the storefront.
const PRODUCT_FIELDS = `
  id,
  category_id,
  name,
  slug,
  product_code,
  description,
  long_description,
  price,
  old_price,
  unit,
  image_url,
  images,
  stock_quantity,
  is_active,
  featured,
  is_new_arrival,
  is_best_seller,
  rating,
  review_count,
  product_details,
  created_at,
  updated_at
`;

// GET ALL ACTIVE PRODUCTS

async function getProducts(req, res) {
  try {
    const { category, featured, search } = req.query;

    let query = supabase
      .from("products")
      .select(`
        ${PRODUCT_FIELDS},

        categories!inner (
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
      `)
      .eq("is_active", true)
      .order("sort_order", {
        referencedTable: "product_variants",
        ascending: true,
      })
      .order("created_at", { ascending: false });

    if (category) {
      query = query.eq("categories.slug", category);
    }

    if (featured === "true") {
      query = query.eq("featured", true);
    }

    if (search) {
      query = query.or(
        `name.ilike.%${search}%,description.ilike.%${search}%`
      );
    }

    const { data, error } = await query;

    if (error) {
      console.error("Get products database error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch products",
      });
    }

    const products = (data || []).map((product) => ({
      ...product,
      product_variants: (product.product_variants || []).filter(
        (variant) => variant.is_active !== false
      ),
    }));

    return res.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
}


// GET PRODUCT BY PRODUCT CODE OR LEGACY SLUG
async function getProductBySlug(req, res) {
  try {
    const { slug: identifier } = req.params;

    if (!identifier) {
      return res.status(400).json({
        success: false,
        message: "Product identifier is required",
      });
    }

    const productSelect = `
      ${PRODUCT_FIELDS},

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

    // First, search using the permanent product code.
    let { data: product, error } = await supabase
      .from("products")
      .select(productSelect)
      .eq("product_code", identifier)
      .eq("is_active", true)
      .eq("product_variants.is_active", true)
      .order("sort_order", {
        referencedTable: "product_variants",
        ascending: true,
      })
      .maybeSingle();

    if (error) {
      console.error("Product code lookup error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch product",
      });
    }

    // If no product code matches, support existing slug-based URLs.
    if (!product) {
      const legacyResult = await supabase
        .from("products")
        .select(productSelect)
        .eq("slug", identifier)
        .eq("is_active", true)
        .eq("product_variants.is_active", true)
        .order("sort_order", {
          referencedTable: "product_variants",
          ascending: true,
        })
        .maybeSingle();

      product = legacyResult.data;
      error = legacyResult.error;
    }

    if (error) {
      console.error("Get product database error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch product",
      });
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.json({
      success: true,
      product: {
        ...product,
        product_variants: product.product_variants || [],
      },
    });
  } catch (error) {
    console.error("Get product by identifier error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
}

// GET PRODUCT PAIRINGS
async function getProductPairings(req, res) {
  try {
    const { data, error } = await supabase
      .from("product_pairings")
      .select(`
        id,
        title,
        description,
        image_url,
        label,
        display_order,
        is_active,
        created_at,
        updated_at
      `)
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Get product pairings database error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch product pairings",
      });
    }

    return res.json({
      success: true,
      pairings: data || [],
    });
  } catch (error) {
    console.error("Get product pairings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product pairings",
    });
  }
}

export {
  getProducts,
  getProductBySlug,
  getProductPairings,
};
