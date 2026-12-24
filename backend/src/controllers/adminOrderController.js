import supabase from "../config/supabase.js";


export async function getAdminOrders(req, res) {
  try {
    const { data: orders, error } = await supabase
      .from("orders")
      .select(`
        id,
        user_id,
        status,
        payment_status,
        payment_method,
        subtotal,
        discount,
        delivery_charge,
        total_amount,
        coupon_code,
        shipping_address,
        created_at,
        updated_at,
        order_items (
          id,
          product_id,
          product_name,
          quantity,
          unit_price,
          total_price
        )
      `)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error("Get admin orders database error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch orders.",
      });
    }

    const orderIds = (orders || []).map(
      (order) => order.id
    );

    let cancellations = [];

    if (orderIds.length > 0) {
      const {
        data,
        error: cancellationError,
      } = await supabase
        .from("order_cancellations")
        .select(`
          id,
          order_id,
          cancelled_by,
          cancelled_by_role,
          cancellation_reason,
          cancellation_stage,
          return_received_at,
          return_received_by,
          stock_restored_at,
          created_at,
          updated_at
        `)
        .in("order_id", orderIds);

      if (cancellationError) {
        console.error(
          "Get order cancellation records error:",
          cancellationError
        );

        return res.status(500).json({
          success: false,
          message: "Failed to fetch order return details.",
        });
      }

      cancellations = data || [];
    }

const cancellationMap = new Map(
  cancellations.map((item) => [
    String(item.order_id),
    item,
  ])
);

    const userIds = [
      ...new Set(
        (orders || [])
          .map((order) => order.user_id)
          .filter(Boolean)
      ),
    ];

    let profiles = [];

    if (userIds.length > 0) {
      const {
        data,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, mobile")
        .in("id", userIds);

      if (profileError) {
        console.error(
          "Get admin order customer profiles error:",
          profileError
        );
      } else {
        profiles = data || [];
      }
    }

    const profileMap = new Map(
      profiles.map((profile) => [
        profile.id,
        profile,
      ])
    );

    const formattedOrders = (orders || []).map(
      (order) => {
        const profile = profileMap.get(order.user_id);

        return {
          ...order,

          customer: {
            id: order.user_id,
            firstName: profile?.first_name || "",
            lastName: profile?.last_name || "",
            mobile: profile?.mobile || "",
          },

        cancellation:
  cancellationMap.get(String(order.id)) || null,
        };
      }
    );

    return res.json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Get admin orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders.",
    });
  }
}


export async function getAdminOrderById(
  req,
  res
) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required.",
      });
    }

    const {
      data: order,
      error,
    } = await supabase
      .from("orders")
      .select(`
        id,
        user_id,
        status,
        payment_status,
        payment_method,
        subtotal,
        discount,
        delivery_charge,
        total_amount,
        coupon_code,
        shipping_address,
        created_at,
        updated_at,
        order_items (
          id,
          product_id,
          product_name,
          quantity,
          unit_price,
          total_price
        )
      `)
      .eq("id", id)
      .single();

    if (error) {
      console.error(
        "Get admin order database error:",
        error
      );

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    let customer = null;

    if (order.user_id) {
      const {
        data: profile,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select(
          "id, first_name, last_name, mobile"
        )
        .eq("id", order.user_id)
        .single();

      if (!profileError && profile) {
        customer = {
          id: profile.id,
          firstName:
            profile.first_name || "",
          lastName:
            profile.last_name || "",
          mobile:
            profile.mobile || "",
        };
      }
    }

    return res.json({
      success: true,
      order: {
        ...order,
        customer,
      },
    });
  } catch (error) {
    console.error(
      "Get admin order by ID error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order.",
    });
  }
}



