
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Save,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  RefreshCw,
  X,
  PanelBottom,
} from "lucide-react";

import { adminFetch } from "@/lib/api";
import "./footer.css";

const defaultSettings = {
  brand_name: "SAI SATVIK",
  brand_subtitle: "DAIRY PRODUCTS",
  brand_description: "",
  logo_url: "/logo.jpeg",

  newsletter_enabled: true,
  newsletter_title: "Subscribe for Fresh Farm Updates",
  newsletter_description: "",

  locations_heading: "Our Locations",

  contact_phone: "",
  contact_whatsapp: "",
  contact_email: "",
  business_hours: "",

  quick_links: [],
  product_links: [],
  social_links: [],
  legal_links: [],
  bottom_meta: [],

  copyright_text: "All rights reserved.",
  is_active: true,
};

const emptyAddress = {
  label: "LOCATION",
  name: "",
  address_line: "",
  city: "",
  state: "",
  postal_code: "",
  phone: "",
  email: "",
  map_url: "",
  sort_order: 0,
  is_active: true,
};

const jsonFields = [
  ["quick_links", "Quick navigation links"],
  ["product_links", "Product links"],
  ["social_links", "Social media links"],
  ["legal_links", "Legal links"],
  ["bottom_meta", "Bottom footer labels"],
];

function formatJson(value) {
  return JSON.stringify(value || [], null, 2);
}

