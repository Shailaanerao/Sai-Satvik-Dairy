"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgePercent,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Tag,
  ToggleLeft,
  ToggleRight,
  X,
  XCircle,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import "./coupons.css";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const EMPTY_FORM = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minimumOrderAmount: "0",
  maximumDiscount: "",
  usageLimit: "",
  perCustomerLimit: "1",
  startsAt: "",
  expiresAt: "",
  isActive: true,
  isWelcomeOffer: false,
};

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return "No date set";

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

function toDateTimeInput(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 16);
}

function toISOStringOrNull(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function getCouponState(coupon) {
  if (!coupon.is_active) {
    return { label: "Inactive", type: "inactive" };
  }

  const now = Date.now();

  if (coupon.starts_at && now < new Date(coupon.starts_at).getTime()) {
    return { label: "Scheduled", type: "scheduled" };
  }

  if (coupon.expires_at && now >= new Date(coupon.expires_at).getTime()) {
    return { label: "Expired", type: "expired" };
  }

  return { label: "Active", type: "active" };
}

function getDiscountLabel(coupon) {
  const value = Number(coupon.discount_value || 0);

  if (coupon.discount_type === "percentage") {
    return `${value}% off`;
  }

  return `${formatCurrency(value)} off`;
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthHeaders = useCallback(async () => {
    const { data, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    const token = data?.session?.access_token;

    if (!token) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }, []);

  const apiRequest = useCallback(
    async (path, options = {}) => {
      const headers = await getAuthHeaders();

      const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
          ...headers,
          ...(options.headers || {}),
        },
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || `Request failed (${response.status})`
        );
      }

      return result;
    },
    [getAuthHeaders]
  );

  const loadCoupons = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const result = await apiRequest("/admin/coupons");
      setCoupons(Array.isArray(result.coupons) ? result.coupons : []);
    } catch (err) {
      setError(err.message || "Unable to load coupons.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const stats = useMemo(() => {
    const active = coupons.filter(
      (coupon) => getCouponState(coupon).type === "active"
    ).length;

    const inactive = coupons.filter(
      (coupon) => !coupon.is_active
    ).length;

    const scheduled = coupons.filter(
      (coupon) => getCouponState(coupon).type === "scheduled"
    ).length;

    const expired = coupons.filter(
      (coupon) => getCouponState(coupon).type === "expired"
    ).length;

    return {
      total: coupons.length,
      active,
      inactive,
      scheduled,
      expired,
    };
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    const query = search.trim().toLowerCase();

    return coupons.filter((coupon) => {
      const state = getCouponState(coupon).type;

      const matchesSearch =
        !query ||
        String(coupon.code || "").toLowerCase().includes(query) ||
        String(coupon.description || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || state === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [coupons, search, statusFilter]);

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function openCreateModal() {
    setEditingCoupon(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(coupon) {
    setEditingCoupon(coupon);

    setForm({
      code: coupon.code || "",
      description: coupon.description || "",
      discountType: coupon.discount_type || "percentage",
      discountValue: String(coupon.discount_value ?? ""),
      minimumOrderAmount: String(coupon.minimum_order_amount ?? 0),
      maximumDiscount:
        coupon.maximum_discount == null
          ? ""
          : String(coupon.maximum_discount),
      usageLimit:
        coupon.usage_limit == null ? "" : String(coupon.usage_limit),
      perCustomerLimit: String(coupon.per_customer_limit ?? 1),
      startsAt: toDateTimeInput(coupon.starts_at),
      expiresAt: toDateTimeInput(coupon.expires_at),
      isActive: Boolean(coupon.is_active),
      isWelcomeOffer: Boolean(coupon.is_welcome_offer),
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingCoupon(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const code = form.code.trim().toUpperCase();
    const discountValue = Number(form.discountValue);
    const minimumOrderAmount = Number(form.minimumOrderAmount);
    const maximumDiscount =
      form.maximumDiscount === "" ? null : Number(form.maximumDiscount);
    const usageLimit =
      form.usageLimit === "" ? null : Number(form.usageLimit);
    const perCustomerLimit = Number(form.perCustomerLimit);

    if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
      setError(
        "Coupon code must be 3–40 characters using letters, numbers, hyphens or underscores."
      );
      return;
    }

    if (
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      (form.discountType === "percentage" && discountValue > 100)
    ) {
      setError(
        form.discountType === "percentage"
          ? "Percentage discount must be greater than 0 and cannot exceed 100."
          : "Enter a valid fixed discount amount."
      );
      return;
    }

    if (
      !Number.isFinite(minimumOrderAmount) ||
      minimumOrderAmount < 0
    ) {
      setError("Minimum order amount cannot be negative.");
      return;
    }

    if (
      maximumDiscount !== null &&
      (!Number.isFinite(maximumDiscount) || maximumDiscount <= 0)
    ) {
      setError("Maximum discount must be greater than zero.");
      return;
    }

    if (
      usageLimit !== null &&
      (!Number.isSafeInteger(usageLimit) || usageLimit < 1)
    ) {
      setError("Usage limit must be a positive whole number.");
      return;
    }

    if (
      !Number.isSafeInteger(perCustomerLimit) ||
      perCustomerLimit < 1
    ) {
      setError("Per-customer limit must be at least 1.");
      return;
    }

    const startsAt = toISOStringOrNull(form.startsAt);
    const expiresAt = toISOStringOrNull(form.expiresAt);

    if (
      startsAt &&
      expiresAt &&
      new Date(expiresAt) <= new Date(startsAt)
    ) {
      setError("Expiry date must be later than the start date.");
      return;
    }

    const payload = {
      code,
      description: form.description.trim(),
      discountType: form.discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscount,
      usageLimit,
      perCustomerLimit,
      startsAt,
      expiresAt,
      isActive: form.isActive,
      isWelcomeOffer: form.isWelcomeOffer,
    };

    setSaving(true);

    try {
      if (editingCoupon) {
        await apiRequest(`/admin/coupons/${editingCoupon.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setSuccess("Coupon updated successfully.");
      } else {
        await apiRequest("/admin/coupons", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess("Coupon created successfully.");
      }

      setModalOpen(false);
      setEditingCoupon(null);
      setForm(EMPTY_FORM);

      await loadCoupons(true);
    } catch (err) {
      setError(err.message || "Unable to save coupon.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleCoupon(coupon) {
    const nextStatus = !coupon.is_active;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} coupon ${coupon.code}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/admin/coupons/${coupon.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
      });

      setSuccess(
        nextStatus
          ? `${coupon.code} has been activated.`
          : `${coupon.code} has been deactivated.`
      );

      await loadCoupons(true);
    } catch (err) {
      setError(err.message || "Unable to update coupon status.");
    }
  }

  return (
    <div className="coupons-page">
      <div className="coupons-heading">
        <div>
          <div className="eyebrow">PROMOTIONS & OFFERS</div>
          <h1>Coupons</h1>
          <p>Manage discount codes and special offers for your customers.</p>
        </div>

        <div className="coupons-heading-actions">
          <button
            type="button"
            className="coupons-refresh-button"
            onClick={() => loadCoupons(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "coupons-spinning" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            className="coupons-primary-button"
            onClick={openCreateModal}
          >
            <Plus size={17} />
            Create coupon
          </button>
        </div>
      </div>

      {error && !modalOpen && (
        <div className="coupons-alert coupons-alert-error">
          <XCircle size={17} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="coupons-alert coupons-alert-success">
          <CheckCircle2 size={17} />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="coupons-stats-grid">
        <div className="coupons-stat-card">
          <div className="coupons-stat-icon green">
            <Tag size={19} />
          </div>
          <div>
            <span>Total coupons</span>
            <strong>{stats.total}</strong>
            <small>All created coupons</small>
          </div>
        </div>

        <div className="coupons-stat-card">
          <div className="coupons-stat-icon sage">
            <CheckCircle2 size={19} />
          </div>
          <div>
            <span>Active now</span>
            <strong>{stats.active}</strong>
            <small>Currently available</small>
          </div>
        </div>

        <div className="coupons-stat-card">
          <div className="coupons-stat-icon gold">
            <Clock3 size={19} />
          </div>
          <div>
            <span>Scheduled</span>
            <strong>{stats.scheduled}</strong>
            <small>Starting in the future</small>
          </div>
        </div>

        <div className="coupons-stat-card">
          <div className="coupons-stat-icon muted">
            <XCircle size={19} />
          </div>
          <div>
            <span>Inactive / expired</span>
            <strong>{stats.inactive + stats.expired}</strong>
            <small>{stats.inactive} inactive · {stats.expired} expired</small>
          </div>
        </div>
      </div>

      <section className="coupons-content-card">
        <div className="coupons-toolbar">
          <div>
            <h2>All coupons</h2>
            <p>View and manage your store discount codes.</p>
          </div>

          <div className="coupons-filters">
            <div className="coupons-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search coupon code..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter coupons by status"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="scheduled">Scheduled</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="coupons-loading">
            <Loader2 size={25} className="coupons-spinning" />
            <span>Loading coupons...</span>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="coupons-empty">
            <div className="coupons-empty-icon">
              <BadgePercent size={28} />
            </div>
            <h3>{coupons.length ? "No matching coupons" : "No coupons yet"}</h3>
            <p>
              {coupons.length
                ? "Try changing your search or status filter."
                : "Create your first discount coupon to offer savings to customers."}
            </p>
            {!coupons.length && (
              <button
                type="button"
                className="coupons-primary-button"
                onClick={openCreateModal}
              >
                <Plus size={16} />
                Create your first coupon
              </button>
            )}
          </div>
        ) : (
          <div className="coupons-table-wrap">
            <table className="coupons-table">
              <thead>
                <tr>
                  <th>Coupon</th>
                  <th>Discount</th>
                  <th>Minimum order</th>
                  <th>Usage limit</th>
                  <th>Validity</th>
                  <th>Status</th>
                  <th className="coupons-action-heading">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCoupons.map((coupon) => {
                  const state = getCouponState(coupon);

                  return (
                    <tr key={coupon.id}>
                      <td>
                        <div className="coupons-code-cell">
                          <strong>{coupon.code}</strong>
                          {coupon.description && (
                            <span>{coupon.description}</span>
                          )}
                          {coupon.is_welcome_offer && (
                            <small className="coupons-welcome-tag">
                              Welcome offer
                            </small>
                          )}
                        </div>
                      </td>

                      <td>
                        <strong className="coupons-discount-value">
                          {getDiscountLabel(coupon)}
                        </strong>
                        {coupon.discount_type === "percentage" &&
                          coupon.maximum_discount != null && (
                            <span className="coupons-cell-subtext">
                              Max. {formatCurrency(coupon.maximum_discount)}
                            </span>
                          )}
                      </td>

                      <td>{formatCurrency(coupon.minimum_order_amount)}</td>

                      <td>
                        {coupon.usage_limit == null
                          ? "Unlimited"
                          : `${coupon.usage_limit} uses`}
                        <span className="coupons-cell-subtext">
                          {coupon.per_customer_limit ?? 1} per customer
                        </span>
                      </td>

                      <td>
                        <div className="coupons-validity-cell">
                          <span>
                            <CalendarDays size={13} />
                            {coupon.starts_at
                              ? formatDate(coupon.starts_at)
                              : "Immediately"}
                          </span>
                          <small>
                            Until{" "}
                            {coupon.expires_at
                              ? formatDate(coupon.expires_at)
                              : "No expiry"}
                          </small>
                        </div>
                      </td>

                      <td>
                        <span className={`coupons-status ${state.type}`}>
                          <span />
                          {state.label}
                        </span>
                      </td>

                      <td>
                        <div className="coupons-row-actions">
                          <button
                            type="button"
                            className="coupons-icon-button"
                            title="Edit coupon"
                            aria-label={`Edit ${coupon.code}`}
                            onClick={() => openEditModal(coupon)}
                          >
                            <Edit3 size={16} />
                          </button>

                          <button
                            type="button"
                            className={`coupons-icon-button ${
                              coupon.is_active ? "deactivate" : "activate"
                            }`}
                            title={
                              coupon.is_active
                                ? "Deactivate coupon"
                                : "Activate coupon"
                            }
                            aria-label={
                              coupon.is_active
                                ? `Deactivate ${coupon.code}`
                                : `Activate ${coupon.code}`
                            }
                            onClick={() => toggleCoupon(coupon)}
                          >
                            {coupon.is_active ? (
                              <ToggleRight size={19} />
                            ) : (
                              <ToggleLeft size={19} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredCoupons.length > 0 && (
          <div className="coupons-table-footer">
            Showing {filteredCoupons.length} of {coupons.length} coupons
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="coupons-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            className="coupons-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="coupon-modal-title"
          >
            <div className="coupons-modal-header">
              <div>
                <span className="eyebrow">
                  {editingCoupon ? "UPDATE PROMOTION" : "NEW PROMOTION"}
                </span>
                <h2 id="coupon-modal-title">
                  {editingCoupon ? "Edit coupon" : "Create coupon"}
                </h2>
                <p>
                  Configure the discount and conditions for this coupon.
                </p>
              </div>

              <button
                type="button"
                className="coupons-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="coupons-modal-body">
                {error && (
                  <div className="coupons-alert coupons-alert-error">
                    <XCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="coupons-form-section">
                  <h3>Coupon details</h3>

                  <div className="coupons-form-grid">
                    <label className="coupons-field coupons-field-full">
                      <span>Coupon code *</span>
                      <input
                        type="text"
                        value={form.code}
                        onChange={(event) =>
                          updateField(
                            "code",
                            event.target.value.toUpperCase().replace(/\s/g, "")
                          )
                        }
                        placeholder="e.g. WELCOME10"
                        maxLength={40}
                        required
                      />
                      <small>3–40 characters. Letters, numbers, - and _ only.</small>
                    </label>

                    <label className="coupons-field coupons-field-full">
                      <span>Description</span>
                      <textarea
                        rows={2}
                        value={form.description}
                        onChange={(event) =>
                          updateField("description", event.target.value)
                        }
                        placeholder="Short description of this offer"
                      />
                    </label>
                  </div>
                </div>

                <div className="coupons-form-section">
                  <h3>Discount settings</h3>

                  <div className="coupons-form-grid">
                    <label className="coupons-field">
                      <span>Discount type *</span>
                      <select
                        value={form.discountType}
                        onChange={(event) =>
                          updateField("discountType", event.target.value)
                        }
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Fixed amount (₹)</option>
                      </select>
                    </label>

                    <label className="coupons-field">
                      <span>
                        Discount value *{" "}
                        {form.discountType === "percentage" ? "(%)" : "(₹)"}
                      </span>
                      <input
                        type="number"
                        min="0.01"
                        max={
                          form.discountType === "percentage" ? "100" : undefined
                        }
                        step="0.01"
                        value={form.discountValue}
                        onChange={(event) =>
                          updateField("discountValue", event.target.value)
                        }
                        placeholder={
                          form.discountType === "percentage" ? "10" : "100"
                        }
                        required
                      />
                    </label>

                    <label className="coupons-field">
                      <span>Minimum order amount (₹)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.minimumOrderAmount}
                        onChange={(event) =>
                          updateField("minimumOrderAmount", event.target.value)
                        }
                      />
                    </label>

                    <label className="coupons-field">
                      <span>Maximum discount (₹)</span>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.maximumDiscount}
                        onChange={(event) =>
                          updateField("maximumDiscount", event.target.value)
                        }
                        placeholder="No maximum"
                      />
                      <small>Optional. Mainly useful for percentage offers.</small>
                    </label>
                  </div>
                </div>

                <div className="coupons-form-section">
                  <h3>Usage limits</h3>

                  <div className="coupons-form-grid">
                    <label className="coupons-field">
                      <span>Total usage limit</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.usageLimit}
                        onChange={(event) =>
                          updateField("usageLimit", event.target.value)
                        }
                        placeholder="Unlimited"
                      />
                      <small>Leave empty for unlimited uses.</small>
                    </label>

                    <label className="coupons-field">
                      <span>Per-customer limit *</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.perCustomerLimit}
                        onChange={(event) =>
                          updateField("perCustomerLimit", event.target.value)
                        }
                        required
                      />
                    </label>
                  </div>
                </div>

                <div className="coupons-form-section">
                  <h3>Validity period</h3>

                  <div className="coupons-form-grid">
                    <label className="coupons-field">
                      <span>Start date</span>
                      <input
                        type="datetime-local"
                        value={form.startsAt}
                        onChange={(event) =>
                          updateField("startsAt", event.target.value)
                        }
                      />
                      <small>Leave empty to start immediately.</small>
                    </label>

                    <label className="coupons-field">
                      <span>Expiry date</span>
                      <input
                        type="datetime-local"
                        value={form.expiresAt}
                        onChange={(event) =>
                          updateField("expiresAt", event.target.value)
                        }
                      />
                      <small>Leave empty for no expiry date.</small>
                    </label>
                  </div>
                </div>

                <div className="coupons-form-section coupons-options-section">
                  <h3>Coupon options</h3>

                  <label className="coupons-check-option">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(event) =>
                        updateField("isActive", event.target.checked)
                      }
                    />
                    <span>
                      <strong>Active coupon</strong>
                      <small>Allow customers to use this coupon when valid.</small>
                    </span>
                  </label>

                  <label className="coupons-check-option">
                    <input
                      type="checkbox"
                      checked={form.isWelcomeOffer}
                      onChange={(event) =>
                        updateField("isWelcomeOffer", event.target.checked)
                      }
                    />
                    <span>
                      <strong>Welcome offer</strong>
                      <small>Restrict this offer to customers without previous orders.</small>
                    </span>
                  </label>
                </div>
              </div>

              <div className="coupons-modal-footer">
                <button
                  type="button"
                  className="coupons-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="coupons-primary-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="coupons-spinning" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      {editingCoupon ? "Save changes" : "Create coupon"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}