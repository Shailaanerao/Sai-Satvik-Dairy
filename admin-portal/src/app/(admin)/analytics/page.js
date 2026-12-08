"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  IndianRupee,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
} from "lucide-react";

import { adminFetch } from "@/lib/api";
import "./analytics.css";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const dateLabel = (value, options = {}) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...options,
  });
};

const isPaid = (order) =>
  String(order.payment_status || "").toLowerCase() === "paid" ||
  String(order.status || "").toLowerCase() === "delivered";

const isCancelled = (order) =>
  String(order.status || "").toLowerCase() === "cancelled";

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  trend,
}) {
  return (
    <article className="analytics-stat-card">
      <div className="analytics-stat-top">
        <span>{title}</span>
        <div className="analytics-stat-icon">
          <Icon size={19} />
        </div>
      </div>

      <strong>{value}</strong>

      <div className="analytics-stat-bottom">
        <span>{detail}</span>

        {trend && (
          <span className="analytics-stat-trend">
            <ArrowUpRight size={14} />
            {trend}
          </span>
        )}
      </div>
    </article>
  );
}

function SalesChart({ data }) {
  const width = 700;
  const height = 230;
  const left = 12;
  const right = 12;
  const top = 15;
  const bottom = 32;

  const maxValue = Math.max(
    ...data.map((item) => item.revenue),
    1
  );

  const points = data.map((item, index) => {
    const x =
      left +
      (index / Math.max(data.length - 1, 1)) *
        (width - left - right);

    const y =
      top +
      (1 - item.revenue / maxValue) *
        (height - top - bottom);

    return { ...item, x, y };
  });

  const line = points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const area = `${line} L ${points[points.length - 1]?.x || width} ${
    height - bottom
  } L ${points[0]?.x || 0} ${height - bottom} Z`;

  return (
    <div className="analytics-chart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Revenue chart"
        preserveAspectRatio="none"
      >
        {[0, 1, 2, 3].map((lineIndex) => {
          const y =
            top +
            (lineIndex / 3) * (height - top - bottom);

          return (
            <line
              key={lineIndex}
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              className="analytics-grid-line"
            />
          );
        })}

        <path d={area} className="analytics-chart-area" />
        <path d={line} className="analytics-chart-line" />

        {points.map((point) => (
          <circle
            key={point.label}
            cx={point.x}
            cy={point.y}
            r="4"
            className="analytics-chart-point"
          />
        ))}
      </svg>

      <div className="analytics-chart-labels">
        {points.map((point) => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [period, setPeriod] = useState("30");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const response = await adminFetch("/admin/analytics");

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to load analytics."
        );
      }

      setOrders(response.orders || []);
      setProducts(response.products || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const analytics = useMemo(() => {
    const days = Number(period);
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);

    const filteredOrders = orders.filter((order) => {
      const created = new Date(order.created_at);
      return created >= startDate && created <= today;
    });

    const completedOrders = filteredOrders.filter(isPaid);
    const cancelledOrders = filteredOrders.filter(isCancelled);

    const revenue = completedOrders.reduce(
      (sum, order) => sum + Number(order.total_amount || 0),
      0
    );

    const averageOrder = completedOrders.length
      ? revenue / completedOrders.length
      : 0;

    const dailyData = [];

    for (let index = days - 1; index >= 0; index--) {
      const date = new Date(today);
      date.setDate(today.getDate() - index);

      const key = date.toDateString();

      const dayOrders = completedOrders.filter(
        (order) =>
          new Date(order.created_at).toDateString() === key
      );

      dailyData.push({
        label: date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        revenue: dayOrders.reduce(
          (sum, order) => sum + Number(order.total_amount || 0),
          0
        ),
      });
    }

    const productSales = {};

    completedOrders.forEach((order) => {
      (order.order_items || []).forEach((item) => {
        const name = item.product_name || "Unknown product";

        if (!productSales[name]) {
          productSales[name] = {
            name,
            quantity: 0,
            revenue: 0,
          };
        }

        productSales[name].quantity += Number(item.quantity || 0);
        productSales[name].revenue += Number(
          item.total_price ||
          Number(item.quantity || 0) * Number(item.unit_price || 0)
        );
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const categorySales = {};

    completedOrders.forEach((order) => {
      (order.order_items || []).forEach((item) => {
        const product = products.find(
          (entry) => String(entry.id) === String(item.product_id)
        );

        const category =
          product?.categories?.name || "Uncategorized";

        categorySales[category] =
          (categorySales[category] || 0) +
          Number(item.total_price || 0);
      });
    });

    const topCategories = Object.entries(categorySales)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const statusCounts = {};

    filteredOrders.forEach((order) => {
      const status = String(order.status || "unknown")
        .replaceAll("_", " ");

      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const lowStock = products.filter(
      (product) =>
        Number(product.stock_quantity || 0) <= 5 &&
        product.is_active
    );

    return {
      revenue,
      averageOrder,
      completedOrders: completedOrders.length,
      totalOrders: filteredOrders.length,
      cancelledOrders: cancelledOrders.length,
      dailyData,
      topProducts,
      topCategories,
      statusCounts,
      lowStock,
      activeProducts: products.filter(
        (product) => product.is_active
      ).length,
    };
  }, [orders, products, period]);

  const maxProductQuantity = Math.max(
    ...analytics.topProducts.map((item) => item.quantity),
    1
  );

  const maxCategoryRevenue = Math.max(
    ...analytics.topCategories.map((item) => item.value),
    1
  );

  if (loading) {
    return (
      <div className="analytics-loading">
        <RefreshCw className="spin" size={24} />
        <span>Preparing your analytics...</span>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <span className="eyebrow">BUSINESS OVERVIEW</span>
          <h1>Analytics</h1>
          <p>Understand your store performance and sales trends.</p>
        </div>

        <div className="analytics-heading-actions">
          <div className="analytics-period">
            <CalendarDays size={16} />

            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>

          <button
            className="analytics-refresh"
            onClick={loadAnalytics}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="analytics-error">
          <span>{error}</span>
          <button onClick={loadAnalytics}>Try again</button>
        </div>
      )}

      <div className="analytics-stats-grid">
        <StatCard
          title="Total revenue"
          value={currency(analytics.revenue)}
          detail="Paid and delivered orders"
          icon={IndianRupee}
        />

        <StatCard
          title="Total orders"
          value={analytics.totalOrders}
          detail={`${analytics.cancelledOrders} cancelled`}
          icon={ShoppingBag}
        />

        <StatCard
          title="Average order value"
          value={currency(analytics.averageOrder)}
          detail="Per paid or delivered order"
          icon={Activity}
        />

        <StatCard
          title="Completed orders"
          value={analytics.completedOrders}
          detail="Paid or delivered"
          icon={ArrowUpRight}
        />
      </div>

      <section className="analytics-panel analytics-revenue-panel">
        <div className="analytics-panel-heading">
          <div>
            <h2>Revenue overview</h2>
            <p>Revenue from paid and delivered orders</p>
          </div>

          <div className="analytics-revenue-total">
            <span>Period revenue</span>
            <strong>{currency(analytics.revenue)}</strong>
          </div>
        </div>

        {analytics.dailyData.length > 0 ? (
          <SalesChart data={analytics.dailyData} />
        ) : (
          <div className="analytics-empty">No revenue data available.</div>
        )}
      </section>

      <div className="analytics-two-columns">
        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Top selling products</h2>
              <p>Products ranked by units sold</p>
            </div>
            <Package size={19} />
          </div>

          {analytics.topProducts.length ? (
            <div className="analytics-ranking-list">
              {analytics.topProducts.map((item, index) => (
                <div className="analytics-ranking-item" key={item.name}>
                  <div className="analytics-ranking-number">
                    {index + 1}
                  </div>

                  <div className="analytics-ranking-content">
                    <div className="analytics-ranking-label">
                      <strong>{item.name}</strong>
                      <span>{item.quantity} sold</span>
                    </div>

                    <div className="analytics-progress">
                      <span
                        style={{
                          width: `${
                            (item.quantity / maxProductQuantity) * 100
                          }%`,
                        }}
                      />
                    </div>

                    <small>{currency(item.revenue)} revenue</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="analytics-empty">
              No product sales for this period.
            </div>
          )}
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Category performance</h2>
              <p>Revenue by product category</p>
            </div>
            <BarChart3 size={19} />
          </div>

          {analytics.topCategories.length ? (
            <div className="analytics-ranking-list">
              {analytics.topCategories.map((item, index) => (
                <div className="analytics-ranking-item" key={item.name}>
                  <div className="analytics-ranking-number">
                    {index + 1}
                  </div>

                  <div className="analytics-ranking-content">
                    <div className="analytics-ranking-label">
                      <strong>{item.name}</strong>
                      <span>{currency(item.value)}</span>
                    </div>

                    <div className="analytics-progress">
                      <span
                        style={{
                          width: `${
                            (item.value / maxCategoryRevenue) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="analytics-empty">
              No category sales for this period.
            </div>
          )}
        </section>
      </div>

      <div className="analytics-two-columns">
        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Order status</h2>
              <p>Order distribution for this period</p>
            </div>
            <ShoppingBag size={19} />
          </div>

          <div className="analytics-status-list">
            {Object.entries(analytics.statusCounts).length ? (
              Object.entries(analytics.statusCounts).map(
                ([status, count]) => (
                  <div className="analytics-status-row" key={status}>
                    <span className="analytics-status-dot" />
                    <span className="analytics-status-name">
                      {status.replace(/\b\w/g, (letter) =>
                        letter.toUpperCase()
                      )}
                    </span>
                    <strong>{count}</strong>
                  </div>
                )
              )
            ) : (
              <div className="analytics-empty">No orders in this period.</div>
            )}
          </div>
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Store snapshot</h2>
              <p>Current product inventory</p>
            </div>
            <Users size={19} />
          </div>

          <div className="analytics-snapshot">
            <div>
              <span>Active products</span>
              <strong>{analytics.activeProducts}</strong>
            </div>

            <div>
              <span>Total products</span>
              <strong>{products.length}</strong>
            </div>

            <div>
              <span>Low stock products</span>
              <strong className={analytics.lowStock.length ? "warning" : ""}>
                {analytics.lowStock.length}
              </strong>
            </div>
          </div>

          {analytics.lowStock.length > 0 && (
            <div className="analytics-low-stock">
              <strong>Needs attention</strong>

              {analytics.lowStock.slice(0, 4).map((product) => (
                <div key={product.id}>
                  <span>{product.name}</span>
                  <b>{product.stock_quantity} left</b>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}