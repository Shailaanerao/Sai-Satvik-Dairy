import supabase from "../config/supabase.js";

export async function getAdminAnalytics(req, res) {
  try {
    const [
      { data: orders, error: ordersError },
      { data: products, error: productsError },
    ] = await Promise.all([
      supabase
        .from("orders")
        .select(`
          id,
          status,
          payment_status,
          subtotal,
          total_amount,
          created_at,
          order_items (
            id,
            product_id,
            product_name,
            quantity,
            unit_price,
            total_price
          )
        `)
        .order("created_at", { ascending: false }),

      supabase
        .from("products")
        .select(`
          id,
          name,
          price,
          stock_quantity,
          is_active,
          category_id,
          categories (
            name
          )
        `),
    ]);

    if (ordersError) throw ordersError;
    if (productsError) throw productsError;

    return res.json({
      success: true,
      orders: orders || [],
      products: products || [],
    });
  } catch (error) {
    console.error("Admin analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load analytics data.",
    });
  }
}