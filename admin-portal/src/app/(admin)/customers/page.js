
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  UserCheck,
  ShoppingBag,
  Wallet,
  Eye,
  X,
  Mail,
  Phone,
  CalendarDays,
  Package,
} from "lucide-react";
import { adminFetch } from "@/lib/api";
import "./customers.css";

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function dateFormat(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fullName(customer) {
  return [customer.firstName, customer.lastName]
    .filter(Boolean)
    .join(" ") || "Customer";
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [error, setError] = useState("");

  async function loadCustomers() {
    const result = await adminFetch("/admin/customers");
    setCustomers(Array.isArray(result?.customers) ? result.customers : []);
  }

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const result = await adminFetch("/admin/customers");

        if (active) {
          setCustomers(
            Array.isArray(result?.customers) ? result.customers : []
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load customers.");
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

  const stats = useMemo(() => ({
    total: customers.length,
    verified: customers.filter((c) => c.isVerified).length,
    buyers: customers.filter((c) => c.totalOrders > 0).length,
    revenue: customers.reduce(
      (sum, customer) => sum + Number(customer.totalSpent || 0),
      0
    ),
  }), [customers]);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return customers.filter((customer) => {
      const name = fullName(customer).toLowerCase();
      const email = (customer.email || "").toLowerCase();
      const mobile = (customer.mobile || "").toLowerCase();

      const matchesSearch =
        !term ||
        name.includes(term) ||
        email.includes(term) ||
        mobile.includes(term);

      const matchesFilter =
        filter === "all" ||
        (filter === "verified" && customer.isVerified) ||
        (filter === "unverified" && !customer.isVerified) ||
        (filter === "buyers" && customer.totalOrders > 0) ||
        (filter === "no-orders" && customer.totalOrders === 0);

      return matchesSearch && matchesFilter;
    });
  }, [customers, search, filter]);

  async function refresh() {
    try {
      setRefreshing(true);
      setError("");
      await loadCustomers();
    } catch (err) {
      setError(err.message || "Unable to refresh customers.");
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <section className="customers-page">
      <div className="page-heading customers-heading">
        <div>
          <span className="eyebrow">STORE MANAGEMENT</span>
          <h1>Customers</h1>
          <p>Understand your customers and their shopping activity.</p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={refresh}
          disabled={loading || refreshing}
        >
          <RefreshCw className={refreshing ? "customers-spin" : ""} size={16} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="customers-error">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="customers-stats">
        <div className="customers-stat-card">
          <span className="customers-stat-icon green">
            <Users size={20} />
          </span>
          <div>
            <small>Total customers</small>
            <strong>{stats.total}</strong>
          </div>
        </div>

        <div className="customers-stat-card">
          <span className="customers-stat-icon blue">
            <UserCheck size={20} />
          </span>
          <div>
            <small>Verified accounts</small>
            <strong>{stats.verified}</strong>
          </div>
        </div>

        <div className="customers-stat-card">
          <span className="customers-stat-icon purple">
            <ShoppingBag size={20} />
          </span>
          <div>
            <small>Customers with orders</small>
            <strong>{stats.buyers}</strong>
          </div>
        </div>

        <div className="customers-stat-card">
          <span className="customers-stat-icon gold">
            <Wallet size={20} />
          </span>
          <div>
            <small>Total order value</small>
            <strong>{currency(stats.revenue)}</strong>
          </div>
        </div>
      </div>

      <div className="customers-card">
        <div className="customers-card-heading">
          <div>
            <h2>All customers</h2>
            <p>Customer accounts and purchase activity.</p>
          </div>
          <span className="customers-count">
            {filteredCustomers.length} of {customers.length} customers
          </span>
        </div>

        <div className="customers-toolbar">
          <div className="customers-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search name, email or mobile..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter customers"
          >
            <option value="all">All customers</option>
            <option value="verified">Verified</option>
            <option value="unverified">Not verified</option>
            <option value="buyers">With orders</option>
            <option value="no-orders">No orders</option>
          </select>
        </div>

        {loading ? (
          <div className="customers-state">
            <span className="customers-loader" />
            <strong>Loading customers...</strong>
            <p>Fetching customer accounts and order activity.</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="customers-state">
            <Users size={30} />
            <strong>No customers found</strong>
            <p>Try changing your search or filter.</p>
          </div>
        ) : (
          <div className="customers-table-wrap">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Verification</th>
                  <th>Total orders</th>
                  <th>Total spent</th>
                  <th>Last order</th>
                  <th>Profile</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customers-person">
                        <span className="customers-avatar">
                          {fullName(customer).charAt(0).toUpperCase()}
                        </span>
                        <span>
                          <strong>{fullName(customer)}</strong>
                          <small>
                            Joined {dateFormat(customer.createdAt)}
                          </small>
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="customers-contact">
                        <span>{customer.email || "Email unavailable"}</span>
                        <small>{customer.mobile || "Mobile unavailable"}</small>
                      </div>
                    </td>

                    <td>
                      <span className={`customers-verification ${customer.isVerified ? "verified" : "unverified"}`}>
                        <i />
                        {customer.isVerified ? "Verified" : "Not verified"}
                      </span>
                    </td>

                    <td>
                      <strong className="customers-order-count">
                        {customer.totalOrders}
                      </strong>
                    </td>

                    <td>
                      <strong className="customers-spent">
                        {currency(customer.totalSpent)}
                      </strong>
                    </td>

                    <td>
                      <span className="customers-date">
                        {dateFormat(customer.lastOrderAt)}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="customers-view-button"
                        onClick={() => setSelectedCustomer(customer)}
                        aria-label={`View ${fullName(customer)}`}
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedCustomer && (
        <div
          className="customers-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCustomer(null);
            }
          }}
        >
          <section className="customers-modal">
            <header className="customers-modal-header">
              <div className="customers-profile-heading">
                <span className="customers-profile-avatar">
                  {fullName(selectedCustomer).charAt(0).toUpperCase()}
                </span>
                <div>
                  <span className="eyebrow">CUSTOMER PROFILE</span>
                  <h2>{fullName(selectedCustomer)}</h2>
                  <p>
                    {selectedCustomer.isVerified
                      ? "Verified account"
                      : "Email not verified"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer profile"
              >
                <X size={20} />
              </button>
            </header>

            <div className="customers-modal-body">
              <div className="customers-profile-info">
                <div>
                  <Mail size={16} />
                  <span>
                    <small>Email address</small>
                    <strong>{selectedCustomer.email || "Unavailable"}</strong>
                  </span>
                </div>

                <div>
                  <Phone size={16} />
                  <span>
                    <small>Mobile number</small>
                    <strong>{selectedCustomer.mobile || "Unavailable"}</strong>
                  </span>
                </div>

                <div>
                  <CalendarDays size={16} />
                  <span>
                    <small>Account created</small>
                    <strong>{dateFormat(selectedCustomer.createdAt)}</strong>
                  </span>
                </div>
              </div>

              <div className="customers-profile-stats">
                <div>
                  <small>Total orders</small>
                  <strong>{selectedCustomer.totalOrders}</strong>
                </div>
                <div>
                  <small>Total spent</small>
                  <strong>{currency(selectedCustomer.totalSpent)}</strong>
                </div>
              </div>

              <div className="customers-history">
                <h3><Package size={16} /> Recent orders</h3>

                {selectedCustomer.recentOrders?.length ? (
                  selectedCustomer.recentOrders.map((order) => (
                    <div className="customers-history-row" key={order.id}>
                      <span>
                        <strong>Order #{order.id}</strong>
                        <small>{dateFormat(order.created_at)}</small>
                      </span>
                      <span>
                        <strong>{currency(order.total_amount)}</strong>
                        <small className={`customers-order-status ${order.status}`}>
                          {(order.status || "unknown").replaceAll("_", " ")}
                        </small>
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="customers-no-orders">
                    This customer has not placed any orders yet.
                  </p>
                )}
              </div>
            </div>

            <footer className="customers-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
              >
                Close profile
              </button>
            </footer>
          </section>
        </div>
      )}
    </section>
  );
}
