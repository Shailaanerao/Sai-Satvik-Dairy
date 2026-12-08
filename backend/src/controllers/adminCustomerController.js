
import supabase from "../config/supabase.js";

export async function getAdminCustomers(req, res) {
  try {
    // 1. Fetch customer profiles.
    const {
      data: profiles,
      error: profileError,
    } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, mobile, role")
      .eq("role", "customer");

    if (profileError) {
      console.error("Admin customers profile error:", profileError);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch customer profiles.",
      });
    }

    const customerProfiles = profiles || [];
    const customerIds = customerProfiles.map((profile) => profile.id);

    if (customerIds.length === 0) {
      return res.json({
        success: true,
        customers: [],
      });
    }

    // 2. Fetch customer email addresses from Supabase Auth.
    const authUsers = [];
    const perPage = 100;
    let page = 1;

    while (true) {
      const {
        data,
        error: authError,
      } = await supabase.auth.admin.listUsers({
        page,
        perPage,
      });

      if (authError) {
        console.error("Admin customers auth error:", authError);
        return res.status(500).json({
          success: false,
          message: "Failed to fetch customer email addresses.",
        });
      }

      const users = data?.users || [];
      authUsers.push(...users);

      if (users.length < perPage) break;
      page += 1;
    }

    const authUserMap = new Map(
      authUsers.map((user) => [user.id, user])
    );

    // 3. Fetch orders and calculate customer statistics.
    const {
      data: orders,
      error: ordersError,
    } = await supabase
      .from("orders")
      .select("id, user_id, status, total_amount, created_at")
      .in("user_id", customerIds)
      .order("created_at", { ascending: false });

    if (ordersError) {
      console.error("Admin customers orders error:", ordersError);
      return res.status(500).json({
        success: false,
        message: "Failed to calculate customer order statistics.",
      });
    }

    const orderStats = new Map();

    for (const order of orders || []) {
      if (!order.user_id) continue;

      if (!orderStats.has(order.user_id)) {
        orderStats.set(order.user_id, {
          totalOrders: 0,
          totalSpent: 0,
          lastOrderAt: null,
          recentOrders: [],
        });
      }

      const stats = orderStats.get(order.user_id);

      stats.totalOrders += 1;
      stats.totalSpent += Number(order.total_amount) || 0;

      if (!stats.lastOrderAt) {
        stats.lastOrderAt = order.created_at;
      }

      if (stats.recentOrders.length < 5) {
        stats.recentOrders.push({
          id: order.id,
          status: order.status,
          total_amount: order.total_amount,
          created_at: order.created_at,
        });
      }
    }

    // 4. Combine profile, auth and order information.
    const customers = customerProfiles.map((profile) => {
      const authUser = authUserMap.get(profile.id);
      const stats = orderStats.get(profile.id) || {
        totalOrders: 0,
        totalSpent: 0,
        lastOrderAt: null,
        recentOrders: [],
      };

      return {
        id: profile.id,
        firstName: profile.first_name || "",
        lastName: profile.last_name || "",
        mobile: profile.mobile || "",
        email: authUser?.email || "",
        isVerified: Boolean(authUser?.email_confirmed_at),
        role: profile.role || "customer",
        totalOrders: stats.totalOrders,
        totalSpent: Number(stats.totalSpent.toFixed(2)),
        lastOrderAt: stats.lastOrderAt,
        recentOrders: stats.recentOrders,
        createdAt: authUser?.created_at || null,
      };
    });

    // Show newest customer accounts first when creation dates are available.
    customers.sort((a, b) => {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return res.json({
      success: true,
      total: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get admin customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers.",
    });
  }
}
