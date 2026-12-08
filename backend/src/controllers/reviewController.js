
import supabase from "../config/supabase.js";

/* =====================================================
   HELPER: GET CUSTOMER DISPLAY NAME
===================================================== */

async function getCustomerName(userId) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("first_name, last_name")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  const name = [
    profile?.first_name,
    profile?.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  return name || "Customer";
}

/* =====================================================
   HELPER: GET REVIEW SUMMARY
===================================================== */

async function getReviewSummary(productId) {
  const { data: reviews, error } = await supabase
    .from("product_reviews")
    .select("rating")
    .eq("product_id", productId);

  if (error) {
    throw error;
  }

  const reviewCount = reviews?.length || 0;

  const averageRating = reviewCount
    ? reviews.reduce(
        (total, review) => total + review.rating,
        0
      ) / reviewCount
    : 0;

  return {
    rating: Number(averageRating.toFixed(1)),
    reviewCount,
  };
}

/* =====================================================
   GET REVIEWS FOR A PRODUCT
   GET /api/reviews/product/:productId
===================================================== */

export async function getProductReviews(req, res) {
  try {
    const productId = Number(req.params.productId);

    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Check that the product exists.
    const { data: product, error: productError } =
      await supabase
        .from("products")
        .select("id, rating, review_count")
        .eq("id", productId)
        .maybeSingle();

    if (productError) {
      throw productError;
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Fetch saved reviews.
    const { data: reviews, error: reviewsError } =
      await supabase
        .from("product_reviews")
        .select(
          "id, product_id, user_id, rating, title, comment, created_at"
        )
        .eq("product_id", productId)
        .order("created_at", { ascending: false });

    if (reviewsError) {
      throw reviewsError;
    }

    // Fetch customer names from profiles.
    const userIds = [
      ...new Set(
        (reviews || []).map((review) => review.user_id)
      ),
    ];

    let profilesById = {};

    if (userIds.length > 0) {
      const { data: profiles, error: profilesError } =
        await supabase
          .from("profiles")
          .select("id, first_name, last_name")
          .in("id", userIds);

      if (profilesError) {
        throw profilesError;
      }

      profilesById = Object.fromEntries(
        (profiles || []).map((profile) => {
          const name = [
            profile.first_name,
            profile.last_name,
          ]
            .filter(Boolean)
            .join(" ")
            .trim();

          return [
            profile.id,
            name || "Customer",
          ];
        })
      );
    }

const formattedReviews = (reviews || []).map(
  (review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    name: profilesById[review.user_id] || "Customer",
    date: review.created_at,
    verifiedPurchase: true,
    isOwnReview: req.user?.id === review.user_id,
  })
);

    const summary = await getReviewSummary(productId);

    // Preserve existing sample ratings until real customer
    // reviews exist. Once they exist, use their actual average.
    const rating =
      summary.reviewCount > 0
        ? summary.rating
        : Number(product.rating || 0);

    const reviewCount =
      summary.reviewCount > 0
        ? summary.reviewCount
        : Number(product.review_count || 0);

    return res.status(200).json({
      success: true,
      reviews: formattedReviews,
      rating,
      reviewCount,
      hasCustomerReviews: summary.reviewCount > 0,
    });
  } catch (error) {
    console.error("Get product reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch product reviews",
    });
  }
}

/* =====================================================
   SUBMIT VERIFIED PRODUCT REVIEW
   POST /api/reviews
===================================================== */

export async function createProductReview(req, res) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const {
      productId: rawProductId,
      rating: rawRating,
      title,
      comment,
    } = req.body || {};

    const productId = Number(rawProductId);
    const rating = Number(rawRating);

    // Validate product ID.
    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Validate rating.
    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a rating between 1 and 5",
      });
    }

    // Validate title and comment.
    if (
      typeof title !== "string" ||
      title.trim().length < 2 ||
      title.trim().length > 120
    ) {
      return res.status(400).json({
        success: false,
        message: "Review title must contain 2–120 characters",
      });
    }

    if (
      typeof comment !== "string" ||
      comment.trim().length < 3 ||
      comment.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Review must contain 3–2000 characters",
      });
    }

    // Confirm that the product exists and is active.
    const { data: product, error: productError } =
      await supabase
        .from("products")
        .select("id")
        .eq("id", productId)
        .eq("is_active", true)
        .maybeSingle();

    if (productError) {
      throw productError;
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    // Find only this customer's delivered orders.
    const { data: deliveredOrders, error: ordersError } =
      await supabase
        .from("orders")
        .select("id")
        .eq("user_id", userId)
        .eq("status", "delivered");

    if (ordersError) {
      throw ordersError;
    }

    if (!deliveredOrders?.length) {
      return res.status(403).json({
        success: false,
        message: "You can review this product after it has been delivered to you",
      });
    }

    const deliveredOrderIds = deliveredOrders.map(
      (order) => order.id
    );

    // Confirm that one of those delivered orders contains
    // the product being reviewed.
    const { data: purchasedItems, error: itemsError } =
      await supabase
        .from("order_items")
        .select("order_id")
        .eq("product_id", productId)
        .in("order_id", deliveredOrderIds)
        .limit(1);

    if (itemsError) {
      throw itemsError;
    }

    if (!purchasedItems?.length) {
      return res.status(403).json({
        success: false,
        message: "You can only review products you have purchased and received",
      });
    }

    const orderId = purchasedItems[0].order_id;

    // Get the real customer name from their profile.
    const customerName = await getCustomerName(userId);

    // Save the review. The user ID and order ID are
    // determined by the backend, not trusted from the client.
    const { data: review, error: insertError } =
      await supabase
        .from("product_reviews")
        .insert({
          product_id: productId,
          user_id: userId,
          order_id: orderId,
          rating,
          title: title.trim(),
          comment: comment.trim(),
        })
        .select(
          "id, product_id, rating, title, comment, created_at"
        )
        .single();

    if (insertError) {
      if (insertError.code === "23505") {
        return res.status(409).json({
          success: false,
          message: "You have already reviewed this product",
        });
      }

      throw insertError;
    }

    const summary = await getReviewSummary(productId);

    return res.status(201).json({
      success: true,
      message: "Your verified review has been submitted successfully",
      review: {
        ...review,
        name: customerName,
        date: review.created_at,
        verifiedPurchase: true,
      },
      rating: summary.rating,
      reviewCount: summary.reviewCount,
    });
  } catch (error) {
    console.error("Create product review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your review",
    });
  }
}