export async function updateAdminOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const adminId = req.user?.id;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "processing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];

    if (!/^\d+$/.test(String(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const {
      data: existingOrder,
      error: fetchError,
    } = await supabase
      .from("orders")
      .select("id, public_order_code, status")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      console.error("Admin order lookup error:", fetchError);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve order.",
      });
    }

    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (status === "cancelled") {
      const currentStatus = existingOrder.status;

      if (
        currentStatus === "cancelled" ||
        currentStatus === "delivered"
      ) {
        return res.status(400).json({
          success: false,
          message:
            currentStatus === "cancelled"
              ? "This order is already cancelled."
              : "Delivered orders cannot be cancelled.",
        });
      }

      const allowedCancellationStatuses = [
        "pending",
        "confirmed",
        "processing",
        "out_for_delivery",
      ];

      if (!allowedCancellationStatuses.includes(currentStatus)) {
        return res.status(400).json({
          success: false,
          message: "This order cannot be cancelled in its current status.",
        });
      }

      const cancellationReason =
        currentStatus === "out_for_delivery"
          ? "delivery_refused"
          : "admin_cancellation";

      const {
        data: cancellationResult,
        error: cancellationError,
      } = await supabase.rpc("cancel_order_secure", {
        p_public_order_code: existingOrder.public_order_code,
        p_actor_id: adminId,
        p_actor_role: "admin",
        p_cancellation_reason: cancellationReason,
      });

      if (cancellationError) {
        console.error("Secure admin cancellation error:", cancellationError);
        return res.status(400).json({
          success: false,
          message: "Order cancellation could not be completed.",
        });
      }

      if (cancellationResult?.success === false) {
        return res.status(400).json({
          success: false,
          message:
            cancellationResult.message ||
            "Order cancellation was rejected.",
        });
      }

      const {
        data: updatedOrder,
        error: updateFetchError,
      } = await supabase
        .from("orders")
        .select("id, public_order_code, status, updated_at")
        .eq("id", id)
        .single();

      if (updateFetchError) {
        console.error("Fetch cancelled order error:", updateFetchError);
        return res.status(500).json({
          success: false,
          message: "Cancellation completed, but order details could not be retrieved.",
        });
      }

      return res.json({
        success: true,
        message:
          cancellationReason === "delivery_refused"
            ? "Delivery refusal recorded. Inspect the returned goods before confirming their return."
            : "Order cancelled and stock restoration processed.",
        order: updatedOrder,
        cancellation: cancellationResult,
      });
    }

    // Normal status updates; cancellation is handled only by the secure RPC.
    const {
      data: updatedOrder,
      error: updateError,
    } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id)
      .select("id, public_order_code, status, updated_at")
      .single();

    if (updateError) {
      console.error("Update admin order status error:", updateError);
      return res.status(500).json({
        success: false,
        message: "Failed to update order status.",
      });
    }

    return res.json({
      success: true,
      message: "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update admin order status error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update order status.",
    });
  }
}



export async function updateAdminPaymentStatus(
  req,
  res
) {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    const allowedPaymentStatuses = [
      "pending",
      "paid",
      "failed",
      "refunded",
    ];

    if (
      !allowedPaymentStatuses.includes(
        paymentStatus
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment status.",
      });
    }

    const {
      data: order,
      error,
    } = await supabase
      .from("orders")
      .update({
        payment_status: paymentStatus,
      })
      .eq("id", id)
      .select(
        "id, payment_status, updated_at"
      )
      .single();

    if (error) {
      console.error(
        "Update admin payment status error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to update payment status.",
      });
    }

    return res.json({
      success: true,
      message:
        "Payment status updated successfully.",
      order,
    });
  } catch (error) {
    console.error(
      "Update admin payment status error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update payment status.",
    });
  }
}

export async function confirmAdminOrderReturn(req, res) {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;

    if (!/^\d+$/.test(String(id || "")) || !adminId) {
      return res.status(400).json({
        success: false,
        message: "Invalid order or admin identity.",
      });
    }

    // Find the order using its internal database ID.
    const {
      data: order,
      error: orderError,
    } = await supabase
      .from("orders")
      .select("id, public_order_code, status")
      .eq("id", id)
      .maybeSingle();

    if (orderError) {
      console.error("Find return order error:", orderError);

      return res.status(500).json({
        success: false,
        message: "Unable to verify the order.",
      });
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.status !== "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Only cancelled orders can have a return confirmed.",
      });
    }

    // Verify that this order is awaiting a doorstep return.
    const {
      data: cancellation,
      error: cancellationError,
    } = await supabase
      .from("order_cancellations")
      .select(`
        id,
        cancellation_reason,
        cancellation_stage,
        return_received_at,
        stock_restored_at
      `)
      .eq("order_id", order.id)
      .maybeSingle();

    if (cancellationError) {
      console.error(
        "Verify order cancellation error:",
        cancellationError
      );

      return res.status(500).json({
        success: false,
        message: "Unable to verify return details.",
      });
    }

    if (
      !cancellation ||
      cancellation.cancellation_stage !== "doorstep" ||
      cancellation.cancellation_reason !== "delivery_refused"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order is not awaiting a doorstep return.",
      });
    }

    if (
      cancellation.return_received_at ||
      cancellation.stock_restored_at
    ) {
      return res.status(409).json({
        success: false,
        message: "This return has already been confirmed.",
      });
    }

    // Restore stock through the protected database function.
    const {
      data: result,
      error: rpcError,
    } = await supabase.rpc("confirm_order_return_secure", {
      p_public_order_code: order.public_order_code,
      p_admin_id: adminId,
    });

    if (rpcError) {
      console.error("Confirm order return RPC error:", rpcError);

      return res.status(400).json({
        success: false,
        message: rpcError.message || "Unable to confirm returned goods.",
      });
    }

    if (!result?.success || !result?.stockRestored) {
      return res.status(400).json({
        success: false,
        message: "Return confirmation was not completed.",
      });
    }

    return res.json({
      success: true,
      message: "Returned goods received and stock restored successfully.",
      result,
    });
  } catch (error) {
    console.error("Confirm admin order return error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to confirm returned goods.",
    });
  }
}