export default function FooterPage() {
  const [settings, setSettings] = useState(defaultSettings);
  const [jsonValues, setJsonValues] = useState({});
  const [addresses, setAddresses] = useState([]);

  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadFooter = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await adminFetch("/footer/admin");

      const loadedSettings = {
        ...defaultSettings,
        ...(result.settings || {}),
      };

      setSettings(loadedSettings);

      const formattedJson = {};

      jsonFields.forEach(([field]) => {
        formattedJson[field] = formatJson(loadedSettings[field]);
      });

      setJsonValues(formattedJson);
      setAddresses(result.addresses || []);
    } catch (err) {
      setError(err.message || "Unable to load footer settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFooter();
  }, [loadFooter]);

  function updateSetting(event) {
    const { name, value, type, checked } = event.target;

    setSettings((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function updateJsonField(field, value) {
    setJsonValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function saveSettings(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = { ...settings };

      for (const [field, label] of jsonFields) {
        try {
          const parsed = JSON.parse(jsonValues[field] || "[]");

          if (!Array.isArray(parsed)) {
            throw new Error("must be a JSON array");
          }

          payload[field] = parsed;
        } catch (err) {
          throw new Error(
            `${label}: ${err.message || "Invalid JSON"}`
          );
        }
      }

      await adminFetch("/footer/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      setSuccess("Footer settings saved successfully.");
      await loadFooter();
    } catch (err) {
      setError(err.message || "Unable to save footer settings.");
    } finally {
      setSaving(false);
    }
  }

  function updateAddressField(event) {
    const { name, value, type, checked } = event.target;

    setAddressForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetAddressForm() {
    setAddressForm(emptyAddress);
    setEditingAddressId(null);
  }

  function editAddress(address) {
    setEditingAddressId(address.id);

    setAddressForm({
      label: address.label || "LOCATION",
      name: address.name || "",
      address_line: address.address_line || "",
      city: address.city || "",
      state: address.state || "",
      postal_code: address.postal_code || "",
      phone: address.phone || "",
      email: address.email || "",
      map_url: address.map_url || "",
      sort_order: address.sort_order ?? 0,
      is_active: address.is_active ?? true,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveAddress(event) {
    event.preventDefault();

    setSavingAddress(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...addressForm,
        sort_order: Number(addressForm.sort_order) || 0,
      };

      if (editingAddressId) {
        await adminFetch(`/footer/addresses/${editingAddressId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setSuccess("Address updated successfully.");
      } else {
        await adminFetch("/footer/addresses", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess("Address added successfully.");
      }

      resetAddressForm();
      await loadFooter();
    } catch (err) {
      setError(err.message || "Unable to save address.");
    } finally {
      setSavingAddress(false);
    }
  }

  async function deleteAddress(address) {
    const confirmed = window.confirm(
      `Delete "${address.name}" from the footer?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await adminFetch(`/footer/addresses/${address.id}`, {
        method: "DELETE",
      });

      setSuccess("Address deleted successfully.");
      await loadFooter();
    } catch (err) {
      setError(err.message || "Unable to delete address.");
    }
  }

  if (loading) {
    return (
      <div className="footer-admin-loading">
        <RefreshCw size={20} className="footer-spin" />
        Loading footer settings...
      </div>
    );
  }

  return (
    <div className="footer-admin-page">
      <div className="footer-admin-heading">
        <div>
          <span className="footer-admin-eyebrow">STORE CONTENT</span>
          <h1>Footer Management</h1>
          <p>
            Manage your store branding, contact information, links and
            business locations.
          </p>
        </div>

        <button
          type="button"
          className="footer-admin-refresh"
          onClick={loadFooter}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="footer-admin-alert error">{error}</div>}
      {success && <div className="footer-admin-alert success">{success}</div>}

      {/* BRAND SETTINGS */}
      <form onSubmit={saveSettings}>
        <section className="footer-admin-card">
          <div className="footer-admin-card-heading">
            <div className="footer-admin-icon">
              <PanelBottom size={19} />
            </div>

            <div>
              <h2>Brand information</h2>
              <p>Keep the footer branding consistent with your navbar.</p>
            </div>
          </div>

          <div className="footer-admin-form-grid">
            <label className="footer-admin-field">
              <span>Brand name</span>
              <input
                name="brand_name"
                value={settings.brand_name}
                onChange={updateSetting}
                required
              />
            </label>

            <label className="footer-admin-field">
              <span>Brand subtitle</span>
              <input
                name="brand_subtitle"
                value={settings.brand_subtitle}
                onChange={updateSetting}
              />
            </label>

            <label className="footer-admin-field full">
              <span>Logo URL</span>
              <input
                name="logo_url"
                value={settings.logo_url}
                onChange={updateSetting}
                placeholder="/logo.jpeg"
              />
              <small>
                Keep /logo.jpeg to use the same logo as your navbar.
              </small>
            </label>

            <label className="footer-admin-field full">
              <span>Brand description</span>
              <textarea
                name="brand_description"
                value={settings.brand_description}
                onChange={updateSetting}
                rows={4}
                placeholder="Write your Sai Satvik Dairy brand description..."
              />
            </label>
          </div>
        </section>

        {/* CONTACT */}
        <section className="footer-admin-card">
          <div className="footer-admin-card-heading">
            <div className="footer-admin-icon">
              <MapPin size={19} />
            </div>

            <div>
              <h2>Contact information</h2>
              <p>Manage the main customer contact details.</p>
            </div>
          </div>

          <div className="footer-admin-form-grid">
            <label className="footer-admin-field">
              <span>Phone number</span>
              <input
                name="contact_phone"
                value={settings.contact_phone}
                onChange={updateSetting}
                placeholder="+91..."
              />
            </label>

            <label className="footer-admin-field">
              <span>WhatsApp number</span>
              <input
                name="contact_whatsapp"
                value={settings.contact_whatsapp}
                onChange={updateSetting}
                placeholder="+91..."
              />
            </label>

            <label className="footer-admin-field">
              <span>Contact email</span>
              <input
                type="email"
                name="contact_email"
                value={settings.contact_email}
                onChange={updateSetting}
                placeholder="hello@example.com"
              />
            </label>

            <label className="footer-admin-field">
              <span>Business hours</span>
              <input
                name="business_hours"
                value={settings.business_hours}
                onChange={updateSetting}
                placeholder="Mon–Sat, 9 AM–6 PM"
              />
            </label>
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="footer-admin-card">
          <div className="footer-admin-card-heading">
            <div>
              <h2>Newsletter section</h2>
              <p>Manage the newsletter banner shown above the footer.</p>
            </div>
          </div>

          <label className="footer-admin-switch">
            <input
              type="checkbox"
              name="newsletter_enabled"
              checked={settings.newsletter_enabled}
              onChange={updateSetting}
            />
            <span className="footer-admin-switch-track" />
            <span>
              {settings.newsletter_enabled ? "Newsletter enabled" : "Newsletter disabled"}
            </span>
          </label>

          <div className="footer-admin-form-grid">
            <label className="footer-admin-field">
              <span>Newsletter heading</span>
              <input
                name="newsletter_title"
                value={settings.newsletter_title}
                onChange={updateSetting}
              />
            </label>

            <label className="footer-admin-field">
              <span>Locations heading</span>
              <input
                name="locations_heading"
                value={settings.locations_heading}
                onChange={updateSetting}
              />
            </label>

            <label className="footer-admin-field full">
              <span>Newsletter description</span>
              <textarea
                name="newsletter_description"
                value={settings.newsletter_description}
                onChange={updateSetting}
                rows={3}
              />
            </label>
          </div>
        </section>

        {/* LINKS */}
        <section className="footer-admin-card">
          <div className="footer-admin-card-heading">
            <div>
              <h2>Footer links and labels</h2>
              <p>
                Enter each group as a JSON array. Each link should have a
                label and URL.
              </p>
            </div>
          </div>

          <div className="footer-admin-form-grid">
            {jsonFields.map(([field, label]) => (
              <label className="footer-admin-field full" key={field}>
                <span>{label}</span>
                <textarea
                  value={jsonValues[field] || "[]"}
                  onChange={(event) =>
                    updateJsonField(field, event.target.value)
                  }
                  rows={5}
                  spellCheck={false}
                />
              </label>
            ))}
          </div>

          <div className="footer-admin-json-help">
            Example link format:
            <pre>{`[
  { "label": "Home", "url": "/" },
  { "label": "Products", "url": "/products" }
]`}</pre>
          </div>
        </section>

        {/* COPYRIGHT AND VISIBILITY */}
        <section className="footer-admin-card">
          <div className="footer-admin-card-heading">
            <div>
              <h2>Copyright and visibility</h2>
              <p>Control the footer's publication status and legal text.</p>
            </div>
          </div>

          <label className="footer-admin-field">
            <span>Copyright text</span>
            <input
              name="copyright_text"
              value={settings.copyright_text}
              onChange={updateSetting}
            />
          </label>

          <label className="footer-admin-switch">
            <input
              type="checkbox"
              name="is_active"
              checked={settings.is_active}
              onChange={updateSetting}
            />
            <span className="footer-admin-switch-track" />
            <span>{settings.is_active ? "Footer published" : "Footer hidden"}</span>
          </label>
        </section>

        <div className="footer-admin-save-row">
          <button
            type="submit"
            className="footer-admin-save"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save footer settings"}
          </button>
        </div>
      </form>

      {/* ADDRESS MANAGEMENT */}
      <section className="footer-admin-card footer-address-editor">
        <div className="footer-admin-card-heading">
          <div className="footer-admin-icon">
            <MapPin size={19} />
          </div>

          <div>
            <h2>{editingAddressId ? "Edit address" : "Add a location"}</h2>
            <p>
              Add your farm, office, store or other business addresses.
            </p>
          </div>

          {editingAddressId && (
            <button
              type="button"
              className="footer-admin-cancel"
              onClick={resetAddressForm}
            >
              <X size={15} />
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={saveAddress}>
          <div className="footer-admin-form-grid">
            <label className="footer-admin-field">
              <span>Label</span>
              <input
                name="label"
                value={addressForm.label}
                onChange={updateAddressField}
                placeholder="FARM / OFFICE / STORE"
              />
            </label>

            <label className="footer-admin-field">
              <span>Location name *</span>
              <input
                name="name"
                value={addressForm.name}
                onChange={updateAddressField}
                placeholder="Sai Satvik Farm"
                required
              />
            </label>

            <label className="footer-admin-field full">
              <span>Address *</span>
              <textarea
                name="address_line"
                value={addressForm.address_line}
                onChange={updateAddressField}
                rows={3}
                required
              />
            </label>

            <label className="footer-admin-field">
              <span>City</span>
              <input
                name="city"
                value={addressForm.city}
                onChange={updateAddressField}
              />
            </label>

            <label className="footer-admin-field">
              <span>State</span>
              <input
                name="state"
                value={addressForm.state}
                onChange={updateAddressField}
              />
            </label>

            <label className="footer-admin-field">
              <span>PIN code</span>
              <input
                name="postal_code"
                value={addressForm.postal_code}
                onChange={updateAddressField}
              />
            </label>

            <label className="footer-admin-field">
              <span>Phone</span>
              <input
                name="phone"
                value={addressForm.phone}
                onChange={updateAddressField}
              />
            </label>

            <label className="footer-admin-field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                value={addressForm.email}
                onChange={updateAddressField}
              />
            </label>

            <label className="footer-admin-field">
              <span>Google Maps URL</span>
              <input
                name="map_url"
                value={addressForm.map_url}
                onChange={updateAddressField}
                placeholder="https://maps.google.com/..."
              />
            </label>

            <label className="footer-admin-field">
              <span>Display order</span>
              <input
                type="number"
                min="0"
                name="sort_order"
                value={addressForm.sort_order}
                onChange={updateAddressField}
              />
            </label>
          </div>

          <label className="footer-admin-switch">
            <input
              type="checkbox"
              name="is_active"
              checked={addressForm.is_active}
              onChange={updateAddressField}
            />
            <span className="footer-admin-switch-track" />
            <span>{addressForm.is_active ? "Visible in footer" : "Hidden from footer"}</span>
          </label>

          <button
            type="submit"
            className="footer-admin-save"
            disabled={savingAddress}
          >
            {editingAddressId ? <Pencil size={16} /> : <Plus size={17} />}
            {savingAddress
              ? "Saving..."
              : editingAddressId
                ? "Update address"
                : "Add address"}
          </button>
        </form>
      </section>

      {/* EXISTING ADDRESSES */}
      <section className="footer-admin-card">
        <div className="footer-admin-card-heading">
          <div>
            <h2>Saved locations ({addresses.length})</h2>
            <p>These locations can be displayed in your customer-facing footer.</p>
          </div>
        </div>

        {addresses.length === 0 ? (
          <div className="footer-admin-empty">
            <MapPin size={25} />
            <strong>No locations added yet</strong>
            <span>Add your first farm, office or store address above.</span>
          </div>
        ) : (
          <div className="footer-admin-address-list">
            {addresses.map((address) => (
              <article className="footer-admin-address" key={address.id}>
                <div className="footer-admin-address-info">
                  <span className="footer-admin-address-label">
                    {address.label || "LOCATION"}
                  </span>

                  <h3>{address.name}</h3>

                  <p>
                    {[
                      address.address_line,
                      address.city,
                      address.state,
                      address.postal_code,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>

                  {address.phone && <span>Phone: {address.phone}</span>}
                  {address.email && <span>Email: {address.email}</span>}
                </div>

                <div className="footer-admin-address-actions">
                  <span
                    className={`footer-admin-status ${
                      address.is_active ? "active" : "inactive"
                    }`}
                  >
                    {address.is_active ? "Visible" : "Hidden"}
                  </span>

                  <button
                    type="button"
                    onClick={() => editAddress(address)}
                    aria-label={`Edit ${address.name}`}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    className="delete"
                    onClick={() => deleteAddress(address)}
                    aria-label={`Delete ${address.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
