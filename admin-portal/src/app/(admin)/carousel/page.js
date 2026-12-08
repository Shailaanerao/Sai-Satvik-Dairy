
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Images,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { adminFetch } from "@/lib/api";
import "./carousel.css";

const emptyForm = {
  badge: "",
  title: "",
  description: "",
  buttonText: "Explore Now",
  linkUrl: "/products",
  imageUrl: "",
  mobileImageUrl: "",
  sortOrder: 0,
  isActive: true,
  startsAt: "",
  endsAt: "",
};

export default function CarouselPage() {
  const [slides, setSlides] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [desktopFile, setDesktopFile] = useState(null);
  const [mobileFile, setMobileFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSlides = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await adminFetch("/carousels/admin");
      setSlides(result.slides || []);
    } catch (err) {
      setError(err.message || "Unable to load carousel slides.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSlides();
  }, [loadSlides]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setDesktopFile(null);
    setMobileFile(null);
    setError("");
  }

  function editSlide(slide) {
    setEditingId(slide.id);
    setForm({
      badge: slide.badge || "",
      title: slide.title || "",
      description: slide.description || "",
      buttonText: slide.button_text || "Explore Now",
      linkUrl: slide.link_url || "/products",
      imageUrl: slide.image_url || "",
      mobileImageUrl: slide.mobile_image_url || "",
      sortOrder: slide.sort_order ?? 0,
      isActive: slide.is_active ?? true,
      startsAt: slide.starts_at
        ? slide.starts_at.slice(0, 16)
        : "",
      endsAt: slide.ends_at
        ? slide.ends_at.slice(0, 16)
        : "",
    });

    setDesktopFile(null);
    setMobileFile(null);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadImage(file) {
    if (!file) return "";

    const data = new FormData();
    data.append("image", file);

    const result = await adminFetch("/carousels/upload-image", {
      method: "POST",
      body: data,
    });

    const url =
      result.imageUrl ||
      result.url ||
      result.data?.imageUrl ||
      result.data?.url;

    if (!url) {
      throw new Error("Image upload did not return an image URL.");
    }

    return url;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!form.title.trim()) {
        throw new Error("Please enter a slide title.");
      }

      let imageUrl = form.imageUrl;
      let mobileImageUrl = form.mobileImageUrl;

      if (desktopFile) {
        imageUrl = await uploadImage(desktopFile);
      }

      if (mobileFile) {
        mobileImageUrl = await uploadImage(mobileFile);
      }

      if (!imageUrl) {
        throw new Error("Please upload a desktop image.");
      }

      const payload = {
        ...form,
        title: form.title.trim(),
        imageUrl,
        mobileImageUrl: mobileImageUrl || null,
        sortOrder: Number(form.sortOrder) || 0,
        startsAt: form.startsAt
          ? new Date(form.startsAt).toISOString()
          : null,
        endsAt: form.endsAt
          ? new Date(form.endsAt).toISOString()
          : null,
      };

      if (editingId) {
        await adminFetch(`/carousels/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Carousel slide updated successfully.");
      } else {
        await adminFetch("/carousels", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Carousel slide created successfully.");
      }

      resetForm();
      await loadSlides();
    } catch (err) {
      setError(err.message || "Unable to save carousel slide.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(slide) {
    setError("");
    setSuccess("");

    try {
      await adminFetch(`/carousels/${slide.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: !slide.is_active,
        }),
      });

      setSuccess("Slide status updated.");
      await loadSlides();
    } catch (err) {
      setError(err.message || "Unable to update slide status.");
    }
  }

  async function deleteSlide(slide) {
    const confirmed = window.confirm(
      `Delete "${slide.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await adminFetch(`/carousels/${slide.id}`, {
        method: "DELETE",
      });

      setSuccess("Carousel slide deleted.");
      await loadSlides();
    } catch (err) {
      setError(err.message || "Unable to delete slide.");
    }
  }

  return (
    <div className="carousel-page">
      <div className="carousel-page-heading">
        <div>
          <span className="carousel-eyebrow">STORE CONTENT</span>
          <h1>Carousel Management</h1>
          <p>
            Manage the promotional banners displayed on your store homepage.
          </p>
        </div>

        <button
          type="button"
          className="carousel-refresh-button"
          onClick={loadSlides}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="carousel-alert error">{error}</div>}
      {success && <div className="carousel-alert success">{success}</div>}

      <section className="carousel-editor-card">
        <div className="carousel-section-heading">
          <div className="carousel-heading-icon">
            {editingId ? <Pencil size={19} /> : <Plus size={20} />}
          </div>

          <div>
            <h2>{editingId ? "Edit slide" : "Add new slide"}</h2>
            <p>
              {editingId
                ? "Update the selected homepage banner."
                : "Create a new promotional banner for your homepage."}
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              className="carousel-cancel-button"
              onClick={resetForm}
            >
              <X size={16} />
              Cancel edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="carousel-form-grid">
            <label className="carousel-field">
              <span>Badge / Label</span>
              <input
                name="badge"
                value={form.badge}
                onChange={updateField}
                placeholder="e.g. FARM FRESH"
              />
            </label>

            <label className="carousel-field">
              <span>Slide title *</span>
              <input
                name="title"
                value={form.title}
                onChange={updateField}
                placeholder="e.g. Pure Goodness, Every Day"
                required
              />
            </label>

            <label className="carousel-field full">
              <span>Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                placeholder="Write a short banner description..."
                rows={3}
              />
            </label>

            <label className="carousel-field">
              <span>Button text</span>
              <input
                name="buttonText"
                value={form.buttonText}
                onChange={updateField}
                placeholder="Explore Now"
              />
            </label>

            <label className="carousel-field">
              <span>Button link</span>
              <input
                name="linkUrl"
                value={form.linkUrl}
                onChange={updateField}
                placeholder="/products"
              />
            </label>

            <label className="carousel-field">
              <span>Display order</span>
              <input
                name="sortOrder"
                type="number"
                value={form.sortOrder}
                onChange={updateField}
                min="0"
              />
            </label>

            <div className="carousel-field carousel-toggle-field">
              <span>Slide visibility</span>
              <label className="carousel-switch">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={updateField}
                />
                <span className="carousel-switch-track" />
                <span>{form.isActive ? "Active" : "Inactive"}</span>
              </label>
            </div>

            <label className="carousel-field">
              <span>Start date (optional)</span>
              <input
                type="datetime-local"
                name="startsAt"
                value={form.startsAt}
                onChange={updateField}
              />
            </label>

            <label className="carousel-field">
              <span>End date (optional)</span>
              <input
                type="datetime-local"
                name="endsAt"
                value={form.endsAt}
                onChange={updateField}
              />
            </label>
          </div>

          <div className="carousel-upload-grid">
            <label className="carousel-upload-box">
              <Upload size={21} />
              <strong>Desktop banner image *</strong>
              <span>JPG, PNG, WEBP or AVIF · Max 5 MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(event) =>
                  setDesktopFile(event.target.files?.[0] || null)
                }
              />
              <small>
                {desktopFile?.name ||
                  (form.imageUrl ? "Existing image will be kept" : "Choose image")}
              </small>
              {form.imageUrl && !desktopFile && (
                <img src={form.imageUrl} alt="Current desktop banner" />
              )}
            </label>

            <label className="carousel-upload-box">
              <Upload size={21} />
              <strong>Mobile banner image</strong>
              <span>Optional · JPG, PNG, WEBP or AVIF · Max 5 MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(event) =>
                  setMobileFile(event.target.files?.[0] || null)
                }
              />
              <small>
                {mobileFile?.name ||
                  (form.mobileImageUrl
                    ? "Existing image will be kept"
                    : "Choose image")}
              </small>
              {form.mobileImageUrl && !mobileFile && (
                <img src={form.mobileImageUrl} alt="Current mobile banner" />
              )}
            </label>
          </div>

          <div className="carousel-form-actions">
            <button
              type="button"
              className="carousel-secondary-button"
              onClick={resetForm}
            >
              Clear
            </button>

            <button
              type="submit"
              className="carousel-primary-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Create slide"}
            </button>
          </div>
        </form>
      </section>

      <section className="carousel-list-section">
        <div className="carousel-list-heading">
          <div>
            <span className="carousel-eyebrow">HOMEPAGE BANNERS</span>
            <h2>All slides</h2>
          </div>
          <span className="carousel-count">{slides.length} slides</span>
        </div>

        {loading ? (
          <div className="carousel-empty-state">
            <RefreshCw className="carousel-spin" size={23} />
            <p>Loading carousel slides...</p>
          </div>
        ) : slides.length === 0 ? (
          <div className="carousel-empty-state">
            <Images size={34} />
            <h3>No carousel slides yet</h3>
            <p>Create your first banner using the form above.</p>
          </div>
        ) : (
          <div className="carousel-slide-list">
            {slides.map((slide) => (
              <article className="carousel-slide-card" key={slide.id}>
                <div className="carousel-slide-image">
                  <img src={slide.image_url} alt={slide.title} />
                  <span className="carousel-order">
                    #{slide.sort_order}
                  </span>
                </div>

                <div className="carousel-slide-details">
                  <div className="carousel-slide-title-row">
                    <h3>{slide.title}</h3>
                    <span
                      className={`carousel-status ${
                        slide.is_active ? "active" : "inactive"
                      }`}
                    >
                      {slide.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  {slide.badge && (
                    <span className="carousel-slide-badge">
                      {slide.badge}
                    </span>
                  )}

                  <p>{slide.description || "No description added."}</p>

                  <div className="carousel-slide-meta">
                    <span>
                      Button: {slide.button_text || "Explore Now"}
                    </span>
                    <span>
                      Link: {slide.link_url || "/products"}
                    </span>
                  </div>
                </div>

                <div className="carousel-slide-actions">
                  <button
                    type="button"
                    title="Edit slide"
                    onClick={() => editSlide(slide)}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    title={slide.is_active ? "Deactivate" : "Activate"}
                    onClick={() => toggleStatus(slide)}
                  >
                    {slide.is_active ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                  <button
                    type="button"
                    title="Delete slide"
                    className="delete"
                    onClick={() => deleteSlide(slide)}
                  >
                    <Trash2 size={17} />
                  </button>

                  {slide.link_url && (
                    <a
                      href={slide.link_url}
                      target="_blank"
                      rel="noreferrer"
                      title="Open destination"
                    >
                      <ExternalLink size={17} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
