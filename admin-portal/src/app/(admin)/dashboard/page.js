"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Boxes, ClipboardList, IndianRupee, RefreshCw, ShoppingBag, Tags, Users } from "lucide-react";
import { adminFetch } from "@/lib/api";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
const dateLabel = (value) => value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

export default function DashboardPage() {
  const [data, setData] = useState({ products: [], categories: [], orders: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError("");
    try {
      const [productsData, categoriesData, ordersData] = await Promise.all([
        adminFetch("/admin/products"),
        adminFetch("/admin/categories"),
        adminFetch("/admin/orders"),
      ]);
      setData({
        products: productsData.products || [],
        categories: categoriesData.categories || [],
        orders: ordersData.orders || [],
      });
    } catch (loadError) {
      setError(loadError.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalRevenue = data.orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  const pendingOrders = data.orders.filter((order) => !["delivered", "cancelled"].includes(String(order.status || "").toLowerCase())).length;
  const activeProducts = data.products.filter((product) => product.is_active).length;
  const lowStock = data.products.filter((product) => Number(product.stock_quantity ?? 0) <= 5).length;
  const stats = [
    { label: "Total revenue", value: money(totalRevenue), note: "Across all recorded orders", icon: IndianRupee, tone: "green" },
    { label: "Total orders", value: data.orders.length.toLocaleString("en-IN"), note: `${pendingOrders} orders need attention`, icon: ShoppingBag, tone: "blue" },
    { label: "Active products", value: activeProducts.toLocaleString("en-IN"), note: `${data.products.length} products in catalogue`, icon: Boxes, tone: "gold" },
    { label: "Categories", value: data.categories.length.toLocaleString("en-IN"), note: `${lowStock} products at low stock`, icon: Tags, tone: "purple" },
  ];

  return (
    <div className="dashboard-page">
      <div className="page-heading"><div><span className="eyebrow">YOUR STORE AT A GLANCE</span><h1>Good afternoon.</h1><p>Here’s what’s happening with Sai Satvik today.</p></div><button className="refresh-button" onClick={() => load(true)} disabled={loading || refreshing}><RefreshCw size={16} className={refreshing ? "spin" : ""} />{refreshing ? "Refreshing" : "Refresh data"}</button></div>
      {error && <div className="dashboard-error">{error}<button onClick={() => load()}>Try again</button></div>}
      <div className="stats-grid">{stats.map((stat) => { const Icon = stat.icon; return <article className="stat-card" key={stat.label}><div className={`stat-icon ${stat.tone}`}><Icon size={20} /></div><span className="stat-label">{stat.label}</span><strong className="stat-value">{loading ? "—" : stat.value}</strong><span className="stat-note">{stat.note}</span></article>; })}</div>

      <div className="dashboard-columns">
        <section className="content-card orders-card"><div className="card-heading"><div><span className="eyebrow">LATEST ACTIVITY</span><h2>Recent orders</h2></div><span className="card-count">{data.orders.length} total</span></div>
          {loading ? <div className="empty-state">Loading orders…</div> : data.orders.length === 0 ? <div className="empty-state"><ClipboardList size={28} /><b>No orders yet</b><span>New customer orders will appear here.</span></div> : <div className="table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{data.orders.slice(0, 6).map((order) => <tr key={order.id}><td className="order-id">#{String(order.id).slice(0, 8)}</td><td>{[order.customer?.firstName, order.customer?.lastName].filter(Boolean).join(" ") || "Customer"}</td><td>{dateLabel(order.created_at)}</td><td className="amount-cell">{money(order.total_amount)}</td><td><span className={`status-pill ${String(order.status || "pending").toLowerCase().replaceAll(" ", "-")}`}>{order.status || "Pending"}</span></td></tr>)}</tbody></table></div>}
        </section>
        <section className="content-card inventory-card"><div className="card-heading"><div><span className="eyebrow">INVENTORY HEALTH</span><h2>Product overview</h2></div><Activity size={19} className="muted-icon" /></div>
          <div className="inventory-total"><strong>{loading ? "—" : data.products.length}</strong><span>Total products</span></div>
          <div className="inventory-line"><div><span>Active products</span><b>{loading ? "—" : activeProducts}</b></div><div className="progress-track"><span style={{ width: `${data.products.length ? (activeProducts / data.products.length) * 100 : 0}%` }} /></div></div>
          <div className="inventory-line"><div><span>Low stock (5 or less)</span><b className={lowStock ? "warning-text" : ""}>{loading ? "—" : lowStock}</b></div><div className="stock-note">Review stock levels regularly to avoid missed orders.</div></div>
          <div className="inventory-foot"><span><Users size={15} /> Customer accounts</span><b>See customer module in next phase</b></div>
        </section>
      </div>
      <section className="welcome-strip"><div className="welcome-symbol"><ShoppingBag size={22} /></div><div><b>Your admin workspace is connected.</b><p>Live product, category and order information is loaded from your existing Sai Satvik backend.</p></div><span className="connection-status"><i /> API connected</span></section>
    </div>
  );
}
