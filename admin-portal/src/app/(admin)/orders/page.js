
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  Package,
  Clock3,
  Truck,
  CheckCircle2,
  Ban,
  WalletCards,
} from "lucide-react";
import { adminFetch } from "@/lib/api";
import "./orders.css";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES = [
  "pending",
  "paid",
  "failed",
  "refunded",
];

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function formatStatus(status) {
  return STATUS_LABELS[status] || status || "Unknown";
}

function formatPayment(status) {
  if (!status) return "Pending";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function customerName(customer) {
  const name = [
    customer?.firstName,
    customer?.lastName,
  ].filter(Boolean).join(" ");

  return name || "Customer";
}

function getNextStatus(status) {
  const transitions = {
    pending: "confirmed",
    confirmed: "processing",
    processing: "out_for_delivery",
    out_for_delivery: "delivered",
  };

  return transitions[status] || null;
}

function getAddress(address) {
  if (!address) return "No delivery address available.";

  if (typeof address === "string") return address;

  if (typeof address === "object") {
    return [
      address.full_name,
      address.name,
      address.address_line1,
      address.address_line2,
      address.address,
      address.landmark,
      address.city,
      address.state,
      address.pincode,
      address.postal_code,
      address.phone,
    ].filter(Boolean).join(", ") || "Address details unavailable.";
  }

  return "Address details unavailable.";
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchOrders = useCallback(async () => {
    const result = await adminFetch("/admin/orders");

    const orderList = Array.isArray(result?.orders)
      ? result.orders
      : [];

    setOrders(orderList);
    return orderList;
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const result = await adminFetch("/admin/orders");

        if (!active) return;

        setOrders(
          Array.isArray(result?.orders) ? result.orders : []
        );
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load orders.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const statistics = useMemo(() => ({
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    processing: orders.filter(
      (o) => ["confirmed", "processing"].includes(o.status)
    ).length,
    shipping: orders.filter(
      (o) => o.status === "out_for_delivery"
    ).length,
    delivered: orders.filter((o) => o.status === "delivered").length,
  }), [orders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const name = customerName(order.customer).toLowerCase();
      const mobile = String(order.customer?.mobile || "").toLowerCase();
      const id = String(order.id).toLowerCase();

      const matchesSearch =
        !term ||
        id.includes(term) ||
        name.includes(term) ||
        mobile.includes(term);

      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        (order.payment_status || "pending") === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  async function refreshOrders() {
    try {
      setRefreshing(true);
      setError("");
      setSuccess("");

      await fetchOrders();

      setSuccess("Orders refreshed successfully.");
    } catch (err) {
      setError(err.message || "Unable to refresh orders.");
    } finally {
      setRefreshing(false);
    }
  }

  async function updateOrderStatus(order, nextStatus) {
    if (!order?.id || !nextStatus) return;

    try {
      setUpdatingId(order.id);
      setError("");
      setSuccess("");

      await adminFetch(`/admin/orders/${order.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id
            ? { ...item, status: nextStatus }
            : item
        )
      );

      setSelectedOrder((previous) =>
        previous?.id === order.id
          ? { ...previous, status: nextStatus }
          : previous
      );

      setSuccess(`Order #${order.id} updated to ${formatStatus(nextStatus)}.`);
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function updatePaymentStatus(order, paymentStatus) {
    if (!order?.id || !paymentStatus) return;

    try {
      setUpdatingId(order.id);
      setError("");
      setSuccess("");

      await adminFetch(
        `/admin/orders/${order.id}/payment-status`,
        {
          method: "PATCH",
          body: JSON.stringify({ paymentStatus }),
        }
      );

      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id
            ? { ...item, payment_status: paymentStatus }
            : item
        )
      );

      setSelectedOrder((previous) =>
        previous?.id === order.id
          ? { ...previous, payment_status: paymentStatus }
          : previous
      );

      setSuccess(`Payment status for order #${order.id} updated.`);
    } catch (err) {
      setError(err.message || "Unable to update payment status.");
    } finally {
      setUpdatingId(null);
    }
  }

async function cancelOrder(order) {
  const message =
    order.status === "out_for_delivery"
      ? `Record delivery refusal for order #${order.id}? Stock will NOT be restored until the returned goods are physically received and inspected.`
      : `Are you sure you want to cancel order #${order.id}?`;

  const confirmed = window.confirm(message);

  if (!confirmed) return;

  await updateOrderStatus(order, "cancelled");
}


async function confirmReturnedGoods(order) {
  if (!order?.id || !order?.cancellation) return;

  const cancellation = order.cancellation;

  const eligible =
    order.status === "cancelled" &&
    cancellation.cancellation_stage === "doorstep" &&
    cancellation.cancellation_reason === "delivery_refused" &&
    !cancellation.return_received_at &&
    !cancellation.stock_restored_at;

  if (!eligible) {
    setError("This order is not eligible for return confirmation.");
    return;
  }

  const confirmed = window.confirm(
    `Confirm that all returned goods for order #${order.id} have been physically received and inspected? This will restore the full order quantity to inventory.`
  );

  if (!confirmed) return;

  try {
    setUpdatingId(order.id);
    setError("");
    setSuccess("");

    await adminFetch(
      `/admin/orders/${order.id}/confirm-return`,
      {
        method: "PATCH",
      }
    );

    const confirmedAt = new Date().toISOString();

    const updatedCancellation = {
      ...cancellation,
      return_received_at: confirmedAt,
      stock_restored_at: confirmedAt,
    };

    setOrders((previous) =>
      previous.map((item) =>
        item.id === order.id
          ? { ...item, cancellation: updatedCancellation }
          : item
      )
    );

    setSelectedOrder((previous) =>
      previous?.id === order.id
        ? { ...previous, cancellation: updatedCancellation }
        : previous
    );

    setSuccess(
      `Returned goods for order #${order.id} confirmed. Stock restored.`
    );
  } catch (err) {
    setError(
      err.message || "Unable to confirm returned goods."
    );
  } finally {
    setUpdatingId(null);
  }
}


  return (
    <section className="orders-page">
      <div className="page-heading orders-heading">
        <div>
          <span className="eyebrow">STORE MANAGEMENT</span>
          <h1>Orders</h1>
          <p>Track customer orders, payments and deliveries.</p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={refreshOrders}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "orders-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="orders-message orders-error">
          <strong>Something went wrong</strong>
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="orders-message orders-success">
          <span>{success}</span>
          <button onClick={() => setSuccess("")} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="orders-stats">
        <button
          className={`orders-stat ${statusFilter === "all" ? "selected" : ""}`}
          onClick={() => setStatusFilter("all")}
        >
          <span className="orders-stat-icon green">
            <Package size={19} />
          </span>
          <span className="orders-stat-copy">
            <small>Total orders</small>
            <strong>{statistics.total}</strong>
          </span>
        </button>

        <button
          className={`orders-stat ${statusFilter === "pending" ? "selected" : ""}`}
          onClick={() => setStatusFilter("pending")}
        >
          <span className="orders-stat-icon amber">
            <Clock3 size={19} />
          </span>
          <span className="orders-stat-copy">
            <small>Pending</small>
            <strong>{statistics.pending}</strong>
          </span>
        </button>

        <button
          className={`orders-stat ${statusFilter === "processing" ? "selected" : ""}`}
          onClick={() => setStatusFilter("processing")}
        >
          <span className="orders-stat-icon purple">
            <Package size={19} />
          </span>
          <span className="orders-stat-copy">
            <small>Processing</small>
            <strong>{statistics.processing}</strong>
          </span>
        </button>

        <button
          className={`orders-stat ${statusFilter === "out_for_delivery" ? "selected" : ""}`}
          onClick={() => setStatusFilter("out_for_delivery")}
        >
          <span className="orders-stat-icon blue">
            <Truck size={19} />
          </span>
          <span className="orders-stat-copy">
            <small>Out for delivery</small>
            <strong>{statistics.shipping}</strong>
          </span>
        </button>

        <button
          className={`orders-stat ${statusFilter === "delivered" ? "selected" : ""}`}
          onClick={() => setStatusFilter("delivered")}
        >
          <span className="orders-stat-icon green">
            <CheckCircle2 size={19} />
          </span>
          <span className="orders-stat-copy">
            <small>Delivered</small>
            <strong>{statistics.delivered}</strong>
          </span>
        </button>
      </div>

      <div className="orders-card">
        <div className="orders-card-heading">
          <div>
            <h2>All orders</h2>
            <p>View and manage orders placed by your customers.</p>
          </div>
          <span className="orders-count">
            {filteredOrders.length} of {orders.length} orders
          </span>
        </div>

        <div className="orders-toolbar">
          <div className="orders-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search order ID, customer or mobile..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by order status"
          >
            <option value="all">All order statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option value={status} key={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
            aria-label="Filter by payment status"
          >
            <option value="all">All payment statuses</option>
            {PAYMENT_STATUSES.map((status) => (
              <option value={status} key={status}>
                {formatPayment(status)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="orders-state">
            <span className="orders-loader" />
            <strong>Loading orders...</strong>
            <p>Please wait while we fetch your latest orders.</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="orders-state">
            <Package size={30} />
            <strong>No orders found</strong>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order status</th>
                  <th>Date</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const nextStatus = getNextStatus(order.status);
                  const isUpdating = updatingId === order.id;
                  const items = Array.isArray(order.order_items)
                    ? order.order_items
                    : [];

                  return (
                    <tr key={order.id}>
                      <td>
                        <div className="orders-id">
                          <strong>#{order.id}</strong>
                          <span>{order.payment_method || "Payment method —"}</span>
                        </div>
                      </td>

                      <td>
                        <div className="orders-customer">
                          <span className="orders-avatar">
                            {customerName(order.customer).charAt(0).toUpperCase()}
                          </span>
                          <span>
                            <strong>{customerName(order.customer)}</strong>
                            <small>{order.customer?.mobile || "No mobile"}</small>
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="orders-items">
                          {items.length === 0 ? (
                            <span>No items</span>
                          ) : (
                            <>
                              {items.slice(0, 2).map((item) => (
                                <span key={item.id}>
                                  {item.product_name} × {item.quantity}
                                </span>
                              ))}
                              {items.length > 2 && (
                                <small>+{items.length - 2} more items</small>
                              )}
                            </>
                          )}
                        </div>
                      </td>

                      <td>
                        <strong className="orders-amount">
                          {formatCurrency(order.total_amount)}
                        </strong>
                      </td>

                      <td>
                        <div className="orders-payment">
                          <span>{order.payment_method || "—"}</span>
                          <select
                            value={order.payment_status || "pending"}
                            disabled={isUpdating}
                            onChange={(event) =>
                              updatePaymentStatus(order, event.target.value)
                            }
                            aria-label={`Payment status for order ${order.id}`}
                          >
                            {PAYMENT_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {formatPayment(status)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td>
                        <div className="orders-status-actions">
                          <span className={`orders-status status-${order.status}`}>
                            <i />
                            {formatStatus(order.status)}
                          </span>

                          {nextStatus && (
                            <button
                              type="button"
                              className="orders-next-button"
                              disabled={isUpdating}
                              onClick={() => updateOrderStatus(order, nextStatus)}
                            >
                              {isUpdating
                                ? "Updating..."
                                : `Mark ${formatStatus(nextStatus)}`}
                            </button>
                          )}

                          {!["delivered", "cancelled"].includes(order.status) && (
                            <button
                              type="button"
                              className="orders-cancel-button"
                              disabled={isUpdating}
                              onClick={() => cancelOrder(order)}
                            >
                              Cancel order
                            </button>
                          )}


{order.status === "cancelled" &&
  order.cancellation?.cancellation_stage === "doorstep" &&
  order.cancellation?.cancellation_reason === "delivery_refused" &&
  !order.cancellation?.return_received_at &&
  !order.cancellation?.stock_restored_at && (
    <button
      type="button"
      className="orders-next-button"
      disabled={isUpdating}
      onClick={() => confirmReturnedGoods(order)}
    >
      {isUpdating
        ? "Confirming..."
        : "Confirm Returned Goods"}
    </button>
  )}


                        </div>
                      </td>

                      <td>
                        <span className="orders-date">
                          {formatDate(order.created_at)}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="orders-view-button"
                          onClick={() => setSelectedOrder(order)}
                          aria-label={`View order ${order.id}`}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div
          className="orders-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <section className="orders-modal">
            <header className="orders-modal-header">
              <div>
                <span className="eyebrow">ORDER DETAILS</span>
                <h2>Order #{selectedOrder.id}</h2>
                <p>{formatDate(selectedOrder.created_at)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </header>

            <div className="orders-modal-body">
              <div className="orders-detail-section">
                <h3>Customer information</h3>
                <p><strong>{customerName(selectedOrder.customer)}</strong></p>
                <p>{selectedOrder.customer?.mobile || "Mobile number unavailable"}</p>
              </div>

              <div className="orders-detail-section">
                <h3>Delivery address</h3>
                <p>{getAddress(selectedOrder.shipping_address)}</p>
              </div>

              <div className="orders-detail-section">
                <h3>Ordered items</h3>
                {selectedOrder.order_items?.length ? (
                  selectedOrder.order_items.map((item) => (
                    <div className="orders-detail-item" key={item.id}>
                      <span>
                        <strong>{item.product_name}</strong>
                        <small>Quantity: {item.quantity}</small>
                      </span>
                      <strong>{formatCurrency(item.total_price)}</strong>
                    </div>
                  ))
                ) : (
                  <p>No item details available.</p>
                )}
              </div>

              <div className="orders-detail-section orders-totals">
                <div><span>Subtotal</span><strong>{formatCurrency(selectedOrder.subtotal)}</strong></div>
                <div><span>Discount</span><strong>{formatCurrency(selectedOrder.discount)}</strong></div>
                <div><span>Delivery charge</span><strong>{formatCurrency(selectedOrder.delivery_charge)}</strong></div>
                <div className="orders-grand-total">
                  <span>Total amount</span>
                  <strong>{formatCurrency(selectedOrder.total_amount)}</strong>
                </div>
              </div>

              <div className="orders-detail-section">
                <h3>Payment</h3>
                <p>Method: {selectedOrder.payment_method || "—"}</p>
                <p>Status: {formatPayment(selectedOrder.payment_status)}</p>
                {selectedOrder.coupon_code && (
                  <p>Coupon: {selectedOrder.coupon_code}</p>
                )}
              </div>
            </div>

            <footer className="orders-modal-footer">
              <button
                type="button"
                className="orders-close-button"
                onClick={() => setSelectedOrder(null)}
              >
                Close details
              </button>
            </footer>
          </section>
        </div>
      )}
    </section>
  );
}
