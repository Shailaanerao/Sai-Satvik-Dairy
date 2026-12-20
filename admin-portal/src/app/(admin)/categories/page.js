
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CircleOff,
  Edit3,
  FolderOpen,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Tags,
  Trash2,
  X,
} from "lucide-react";

import { adminFetch } from "@/lib/api";

const EMPTY_FORM = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
};

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);

  // Category image upload state
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [saving, setSaving] = useState(false);
  const [changingStatus, setChangingStatus] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");

  // Load categories
  const loadCategories = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await adminFetch("/admin/categories");

      if (response?.success === false) {
        throw new Error(
          response.message || "Unable to load categories."
        );
      }

      setCategories(response.categories || []);
    } catch (err) {
      setError(err.message || "Unable to load categories.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Generate and clean up local image preview URL
  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);

    setImagePreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [imageFile]);

  // Dashboard statistics
  const stats = useMemo(() => {
    const active = categories.filter(
      (item) => item.is_active
    ).length;

    return {
      total: categories.length,
      active,
      inactive: categories.length - active,
    };
  }, [categories]);

  // Search and status filtering
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        category.name?.toLowerCase().includes(query) ||
        category.slug?.toLowerCase().includes(query) ||
        category.description?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && category.is_active) ||
        (statusFilter === "inactive" && !category.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  // Open create modal
  function openCreateModal() {
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setFormError("");
    setModalOpen(true);
  }

  // Open edit modal
  function openEditModal(category) {
    setEditingCategory(category);

    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      imageUrl: category.image_url || "",
    });

    setImageFile(null);
    setFormError("");
    setModalOpen(true);
  }

  // Close modal
  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setFormError("");
  }

  // Update category name and automatically generate slug
  function updateName(value) {
    setForm((current) => ({
      ...current,
      name: value,
      slug: editingCategory
        ? current.slug
        : slugify(value),
    }));
  }

  // Update individual form fields
  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Select and validate category image
  function handleCategoryImageChange(event) {
    const file = event.target.files?.[0] || null;

    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setFormError(
        "Please select a transparent PNG or WebP image."
      );

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError(
        "Category image size must not exceed 5 MB."
      );

      event.target.value = "";
      return;
    }

    setFormError("");
    setImageFile(file);

    // Allow selecting the same file again later.
    event.target.value = "";
  }

  // Save category and upload image if selected
  async function handleSubmit(event) {
    event.preventDefault();

    setFormError("");
    setNotice("");

    const name = form.name.trim();
    const slug = form.slug.trim();

    if (!name) {
      setFormError("Please enter a category name.");
      return;
    }

    if (!slug) {
      setFormError("Please enter a category slug.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = form.imageUrl.trim();

      // Upload selected image before saving category
      if (imageFile) {
        const imageFormData = new FormData();

        imageFormData.append("image", imageFile);

        const uploadResult = await adminFetch(
          "/admin/categories/upload-image",
          {
            method: "POST",
            body: imageFormData,
          }
        );

        if (
          !uploadResult?.success ||
          !uploadResult?.imageUrl
        ) {
          throw new Error(
            uploadResult?.message ||
              "Category image upload failed."
          );
        }

        imageUrl = uploadResult.imageUrl;
      }

      const payload = {
        name,
        slug: slugify(slug),
        description: form.description.trim(),
        imageUrl,
      };

      // Update existing category
      if (editingCategory) {
        const response = await adminFetch(
          `/admin/categories/${editingCategory.id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        if (response?.success === false) {
          throw new Error(
            response.message || "Unable to update category."
          );
        }

        setNotice("Category updated successfully.");
      } else {
        // Create new category
        const response = await adminFetch(
          "/admin/categories",
          {
            method: "POST",
            body: JSON.stringify(payload),
          }
        );

        if (response?.success === false) {
          throw new Error(
            response.message || "Unable to create category."
          );
        }

        setNotice("Category created successfully.");
      }

      setModalOpen(false);
      setEditingCategory(null);
      setForm(EMPTY_FORM);
      setImageFile(null);

      await loadCategories(true);
    } catch (err) {
      setFormError(
        err.message || "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  }

  // Activate or deactivate category
  async function toggleStatus(category) {
    const nextStatus = !category.is_active;

    setChangingStatus(category.id);
    setError("");
    setNotice("");

    try {
      const response = await adminFetch(
        `/admin/categories/${category.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isActive: nextStatus,
          }),
        }
      );

      if (response?.success === false) {
        throw new Error(
          response.message || "Unable to update category status."
        );
      }

      setCategories((current) =>
        current.map((item) =>
          item.id === category.id
            ? { ...item, is_active: nextStatus }
            : item
        )
      );

      setNotice(
        nextStatus
          ? "Category activated successfully."
          : "Category deactivated successfully."
      );
    } catch (err) {
      setError(
        err.message || "Unable to update category status."
      );
    } finally {
      setChangingStatus(null);
    }
  }

  // Delete category
  async function deleteCategory(category) {
    const confirmed = window.confirm(
      `Delete "${category.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeleting(category.id);
    setError("");
    setNotice("");

    try {
      const response = await adminFetch(
        `/admin/categories/${category.id}`,
        {
          method: "DELETE",
        }
      );

      if (response?.success === false) {
        throw new Error(
          response.message || "Unable to delete category."
        );
      }

      setCategories((current) =>
        current.filter(
          (item) => item.id !== category.id
        )
      );

      setNotice("Category deleted successfully.");
    } catch (err) {
      setError(
        err.message || "Unable to delete category."
      );
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="categories-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">STORE MANAGEMENT</span>

          <h1>Categories</h1>

          <p>
            Organise your dairy products into clear, easy-to-browse categories.
          </p>
        </div>

        <div className="categories-heading-actions">
          <button
            className="refresh-button"
            onClick={() => loadCategories(true)}
            disabled={refreshing || loading}
          >
            <RefreshCw
              size={15}
              className={refreshing ? "spin" : ""}
            />
            Refresh
          </button>

          <button
            className="category-add-button"
            onClick={openCreateModal}
          >
            <Plus size={16} />
            Add category
          </button>
        </div>
      </div>

      {notice && (
        <div className="category-alert category-alert-success">
          <CheckCircle2 size={16} />

          <span>{notice}</span>

          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {error && (
        <div className="category-alert category-alert-error">
          <AlertCircle size={16} />

          <span>{error}</span>

          <button
            onClick={() => setError("")}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="category-stats">
        <div className="category-stat-card">
          <span className="category-stat-icon green">
            <Tags size={18} />
          </span>

          <div>
            <span>Total categories</span>
            <strong>{stats.total}</strong>
            <small>All store categories</small>
          </div>
        </div>

        <div className="category-stat-card">
          <span className="category-stat-icon sage">
            <CheckCircle2 size={18} />
          </span>

          <div>
            <span>Active categories</span>
            <strong>{stats.active}</strong>
            <small>Visible in the store</small>
          </div>
        </div>

        <div className="category-stat-card">
          <span className="category-stat-icon gold">
            <CircleOff size={18} />
          </span>

          <div>
            <span>Inactive categories</span>
            <strong>{stats.inactive}</strong>
            <small>Currently hidden</small>
          </div>
        </div>
      </div>

      <section className="category-table-card">
        <div className="category-toolbar">
          <div>
            <h2>All categories</h2>
            <p>Manage the categories available in your store.</p>
          </div>

          <span className="category-count">
            {filteredCategories.length}{" "}
            {filteredCategories.length === 1
              ? "category"
              : "categories"}
          </span>
        </div>

        <div className="category-filters">
          <div className="category-search">
            <Search size={16} />

            <input
              type="search"
              placeholder="Search categories..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter categories by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className="category-loading">
            <span className="loading-spinner" />
            <p>Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="category-empty">
            <span className="category-empty-icon">
              <FolderOpen size={25} />
            </span>

            <strong>
              {categories.length === 0
                ? "No categories yet"
                : "No matching categories"}
            </strong>

            <p>
              {categories.length === 0
                ? "Create your first category to organise your products."
                : "Try changing your search or status filter."}
            </p>

            {categories.length === 0 && (
              <button
                className="category-add-button"
                onClick={openCreateModal}
              >
                <Plus size={15} />
                Add your first category
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="category-table">
              <thead>
                <tr>
                  <th>CATEGORY</th>
                  <th>SLUG</th>
                  <th>DESCRIPTION</th>
                  <th>STATUS</th>
                  <th>CREATED</th>
                  <th className="category-actions-heading">
                    ACTIONS
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <div className="category-name-cell">
                        <div className="category-thumbnail">
                          {category.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={category.image_url}
                              alt={category.name}
                            />
                          ) : (
                            <Tags size={17} />
                          )}
                        </div>

                        <div>
                          <strong>{category.name}</strong>
                          <small>
                            Category #{category.id}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="category-slug">
                        /{category.slug}
                      </span>
                    </td>

                    <td>
                      <span className="category-description">
                        {category.description || "No description"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`category-status ${
                          category.is_active
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        <i />
                        {category.is_active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <span className="category-date">
                        {category.created_at
                          ? new Date(
                              category.created_at
                            ).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </span>
                    </td>

                    <td>
                      <div className="category-row-actions">
                        <button
                          type="button"
                          className="category-icon-button"
                          title="Edit category"
                          aria-label={`Edit ${category.name}`}
                          onClick={() =>
                            openEditModal(category)
                          }
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          type="button"
                          className={`category-icon-button ${
                            category.is_active
                              ? "deactivate"
                              : "activate"
                          }`}
                          title={
                            category.is_active
                              ? "Deactivate category"
                              : "Activate category"
                          }
                          aria-label={
                            category.is_active
                              ? `Deactivate ${category.name}`
                              : `Activate ${category.name}`
                          }
                          disabled={
                            changingStatus === category.id
                          }
                          onClick={() =>
                            toggleStatus(category)
                          }
                        >
                          {category.is_active ? (
                            <CircleOff size={15} />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                        </button>

                        <button
                          type="button"
                          className="category-icon-button delete"
                          title="Delete category"
                          aria-label={`Delete ${category.name}`}
                          disabled={deleting === category.id}
                          onClick={() =>
                            deleteCategory(category)
                          }
                        >
                          {deleting === category.id ? (
                            <RefreshCw
                              size={15}
                              className="spin"
                            />
                          ) : (
                            <Trash2 size={15} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="category-modal-backdrop"
          onMouseDown={closeModal}
        >
          <section
            className="category-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="category-modal-header">
              <div>
                <span className="eyebrow">
                  {editingCategory
                    ? "UPDATE CATEGORY"
                    : "NEW CATEGORY"}
                </span>

                <h2 id="category-modal-title">
                  {editingCategory
                    ? "Edit category"
                    : "Add category"}
                </h2>

                <p>
                  {editingCategory
                    ? "Update the details of this category."
                    : "Create a category for your dairy products."}
                </p>
              </div>

              <button
                type="button"
                className="category-modal-close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="category-form-body">
                <label className="category-field">
                  <span>
                    Category name <b>*</b>
                  </span>

                  <input
                    type="text"
                    placeholder="e.g. Fresh Milk"
                    value={form.name}
                    onChange={(event) =>
                      updateName(event.target.value)
                    }
                    maxLength={80}
                    required
                  />
                </label>

                <label className="category-field">
                  <span>
                    URL slug <b>*</b>
                  </span>

                  <input
                    type="text"
                    placeholder="fresh-milk"
                    value={form.slug}
                    onChange={(event) =>
                      updateField("slug", event.target.value)
                    }
                    required
                  />

                  <small>
                    Used in category URLs. Use lowercase letters and hyphens.
                  </small>
                </label>

                <label className="category-field">
                  <span>Description</span>

                  <textarea
                    placeholder="Write a short description for this category..."
                    value={form.description}
                    onChange={(event) =>
                      updateField(
                        "description",
                        event.target.value
                      )
                    }
                    rows={3}
                    maxLength={300}
                  />
                </label>

                {/* CATEGORY IMAGE UPLOAD */}

                <div className="category-field">
                  <span>Category image</span>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      flexWrap: "wrap",
                      marginTop: "8px",
                    }}
                  >
                    {(imagePreview || form.imageUrl) && (
                      <div
                        style={{
                          width: "104px",
                          height: "116px",
                          borderRadius: "12px",
                          overflow: "hidden",
                          background: "#f3f5ee",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "1px solid #e2e7dc",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            imagePreview || form.imageUrl
                          }
                          alt="Category preview"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                    )}

                    <div
                      style={{
                        flex: "1",
                        minWidth: "180px",
                      }}
                    >
                      <label
                        htmlFor="category-image-upload"
                        className="category-cancel-button"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          cursor: "pointer",
                        }}
                      >
                        <FolderOpen size={16} />
                        Choose image
                      </label>

                      <input
                        id="category-image-upload"
                        type="file"
                        accept="image/png,image/webp"
                        onChange={handleCategoryImageChange}
                        style={{ display: "none" }}
                      />

                      <small
                        style={{
                          display: "block",
                          marginTop: "9px",
                        }}
                      >
                        Transparent PNG or WebP only. Maximum size 5 MB.
                      </small>

                      {imageFile && (
                        <small
                          style={{
                            display: "block",
                            marginTop: "5px",
                            overflowWrap: "anywhere",
                          }}
                        >
                          Selected: {imageFile.name}
                        </small>
                      )}
                    </div>
                  </div>

                  <label
                    htmlFor="category-image-url"
                    style={{
                      display: "block",
                      marginTop: "16px",
                    }}
                  >
                    <span>Or use an existing image URL</span>
                  </label>

                  <input
                    id="category-image-url"
                    type="url"
                    placeholder="https://example.com/category-image.png"
                    value={form.imageUrl}
                    onChange={(event) => {
                      updateField(
                        "imageUrl",
                        event.target.value
                      );

                      setImageFile(null);
                    }}
                  />

                  <small>
                    An uploaded image takes priority over the URL.
                  </small>
                </div>

                {formError && (
                  <div className="category-form-error">
                    <AlertCircle size={15} />
                    {formError}
                  </div>
                )}
              </div>

              <div className="category-modal-footer">
                <button
                  type="button"
                  className="category-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="category-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw
                        size={15}
                        className="spin"
                      />
                      Uploading and saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={15} />
                      {editingCategory
                        ? "Save changes"
                        : "Create category"}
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
