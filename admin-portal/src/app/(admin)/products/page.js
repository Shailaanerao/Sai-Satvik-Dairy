
// "use client";

// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import {
//     Activity,
//     AlertTriangle,
//     ArrowDown,
//     ArrowUp,
//     Box,
//     Check,
//     CheckCircle2,
//     ChevronDown,
//     CirclePlus,
//     Eye,
//     ImagePlus,
//     LoaderCircle,
//     Package,
//     Pencil,
//     Plus,
//     RefreshCw,
//     Search,
//     SlidersHorizontal,
//     Sparkles,
//     Tag,
//     Trash2,
//     X,
// } from "lucide-react";

// import { adminFetch } from "@/lib/api";

// /* =========================================================
//    HELPERS
// ========================================================= */

// const money = (value) =>
//     new Intl.NumberFormat("en-IN", {
//         style: "currency",
//         currency: "INR",
//         minimumFractionDigits: 2,
//         maximumFractionDigits: 2,
//     }).format(Number(value || 0));

// const slugify = (value) =>
//     String(value || "")
//         .toLowerCase()
//         .trim()
//         .replace(/[^a-z0-9]+/g, "-")
//         .replace(/^-|-$/g, "");

// const getCategoryName = (product) =>
//     product.categories?.name ||
//     product.category?.name ||
//     "Uncategorized";

// const getProductImage = (product) =>
//     product.image_url ||
//     product.images?.[0] ||
//     "";

// const emptyForm = {
//     name: "",
//     slug: "",
//     categoryId: "",
//     description: "",
//     longDescription: "",
//     price: "",
//     oldPrice: "",
//     unit: "",
//     stockQuantity: "0",
//     imageUrl: "",
//     isActive: true,
//     featured: false,
// };

// const emptyVariant = {
//     id: null,
//     label: "",
//     sku: "",
//     price: "",
//     oldPrice: "",
//     stockQuantity: "0",
//     isActive: true,
//     sortOrder: 0,
// };

// function toVariantForm(variant, index) {
//     return {
//         id: variant.id ?? null,
//         label: variant.label || "",
//         sku: variant.sku || "",
//         price: String(variant.price ?? ""),
//         oldPrice: variant.old_price ?? variant.oldPrice ?? "",
//         stockQuantity: String(variant.stock_quantity ?? variant.stockQuantity ?? 0),
//         isActive: Boolean(variant.is_active ?? variant.isActive ?? true),
//         sortOrder: Number(variant.sort_order ?? variant.sortOrder ?? index),
//     };
// }

// /* =========================================================
//    MAIN PAGE
// ========================================================= */

// export default function ProductsPage() {
//     const [products, setProducts] = useState([]);
//     const [categories, setCategories] = useState([]);

//     const [loading, setLoading] = useState(true);
//     const [refreshing, setRefreshing] = useState(false);
//     const [saving, setSaving] = useState(false);

//     const [error, setError] = useState("");
//     const [success, setSuccess] = useState("");

//     const [search, setSearch] = useState("");
//     const [categoryFilter, setCategoryFilter] = useState("all");
//     const [statusFilter, setStatusFilter] = useState("all");
//     const [sortBy, setSortBy] = useState("newest");

//     const [modalOpen, setModalOpen] = useState(false);
//     const [viewProduct, setViewProduct] = useState(null);
//     const [editingProduct, setEditingProduct] = useState(null);

//     const [form, setForm] = useState(emptyForm);
//     const [variants, setVariants] = useState([]);

//     const [galleryItems, setGalleryItems] = useState([]);

//     const fileInputRef = useRef(null);

//     /* =====================================================
//        LOAD PRODUCTS AND CATEGORIES
//     ===================================================== */

//     const loadData = useCallback(async (refresh = false) => {
//         if (refresh) {
//             setRefreshing(true);
//         } else {
//             setLoading(true);
//         }

//         setError("");

//         try {
//             const [productsResult, categoriesResult] =
//                 await Promise.all([
//                     adminFetch("/admin/products"),
//                     adminFetch("/admin/categories"),
//                 ]);

//             setProducts(productsResult.products || []);
//             setCategories(categoriesResult.categories || []);
//         } catch (loadError) {
//             setError(
//                 loadError.message ||
//                 "Unable to load products. Please try again."
//             );
//         } finally {
//             setLoading(false);
//             setRefreshing(false);
//         }
//     }, []);

//     useEffect(() => {
//         loadData();
//     }, [loadData]);

//     /* =====================================================
//        STATISTICS
//     ===================================================== */

//     const activeProducts = products.filter(
//         (product) => product.is_active
//     ).length;

//     const inactiveProducts =
//         products.length - activeProducts;

//     const lowStockProducts = products.filter(
//         (product) =>
//             Number(product.stock_quantity ?? 0) <= 5
//     ).length;

//     const stats = [
//         {
//             label: "Total products",
//             value: products.length,
//             icon: Package,
//             tone: "green",
//             note: "Products in your catalogue",
//         },
//         {
//             label: "Active products",
//             value: activeProducts,
//             icon: CheckCircle2,
//             tone: "blue",
//             note: "Visible in your store",
//         },
//         {
//             label: "Low stock",
//             value: lowStockProducts,
//             icon: Activity,
//             tone: "gold",
//             note: "5 units or less",
//         },
//         {
//             label: "Inactive products",
//             value: inactiveProducts,
//             icon: SlidersHorizontal,
//             tone: "grey",
//             note: "Currently unavailable",
//         },
//     ];

//     /* =====================================================
//        SEARCH, FILTER AND SORT
//     ===================================================== */

//     const filteredProducts = useMemo(() => {
//         let result = [...products];

//         const term = search.trim().toLowerCase();

//         if (term) {
//             result = result.filter((product) => {
//                 const name = String(product.name || "").toLowerCase();
//                 const slug = String(product.slug || "").toLowerCase();
//                 const category = getCategoryName(product).toLowerCase();

//                 return (
//                     name.includes(term) ||
//                     slug.includes(term) ||
//                     category.includes(term)
//                 );
//             });
//         }

//         if (categoryFilter !== "all") {
//             result = result.filter(
//                 (product) =>
//                     String(product.category_id) ===
//                     String(categoryFilter)
//             );
//         }

//         if (statusFilter === "active") {
//             result = result.filter(
//                 (product) => product.is_active
//             );
//         }

//         if (statusFilter === "inactive") {
//             result = result.filter(
//                 (product) => !product.is_active
//             );
//         }

//         if (statusFilter === "low-stock") {
//             result = result.filter(
//                 (product) =>
//                     Number(product.stock_quantity ?? 0) <= 5
//             );
//         }

//         result.sort((a, b) => {
//             if (sortBy === "newest") {
//                 return (
//                     new Date(b.created_at || 0) -
//                     new Date(a.created_at || 0)
//                 );
//             }

//             if (sortBy === "oldest") {
//                 return (
//                     new Date(a.created_at || 0) -
//                     new Date(b.created_at || 0)
//                 );
//             }

//             if (sortBy === "name-asc") {
//                 return String(a.name || "").localeCompare(
//                     String(b.name || "")
//                 );
//             }

//             if (sortBy === "price-low") {
//                 return Number(a.price || 0) - Number(b.price || 0);
//             }

//             if (sortBy === "price-high") {
//                 return Number(b.price || 0) - Number(a.price || 0);
//             }

//             return 0;
//         });

//         return result;
//     }, [
//         products,
//         search,
//         categoryFilter,
//         statusFilter,
//         sortBy,
//     ]);

//     function openAddModal() {
//         setEditingProduct(null);
//         setForm(emptyForm);
//         setVariants([]);
//         setGalleryItems([]);
//         setError("");
//         setSuccess("");
//         setModalOpen(true);
//     }

//     function openEditModal(product) {
//         setEditingProduct(product);

//         setVariants(
//             (product.product_variants || []).map((variant, index) =>
//                 toVariantForm(variant, index)
//             )
//         );

//         const existingImages = Array.isArray(product.images)
//             ? product.images
//                 .map((image) => {
//                     if (typeof image === "string") return image;

//                     return (
//                         image?.url ||
//                         image?.image_url ||
//                         image?.src ||
//                         image?.path ||
//                         ""
//                     );
//                 })
//                 .filter(Boolean)
//             : [];

//         const primaryImage = getProductImage(product);

//         const uniqueImages = [
//             ...new Set(
//                 [primaryImage, ...existingImages].filter(Boolean)
//             ),
//         ];

//         setGalleryItems(
//             uniqueImages.map((url, index) => ({
//                 id: `existing-${product.id}-${index}`,
//                 file: null,
//                 preview: url,
//                 url,
//             }))
//         );

//         setForm({
//             name: product.name || "",
//             slug: product.slug || "",
//             categoryId: product.category_id
//                 ? String(product.category_id)
//                 : "",
//             description: product.description || "",
//             longDescription: product.long_description || "",
//             price: String(product.price ?? ""),
//             oldPrice: product.old_price ?? "",
//             unit: product.unit || "",
//             stockQuantity: String(product.stock_quantity ?? 0),
//             imageUrl: primaryImage,
//             isActive: Boolean(product.is_active),
//             featured: Boolean(product.featured),
//         });

//         setError("");
//         setSuccess("");
//         setModalOpen(true);
//     }
//     /* =====================================================
//        FORM HANDLERS
//     ===================================================== */

//     function updateField(name, value) {
//         setForm((previous) => ({
//             ...previous,
//             [name]: value,
//         }));
//     }

//     function addVariant() {
//         setVariants((previous) => [
//             ...previous,
//             { ...emptyVariant, sortOrder: previous.length },
//         ]);
//     }

//     function updateVariantField(index, name, value) {
//         setVariants((previous) =>
//             previous.map((variant, variantIndex) =>
//                 variantIndex === index
//                     ? { ...variant, [name]: value }
//                     : variant
//             )
//         );
//     }

//     function removeVariant(index) {
//         setVariants((previous) =>
//             previous
//                 .map((variant, variantIndex) =>
//                     variantIndex === index && variant.id
//                         ? { ...variant, isActive: false }
//                         : variant
//                 )
//                 .filter((variant, variantIndex) =>
//                     variantIndex !== index || Boolean(variant.id)
//                 )
//         );
//     }

//     async function saveProductVariants(productId) {
//         for (const variant of variants) {
//             const label = variant.label.trim();
//             const sku = variant.sku.trim();
//             const price = Number(variant.price);
//             const oldPrice =
//                 variant.oldPrice === "" ? null : Number(variant.oldPrice);
//             const stockQuantity = Number(variant.stockQuantity);
//             const sortOrder = Number(variant.sortOrder);

//             if (!label) {
//                 throw new Error("Every variant must have a size or label.");
//             }

//             if (!Number.isFinite(price) || price < 0) {
//                 throw new Error(`Enter a valid price for variant ${label}.`);
//             }

//             if (
//                 oldPrice !== null &&
//                 (!Number.isFinite(oldPrice) || oldPrice < 0)
//             ) {
//                 throw new Error(`Enter a valid old price for variant ${label}.`);
//             }

//             if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
//                 throw new Error(`Stock for variant ${label} must be a whole number of 0 or more.`);
//             }

//             if (!Number.isInteger(sortOrder) || sortOrder < 0) {
//                 throw new Error(`Sort order for variant ${label} must be 0 or more.`);
//             }

//             const payload = {
//                 label,
//                 sku: sku || null,
//                 price,
//                 oldPrice,
//                 stockQuantity,
//                 sortOrder,
//                 isActive: Boolean(variant.isActive),
//             };

//             if (variant.id) {
//                 const variantDetails = { ...payload };
//                 delete variantDetails.isActive;

//                 await adminFetch(
//                     `/admin/products/${productId}/variants/${variant.id}`,
//                     {
//                         method: "PUT",
//                         body: JSON.stringify(variantDetails),
//                     }
//                 );

//                 await adminFetch(
//                     `/admin/products/${productId}/variants/${variant.id}/status`,
//                     {
//                         method: "PATCH",
//                         body: JSON.stringify({ isActive: Boolean(variant.isActive) }),
//                     }
//                 );
//             } else {
//                 await adminFetch(`/admin/products/${productId}/variants`, {
//                     method: "POST",
//                     body: JSON.stringify(payload),
//                 });
//             }
//         }
//     }

//     function handleNameChange(value) {
//         setForm((previous) => ({
//             ...previous,
//             name: value,
//             slug: previous.slugEdited
//                 ? previous.slug
//                 : slugify(value),
//         }));
//     }

//     function handleSlugChange(value) {
//         setForm((previous) => ({
//             ...previous,
//             slug: slugify(value),
//             slugEdited: true,
//         }));
//     }

//     function handleImageChange(event) {
//         const files = Array.from(event.target.files || []);

//         if (!files.length) return;

//         const allowedTypes = [
//             "image/jpeg",
//             "image/png",
//             "image/webp",
//             "image/avif",
//         ];

//         const remainingSlots = 8 - galleryItems.length;

//         if (remainingSlots <= 0) {
//             setError("You can add a maximum of 8 product images.");
//             event.target.value = "";
//             return;
//         }

//         const validFiles = [];

//         for (const file of files) {
//             if (!allowedTypes.includes(file.type)) {
//                 setError(
//                     `${file.name}: Only JPG, PNG, WebP and AVIF images are allowed.`
//                 );
//                 continue;
//             }

//             if (file.size > 5 * 1024 * 1024) {
//                 setError(`${file.name}: Image size must be less than 5 MB.`);
//                 continue;
//             }

//             validFiles.push(file);
//         }

//         const filesToAdd = validFiles.slice(0, remainingSlots);

//         if (validFiles.length > remainingSlots) {
//             setError("Only 8 images are allowed. Extra images were skipped.");
//         } else if (filesToAdd.length > 0) {
//             setError("");
//         }

//         const newItems = filesToAdd.map((file) => ({
//             id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
//             file,
//             preview: URL.createObjectURL(file),
//             url: null,
//         }));

//         setGalleryItems((previous) => [...previous, ...newItems]);

//         event.target.value = "";
//     }

//     function removeGalleryImage(imageId) {
//         setGalleryItems((previous) => {
//             const imageToRemove = previous.find(
//                 (item) => item.id === imageId
//             );

//             if (imageToRemove?.file && imageToRemove.preview) {
//                 URL.revokeObjectURL(imageToRemove.preview);
//             }

//             return previous.filter((item) => item.id !== imageId);
//         });
//     }

//     function setMainGalleryImage(imageId) {
//         setGalleryItems((previous) => {
//             const selected = previous.find(
//                 (item) => item.id === imageId
//             );

//             if (!selected) return previous;

//             return [
//                 selected,
//                 ...previous.filter((item) => item.id !== imageId),
//             ];
//         });
//     }

//     /* Upload all new images and preserve existing image URLs. */
//     async function uploadGalleryImages() {
//         const uploadedImages = [];

//         for (const item of galleryItems) {
//             if (item.url) {
//                 uploadedImages.push(item.url);
//                 continue;
//             }

//             if (!item.file) continue;

//             const imageFormData = new FormData();
//             imageFormData.append("image", item.file);

//             const result = await adminFetch(
//                 "/admin/products/upload-image",
//                 {
//                     method: "POST",
//                     body: imageFormData,
//                 }
//             );

//             if (!result.imageUrl) {
//                 throw new Error(
//                     `Image upload failed for ${item.file.name}.`
//                 );
//             }

//             uploadedImages.push(result.imageUrl);
//         }

//         return uploadedImages;
//     }

//     /* =====================================================
//        SAVE PRODUCT
//     ===================================================== */

//     async function handleSubmit(event) {
//         event.preventDefault();

//         setError("");
//         setSuccess("");

//         // All product pricing is managed through size variants.
//         // The first active variant supplies the base product fields required
//         // by the existing products API for backward compatibility.
//         const activeVariants = variants.filter(
//             (variant) => variant.isActive
//         );
//         const primaryVariant = activeVariants[0] || null;

//         if (!form.name.trim() || !form.slug.trim()) {
//             setError("Please fill in product name and slug.");
//             return;
//         }

//         if (!primaryVariant) {
//             setError("Please add at least one active product size with its price and stock.");
//             return;
//         }

//         const priceValue = primaryVariant.price;
//         const oldPriceValue = primaryVariant.oldPrice;
//         const unitValue = primaryVariant.label;
//         const stockValue = primaryVariant.stockQuantity;

//         if (priceValue === "" || !String(unitValue || "").trim()) {
//             setError("Please enter a size and selling price for the first active variant.");
//             return;
//         }

//         const price = Number(priceValue);
//         const oldPrice =
//             oldPriceValue === "" || oldPriceValue == null
//                 ? null
//                 : Number(oldPriceValue);

//         const stockQuantity = Number(stockValue);

//         if (!Number.isFinite(price) || price < 0) {
//             setError("Please enter a valid product price.");
//             return;
//         }

//         if (
//             oldPrice !== null &&
//             (!Number.isFinite(oldPrice) || oldPrice < 0)
//         ) {
//             setError("Please enter a valid old price.");
//             return;
//         }

//         if (
//             !Number.isInteger(stockQuantity) ||
//             stockQuantity < 0
//         ) {
//             setError(
//                 "Stock quantity must be a whole number of 0 or more."
//             );
//             return;
//         }

//         setSaving(true);

//         try {
//             const uploadedImages = await uploadGalleryImages();
//             const imageUrl = uploadedImages[0] || null;
//             const payload = {
//                 categoryId: form.categoryId || null,
//                 name: form.name.trim(),
//                 slug: form.slug.trim(),
//                 description: form.description.trim(),
//                 longDescription: form.longDescription.trim(),
//                 price,
//                 oldPrice,
//                 unit: String(unitValue).trim(),
//                 imageUrl,
//                 images: uploadedImages,
//                 stockQuantity,
//                 isActive: Boolean(form.isActive),
//                 featured: Boolean(form.featured),
//             };

//             let savedProductId = editingProduct?.id ?? null;

//             if (editingProduct) {
//                 await adminFetch(
//                     `/admin/products/${editingProduct.id}`,
//                     {
//                         method: "PUT",
//                         body: JSON.stringify(payload),
//                     }
//                 );
//             } else {
//                 const createResult = await adminFetch("/admin/products", {
//                     method: "POST",
//                     body: JSON.stringify(payload),
//                 });

//                 savedProductId =
//                     createResult.product?.id ??
//                     createResult.id ??
//                     null;
//             }

//             if (variants.length > 0) {
//                 if (!savedProductId) {
//                     throw new Error(
//                         "The product was saved, but its ID was not returned. Please refresh and add the variants by editing the product."
//                     );
//                 }

//                 await saveProductVariants(savedProductId);
//             }

//             setSuccess(
//                 editingProduct
//                     ? "Product and variants updated successfully."
//                     : "Product and variants created successfully."
//             );

//             galleryItems.forEach((item) => {
//   if (item.file && item.preview) {
//     URL.revokeObjectURL(item.preview);
//   }
// });

// setModalOpen(false);
// setForm(emptyForm);
// setVariants([]);
// setGalleryItems([]);

//             await loadData(true);
//         } catch (saveError) {
//             setError(
//                 saveError.message ||
//                 "Unable to save product. Please try again."
//             );
//         } finally {
//             setSaving(false);
//         }
//     }

//     /* =====================================================
//        ACTIVATE / DEACTIVATE
//     ===================================================== */

//     async function toggleProductStatus(product) {
//         const nextStatus = !product.is_active;

//         const confirmed = window.confirm(
//             nextStatus
//                 ? `Activate "${product.name}"?`
//                 : `Deactivate "${product.name}"?`
//         );

//         if (!confirmed) return;

//         setError("");
//         setSuccess("");

//         try {
//             await adminFetch(
//                 `/admin/products/${product.id}/status`,
//                 {
//                     method: "PATCH",
//                     body: JSON.stringify({
//                         isActive: nextStatus,
//                     }),
//                 }
//             );

//             setSuccess(
//                 nextStatus
//                     ? "Product activated successfully."
//                     : "Product deactivated successfully."
//             );

//             await loadData(true);
//         } catch (statusError) {
//             setError(
//                 statusError.message ||
//                 "Unable to update product status."
//             );
//         }
//     }

//     /* =====================================================
//        DELETE / SOFT DELETE
//     ===================================================== */

//     async function handleDelete(product) {
//         const confirmed = window.confirm(
//             `Deactivate "${product.name}"? This product will no longer be active in your store.`
//         );

//         if (!confirmed) return;

//         setError("");
//         setSuccess("");

//         try {
//             await adminFetch(
//                 `/admin/products/${product.id}`,
//                 {
//                     method: "DELETE",
//                 }
//             );

//             setSuccess(
//                 "Product deactivated successfully."
//             );

//             await loadData(true);
//         } catch (deleteError) {
//             setError(
//                 deleteError.message ||
//                 "Unable to deactivate product."
//             );
//         }
//     }

//     /* =====================================================
//        RENDER
//     ===================================================== */

//     return (
//         <div className="products-page">

//             {/* PAGE HEADER */}

//             <div className="products-heading">
//                 <div>
//                     <span className="eyebrow">
//                         CATALOGUE MANAGEMENT
//                     </span>

//                     <h1>Products</h1>

//                     <p>
//                         Manage your dairy products, pricing and inventory.
//                     </p>
//                 </div>

//                 <div className="products-heading-actions">
//                     <button
//                         className="products-refresh-button"
//                         onClick={() => loadData(true)}
//                         disabled={loading || refreshing}
//                         type="button"
//                     >
//                         <RefreshCw
//                             size={16}
//                             className={refreshing ? "spin" : ""}
//                         />
//                         <span>
//                             {refreshing ? "Refreshing..." : "Refresh"}
//                         </span>
//                     </button>

//                     <button
//                         className="products-add-button"
//                         onClick={openAddModal}
//                         type="button"
//                     >
//                         <Plus size={17} />
//                         Add product
//                     </button>
//                 </div>
//             </div>

//             {/* ALERTS */}

//             {error && !modalOpen && (
//                 <div className="products-alert error">
//                     <AlertTriangle size={17} />
//                     <span>{error}</span>
//                     <button
//                         onClick={() => setError("")}
//                         type="button"
//                         aria-label="Close error"
//                     >
//                         <X size={16} />
//                     </button>
//                 </div>
//             )}

//             {success && (
//                 <div className="products-alert success">
//                     <CheckCircle2 size={17} />
//                     <span>{success}</span>
//                     <button
//                         onClick={() => setSuccess("")}
//                         type="button"
//                         aria-label="Close success"
//                     >
//                         <X size={16} />
//                     </button>
//                 </div>
//             )}

//             {/* STATISTICS */}

//             <div className="products-stats-grid">
//                 {stats.map((stat) => {
//                     const Icon = stat.icon;

//                     return (
//                         <article
//                             className="products-stat-card"
//                             key={stat.label}
//                         >
//                             <div className={`products-stat-icon ${stat.tone}`}>
//                                 <Icon size={20} />
//                             </div>

//                             <div className="products-stat-content">
//                                 <span>{stat.label}</span>

//                                 <strong>
//                                     {loading ? "â€”" : stat.value}
//                                 </strong>

//                                 <small>{stat.note}</small>
//                             </div>
//                         </article>
//                     );
//                 })}
//             </div>

//             {/* PRODUCT INVENTORY */}

//             <section className="products-inventory-card">

//                 <div className="products-inventory-header">
//                     <div>
//                         <span className="eyebrow">
//                             YOUR INVENTORY
//                         </span>

//                         <h2>All products</h2>
//                     </div>

//                     <span className="products-count">
//                         {filteredProducts.length} of {products.length}
//                     </span>
//                 </div>

//                 {/* FILTERS */}

//                 <div className="products-filters">

//                     <div className="products-search">
//                         <Search size={17} />

//                         <input
//                             type="search"
//                             placeholder="Search products..."
//                             value={search}
//                             onChange={(event) =>
//                                 setSearch(event.target.value)
//                             }
//                         />

//                         {search && (
//                             <button
//                                 type="button"
//                                 onClick={() => setSearch("")}
//                                 aria-label="Clear search"
//                             >
//                                 <X size={15} />
//                             </button>
//                         )}
//                     </div>

//                     <div className="products-select-wrap">
//                         <Tag size={15} />

//                         <select
//                             value={categoryFilter}
//                             onChange={(event) =>
//                                 setCategoryFilter(event.target.value)
//                             }
//                             aria-label="Filter by category"
//                         >
//                             <option value="all">All categories</option>

//                             {categories.map((category) => (
//                                 <option
//                                     key={category.id}
//                                     value={String(category.id)}
//                                 >
//                                     {category.name}
//                                 </option>
//                             ))}
//                         </select>

//                         <ChevronDown size={14} />
//                     </div>

//                     <div className="products-select-wrap">
//                         <SlidersHorizontal size={15} />

//                         <select
//                             value={statusFilter}
//                             onChange={(event) =>
//                                 setStatusFilter(event.target.value)
//                             }
//                             aria-label="Filter by status"
//                         >
//                             <option value="all">All status</option>
//                             <option value="active">Active</option>
//                             <option value="inactive">Inactive</option>
//                             <option value="low-stock">Low stock</option>
//                         </select>

//                         <ChevronDown size={14} />
//                     </div>

//                     <div className="products-select-wrap">
//                         <select
//                             value={sortBy}
//                             onChange={(event) =>
//                                 setSortBy(event.target.value)
//                             }
//                             aria-label="Sort products"
//                         >
//                             <option value="newest">Newest first</option>
//                             <option value="oldest">Oldest first</option>
//                             <option value="name-asc">Name Aâ€“Z</option>
//                             <option value="price-low">Price: Low to high</option>
//                             <option value="price-high">Price: High to low</option>
//                         </select>

//                         <ChevronDown size={14} />
//                     </div>

//                 </div>

//                 {/* TABLE */}

//                 <div className="products-table-wrap">

//                     <table className="products-table">

//                         <thead>
//                             <tr>
//                                 <th>PRODUCT</th>
//                                 <th>CATEGORY</th>
//                                 <th>PRICE</th>
//                                 <th>INVENTORY</th>
//                                 <th>STATUS</th>
//                                 <th>ACTIONS</th>
//                             </tr>
//                         </thead>

//                         <tbody>

//                             {loading ? (
//                                 <tr>
//                                     <td colSpan={6}>
//                                         <div className="products-loading">
//                                             <LoaderCircle className="spin" size={24} />
//                                             <span>Loading your products...</span>
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ) : filteredProducts.length === 0 ? (
//                                 <tr>
//                                     <td colSpan={6}>
//                                         <div className="products-empty">
//                                             <div className="products-empty-icon">
//                                                 <Package size={27} />
//                                             </div>

//                                             <strong>No products found</strong>

//                                             <span>
//                                                 Try changing your filters or add a new product.
//                                             </span>

//                                             {products.length === 0 && (
//                                                 <button
//                                                     type="button"
//                                                     onClick={openAddModal}
//                                                 >
//                                                     <Plus size={15} />
//                                                     Add your first product
//                                                 </button>
//                                             )}
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ) : (
//                                 filteredProducts.map((product) => {
//                                     const image = getProductImage(product);
//                                     const lowStock =
//                                         Number(product.stock_quantity ?? 0) <= 5;

//                                     return (
//                                         <tr key={product.id}>

//                                             {/* PRODUCT */}

//                                             <td>
//                                                 <div className="products-product-cell">

//                                                     <div className="products-product-image">
//                                                         {image ? (
//                                                             <img
//                                                                 src={image}
//                                                                 alt={product.name}
//                                                             />
//                                                         ) : (
//                                                             <Package size={24} />
//                                                         )}
//                                                     </div>

//                                                     <div className="products-product-info">
//                                                         <strong>{product.name}</strong>
//                                                         <span>{product.unit || "â€”"}</span>

//                                                         {product.featured && (
//                                                             <small className="products-featured-label">
//                                                                 <Sparkles size={11} />
//                                                                 Featured
//                                                             </small>
//                                                         )}
//                                                     </div>

//                                                 </div>
//                                             </td>

//                                             {/* CATEGORY */}

//                                             <td>
//                                                 <span className="products-category-pill">
//                                                     {getCategoryName(product)}
//                                                 </span>
//                                             </td>

//                                             {/* PRICE */}

//                                             <td>
//                                                 <div className="products-price-cell">
//                                                     <strong>{money(product.price)}</strong>

//                                                     {product.old_price !== null &&
//                                                         product.old_price !== undefined &&
//                                                         Number(product.old_price) >
//                                                         Number(product.price) && (
//                                                             <del>
//                                                                 {money(product.old_price)}
//                                                             </del>
//                                                         )}
//                                                 </div>
//                                             </td>

//                                             {/* STOCK */}

//                                             <td>
//                                                 <div
//                                                     className={`products-stock ${lowStock ? "low" : ""
//                                                         }`}
//                                                 >
//                                                     {lowStock && (
//                                                         <AlertTriangle size={13} />
//                                                     )}

//                                                     <span>
//                                                         {Number(product.stock_quantity ?? 0)} units
//                                                     </span>
//                                                 </div>
//                                             </td>

//                                             {/* STATUS */}

//                                             <td>
//                                                 <button
//                                                     type="button"
//                                                     className={`products-status ${product.is_active
//                                                         ? "active"
//                                                         : "inactive"
//                                                         }`}
//                                                     onClick={() =>
//                                                         toggleProductStatus(product)
//                                                     }
//                                                     title="Click to change product status"
//                                                 >
//                                                     <i />
//                                                     {product.is_active
//                                                         ? "Active"
//                                                         : "Inactive"}
//                                                 </button>
//                                             </td>

//                                             {/* ACTIONS */}

//                                             <td>
//                                                 <div className="products-row-actions">

//                                                     <button
//                                                         type="button"
//                                                         title="Edit product"
//                                                         onClick={() =>
//                                                             openEditModal(product)
//                                                         }
//                                                     >
//                                                         <Pencil size={15} />
//                                                     </button>

//                                                     <button
//                                                         type="button"
//                                                         title="View product"
//                                                         onClick={() =>
//                                                             setViewProduct(product)
//                                                         }
//                                                     >
//                                                         <Eye size={16} />
//                                                     </button>

//                                                     <button
//                                                         type="button"
//                                                         className="delete"
//                                                         title="Deactivate product"
//                                                         onClick={() =>
//                                                             handleDelete(product)
//                                                         }
//                                                     >
//                                                         <Trash2 size={15} />
//                                                     </button>

//                                                 </div>
//                                             </td>

//                                         </tr>
//                                     );
//                                 })
//                             )}

//                         </tbody>
//                     </table>

//                 </div>

//                 <div className="products-table-footer">
//                     <span>
//                         Showing {filteredProducts.length} of {products.length} products
//                     </span>

//                     <button
//                         type="button"
//                         onClick={() => loadData(true)}
//                         disabled={refreshing}
//                     >
//                         <RefreshCw
//                             size={13}
//                             className={refreshing ? "spin" : ""}
//                         />
//                         Update inventory
//                     </button>
//                 </div>

//             </section>

//             {/* =================================================
//           ADD / EDIT PRODUCT MODAL
//       ================================================= */}

//             {modalOpen && (
//                 <div
//                     className="products-modal-backdrop"
//                     onMouseDown={(event) => {
//                         if (event.target === event.currentTarget && !saving) {
//                             setModalOpen(false);
//                         }
//                     }}
//                 >

//                     <section className="products-modal">

//                         <div className="products-modal-header">
//                             <div>
//                                 <span className="eyebrow">
//                                     CATALOGUE MANAGEMENT
//                                 </span>

//                                 <h2>
//                                     {editingProduct
//                                         ? "Edit product"
//                                         : "Add new product"}
//                                 </h2>

//                                 <p>
//                                     Enter the product details for your Sai Satvik store.
//                                 </p>
//                             </div>

//                             <button
//                                 type="button"
//                                 onClick={() => setModalOpen(false)}
//                                 disabled={saving}
//                                 aria-label="Close modal"
//                             >
//                                 <X size={20} />
//                             </button>
//                         </div>

//                         {error && (
//                             <div className="products-alert error modal-error">
//                                 <AlertTriangle size={16} />
//                                 <span>{error}</span>
//                             </div>
//                         )}

//                         <form
//                             className="products-form"
//                             onSubmit={handleSubmit}
//                         >

//                             {/* IMAGE UPLOAD */}
// {/* IMAGE GALLERY */}

// <div className="products-form-section">
//   <div className="products-form-section-title">
//     <h3>Product image gallery</h3>
//     <span>{galleryItems.length}/8 images</span>
//   </div>

//   <p className="products-gallery-help">
//     Add up to 8 product images. The first image is your main
//     product image. You can change its position anytime.
//     Maximum 5 MB per image.
//   </p>

//   {galleryItems.length > 0 && (
//     <div className="products-gallery-grid">
//       {galleryItems.map((item, index) => (
//         <div
//           className={`products-gallery-item ${
//             index === 0 ? "is-main" : ""
//           }`}
//           key={item.id}
//         >
//           <div className="products-gallery-image">
//             <img
//               src={item.preview}
//               alt={`Product image ${index + 1}`}
//             />

//             {index === 0 && (
//               <span className="products-gallery-main-label">
//                 Main image
//               </span>
//             )}

//             <button
//               type="button"
//               className="products-gallery-remove"
//               onClick={() => removeGalleryImage(item.id)}
//               aria-label="Remove image"
//             >
//               <X size={15} />
//             </button>
//           </div>

//           {index !== 0 && (
//             <button
//               type="button"
//               className="products-gallery-main-button"
//               onClick={() => setMainGalleryImage(item.id)}
//             >
//               Set as main
//             </button>
//           )}

//           {index === 0 && (
//             <span className="products-gallery-primary-text">
//               Primary product image
//             </span>
//           )}
//         </div>
//       ))}
//     </div>
//   )}

//   {galleryItems.length < 8 && (
//     <div className="products-gallery-add">
//       <input
//         ref={fileInputRef}
//         type="file"
//         accept="image/jpeg,image/png,image/webp,image/avif"
//         multiple
//         onChange={handleImageChange}
//         hidden
//       />

//       <button
//         type="button"
//         className="products-gallery-add-button"
//         onClick={() => fileInputRef.current?.click()}
//       >
//         <ImagePlus size={21} />
//         <span>Add product images</span>
//       </button>

//       <span className="products-gallery-format">
//         JPG, PNG, WebP or AVIF
//       </span>
//     </div>
//   )}

//   {galleryItems.length === 0 && (
//     <p className="products-gallery-empty">
//       No product images added yet. Add at least one image to
//       display this product in the store.
//     </p>
//   )}
// </div>

//                             {/* BASIC DETAILS */}

//                             <div className="products-form-section">

//                                 <div className="products-form-section-title">
//                                     <h3>Basic information</h3>
//                                     <span>Required fields marked *</span>
//                                 </div>

//                                 <div className="products-form-grid">

//                                     <label className="products-field full">
//                                         <span>Product name *</span>

//                                         <input
//                                             type="text"
//                                             placeholder="e.g. Fresh A2 Cow Milk"
//                                             value={form.name}
//                                             onChange={(event) =>
//                                                 handleNameChange(event.target.value)
//                                             }
//                                             required
//                                         />
//                                     </label>

//                                     <label className="products-field">
//                                         <span>Product slug *</span>

//                                         <input
//                                             type="text"
//                                             placeholder="fresh-a2-cow-milk"
//                                             value={form.slug}
//                                             onChange={(event) =>
//                                                 handleSlugChange(event.target.value)
//                                             }
//                                             required
//                                         />
//                                     </label>

//                                     <label className="products-field">
//                                         <span>Category</span>

//                                         <select
//                                             value={form.categoryId}
//                                             onChange={(event) =>
//                                                 updateField(
//                                                     "categoryId",
//                                                     event.target.value
//                                                 )
//                                             }
//                                         >
//                                             <option value="">
//                                                 Select category
//                                             </option>

//                                             {categories.map((category) => (
//                                                 <option
//                                                     key={category.id}
//                                                     value={String(category.id)}
//                                                 >
//                                                     {category.name}
//                                                 </option>
//                                             ))}
//                                         </select>
//                                     </label>

//                                     <label className="products-field full">
//                                         <span>Short description</span>

//                                         <textarea
//                                             rows={2}
//                                             placeholder="A short introduction to the product..."
//                                             value={form.description}
//                                             onChange={(event) =>
//                                                 updateField(
//                                                     "description",
//                                                     event.target.value
//                                                 )
//                                             }
//                                         />
//                                     </label>

//                                     <label className="products-field full">
//                                         <span>Full description</span>

//                                         <textarea
//                                             rows={4}
//                                             placeholder="Provide detailed product information..."
//                                             value={form.longDescription}
//                                             onChange={(event) =>
//                                                 updateField(
//                                                     "longDescription",
//                                                     event.target.value
//                                                 )
//                                             }
//                                         />
//                                     </label>

//                                 </div>
//                             </div>

//                             {/* PRODUCT VARIANTS */}

//                             <div className="products-form-section products-variants-section">
//                                 <div className="products-form-section-title products-variants-heading">
//                                     <div>
//                                         <h3>Product sizes and variants</h3>
//                                         <p>Set a separate price and stock level for each size.</p>
//                                     </div>

//                                     <button
//                                         type="button"
//                                         className="products-add-variant-button"
//                                         onClick={addVariant}
//                                     >
//                                         <Plus size={14} />
//                                         Add size
//                                     </button>
//                                 </div>

//                                 {variants.length === 0 ? (
//                                     <div className="products-variants-empty">
//                                         <Package size={20} />
//                                         <div>
//                                             <strong>No size variants added</strong>
//                                             <span>Leave this empty to keep using the product&apos;s existing price, unit and stock.</span>
//                                         </div>
//                                     </div>
//                                 ) : (
//                                     <div className="products-variants-list">
//                                         {variants.map((variant, index) => (
//                                             <div className={`products-variant-card ${variant.isActive ? "" : "is-inactive"}`} key={variant.id || `new-${index}`}>
//                                                 <div className="products-variant-card-heading">
//                                                     <strong>Variant {index + 1}</strong>
//                                                     <button
//                                                         type="button"
//                                                         className="products-remove-variant-button"
//                                                         onClick={() => removeVariant(index)}
//                                                         title={variant.id ? "Deactivate variant" : "Remove variant"}
//                                                     >
//                                                         <Trash2 size={14} />
//                                                         {variant.id ? "Deactivate" : "Remove"}
//                                                     </button>
//                                                 </div>

//                                                 <div className="products-form-grid products-variant-grid">
//                                                     <label className="products-field">
//                                                         <span>Size / label *</span>
//                                                         <input
//                                                             type="text"
//                                                             placeholder="e.g. 250 g, 500 g, 1 kg"
//                                                             value={variant.label}
//                                                             onChange={(event) => updateVariantField(index, "label", event.target.value)}
//                                                             required
//                                                         />
//                                                     </label>

//                                                     <label className="products-field">
//                                                         <span>SKU (optional)</span>
//                                                         <input
//                                                             type="text"
//                                                             placeholder="e.g. PANEER-500G"
//                                                             value={variant.sku}
//                                                             onChange={(event) => updateVariantField(index, "sku", event.target.value)}
//                                                         />
//                                                     </label>

//                                                     <label className="products-field">
//                                                         <span>Selling price (â‚¹) *</span>
//                                                         <input
//                                                             type="number"
//                                                             min="0"
//                                                             step="0.01"
//                                                             placeholder="120"
//                                                             value={variant.price}
//                                                             onChange={(event) => updateVariantField(index, "price", event.target.value)}
//                                                             required
//                                                         />
//                                                     </label>

//                                                     <label className="products-field">
//                                                         <span>Old price (â‚¹)</span>
//                                                         <input
//                                                             type="number"
//                                                             min="0"
//                                                             step="0.01"
//                                                             placeholder="150"
//                                                             value={variant.oldPrice}
//                                                             onChange={(event) => updateVariantField(index, "oldPrice", event.target.value)}
//                                                         />
//                                                     </label>

//                                                     <label className="products-field">
//                                                         <span>Stock quantity *</span>
//                                                         <input
//                                                             type="number"
//                                                             min="0"
//                                                             step="1"
//                                                             value={variant.stockQuantity}
//                                                             onChange={(event) => updateVariantField(index, "stockQuantity", event.target.value)}
//                                                             required
//                                                         />
//                                                     </label>

//                                                     <label className="products-field">
//                                                         <span>Sort order</span>
//                                                         <input
//                                                             type="number"
//                                                             min="0"
//                                                             step="1"
//                                                             value={variant.sortOrder}
//                                                             onChange={(event) => updateVariantField(index, "sortOrder", event.target.value)}
//                                                         />
//                                                     </label>
//                                                 </div>

//                                                 <label className="products-variant-active-toggle">
//                                                     <input
//                                                         type="checkbox"
//                                                         checked={variant.isActive}
//                                                         onChange={(event) => updateVariantField(index, "isActive", event.target.checked)}
//                                                     />
//                                                     <span>Available for customers</span>
//                                                 </label>
//                                             </div>
//                                         ))}
//                                     </div>
//                                 )}
//                             </div>

//                             {/* PRODUCT VISIBILITY */}

//                             <div className="products-form-section">

//                                 <div className="products-form-section-title">
//                                     <h3>Product settings</h3>
//                                 </div>

//                                 <label className="products-check-row">
//                                     <input
//                                         type="checkbox"
//                                         checked={form.isActive}
//                                         onChange={(event) =>
//                                             updateField(
//                                                 "isActive",
//                                                 event.target.checked
//                                             )
//                                         }
//                                     />

//                                     <span className="products-custom-check">
//                                         <Check size={12} />
//                                     </span>

//                                     <span>
//                                         <strong>Active product</strong>
//                                         <small>
//                                             Make this product available in the customer store.
//                                         </small>
//                                     </span>
//                                 </label>

//                                 <label className="products-check-row">
//                                     <input
//                                         type="checkbox"
//                                         checked={form.featured}
//                                         onChange={(event) =>
//                                             updateField(
//                                                 "featured",
//                                                 event.target.checked
//                                             )
//                                         }
//                                     />

//                                     <span className="products-custom-check">
//                                         <Check size={12} />
//                                     </span>

//                                     <span>
//                                         <strong>Featured product</strong>
//                                         <small>
//                                             Mark this product as featured in the catalogue.
//                                         </small>
//                                     </span>
//                                 </label>

//                             </div>

//                             {/* FOOTER */}

//                             <div className="products-modal-footer">

//                                 <button
//                                     type="button"
//                                     className="products-cancel-button"
//                                     onClick={() => setModalOpen(false)}
//                                     disabled={saving}
//                                 >
//                                     Cancel
//                                 </button>

//                                 <button
//                                     type="submit"
//                                     className="products-save-button"
//                                     disabled={saving}
//                                 >
//                                     {saving ? (
//                                         <>
//                                             <LoaderCircle
//                                                 size={16}
//                                                 className="spin"
//                                             />
//                                             Saving...
//                                         </>
//                                     ) : (
//                                         <>
//                                             <Check size={16} />
//                                             {editingProduct
//                                                 ? "Save changes"
//                                                 : "Create product"}
//                                         </>
//                                     )}
//                                 </button>

//                             </div>

//                         </form>

//                     </section>
//                 </div>
//             )}

//             {/* =================================================
//           VIEW PRODUCT MODAL
//       ================================================= */}

//             {viewProduct && (
//                 <div
//                     className="products-modal-backdrop"
//                     onMouseDown={(event) => {
//                         if (event.target === event.currentTarget) {
//                             setViewProduct(null);
//                         }
//                     }}
//                 >

//                     <section className="products-view-modal">

//                         <div className="products-modal-header">
//                             <div>
//                                 <span className="eyebrow">
//                                     PRODUCT DETAILS
//                                 </span>
//                                 <h2>{viewProduct.name}</h2>
//                             </div>

//                             <button
//                                 type="button"
//                                 onClick={() => setViewProduct(null)}
//                                 aria-label="Close details"
//                             >
//                                 <X size={20} />
//                             </button>
//                         </div>

//                         {getProductImage(viewProduct) && (
//                             <div className="products-view-image">
//                                 <img
//                                     src={getProductImage(viewProduct)}
//                                     alt={viewProduct.name}
//                                 />
//                             </div>
//                         )}

//                         <div className="products-view-details">

//                             <div>
//                                 <span>Category</span>
//                                 <strong>{getCategoryName(viewProduct)}</strong>
//                             </div>

//                             <div>
//                                 <span>Price</span>
//                                 <strong>{money(viewProduct.price)}</strong>
//                             </div>

//                             <div>
//                                 <span>Old price</span>
//                                 <strong>
//                                     {viewProduct.old_price != null
//                                         ? money(viewProduct.old_price)
//                                         : "â€”"}
//                                 </strong>
//                             </div>

//                             <div>
//                                 <span>Unit</span>
//                                 <strong>{viewProduct.unit || "â€”"}</strong>
//                             </div>

//                             <div>
//                                 <span>Stock</span>
//                                 <strong>
//                                     {Number(viewProduct.stock_quantity ?? 0)} units
//                                 </strong>
//                             </div>

//                             <div>
//                                 <span>Status</span>
//                                 <strong>
//                                     {viewProduct.is_active
//                                         ? "Active"
//                                         : "Inactive"}
//                                 </strong>
//                             </div>

//                             {(viewProduct.product_variants || []).length > 0 && (
//                                 <div className="full products-view-variants">
//                                     <span>Product variants</span>
//                                     <div className="products-view-variant-list">
//                                         {viewProduct.product_variants
//                                             .slice()
//                                             .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
//                                             .map((variant) => (
//                                                 <div className="products-view-variant-row" key={variant.id}>
//                                                     <div>
//                                                         <strong>{variant.label}</strong>
//                                                         <small>{variant.sku || "No SKU"}</small>
//                                                     </div>
//                                                     <strong>{money(variant.price)}</strong>
//                                                     <span>{Number(variant.stock_quantity ?? 0)} in stock</span>
//                                                     <em className={variant.is_active ? "active" : "inactive"}>
//                                                         {variant.is_active ? "Active" : "Inactive"}
//                                                     </em>
//                                                 </div>
//                                             ))}
//                                     </div>
//                                 </div>
//                             )}

//                             <div className="full">
//                                 <span>Short description</span>
//                                 <p>
//                                     {viewProduct.description || "No description provided."}
//                                 </p>
//                             </div>

//                             <div className="full">
//                                 <span>Full description</span>
//                                 <p>
//                                     {viewProduct.long_description ||
//                                         "No detailed description provided."}
//                                 </p>
//                             </div>

//                         </div>

//                         <div className="products-modal-footer">
//                             <button
//                                 type="button"
//                                 className="products-cancel-button"
//                                 onClick={() => setViewProduct(null)}
//                             >
//                                 Close
//                             </button>

//                             <button
//                                 type="button"
//                                 className="products-save-button"
//                                 onClick={() => {
//                                     const product = viewProduct;
//                                     setViewProduct(null);
//                                     openEditModal(product);
//                                 }}
//                             >
//                                 <Pencil size={15} />
//                                 Edit product
//                             </button>
//                         </div>

//                     </section>
//                 </div>
//             )}

//         </div>
//     );
// }



"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Activity,
    AlertTriangle,
    ArrowDown,
    ArrowUp,
    Box,
    Check,
    CheckCircle2,
    ChevronDown,
    CirclePlus,
    Eye,
    ImagePlus,
    LoaderCircle,
    Package,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Sparkles,
    Tag,
    Trash2,
    X,
} from "lucide-react";

import { adminFetch } from "@/lib/api";

/* =========================================================
   HELPERS
========================================================= */

const money = (value) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value || 0));

const slugify = (value) =>
    String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

const getCategoryName = (product) =>
    product.categories?.name ||
    product.category?.name ||
    "Uncategorized";

const getProductImage = (product) =>
    product.image_url ||
    product.images?.[0] ||
    "";

const emptyForm = {
    name: "",
    slug: "",
    categoryId: "",
    description: "",
    longDescription: "",
    price: "",
    oldPrice: "",
    unit: "",
    stockQuantity: "0",
    imageUrl: "",
    isActive: true,
    featured: false,
    isNewArrival: false,
    isBestSeller: false,
};

const emptyProductDetails = {
    nutrition: {
        energy: "",
        protein: "",
        fat: "",
        carbohydrates: "",
        calcium: "",
    },
    ingredients: "",
    allergens: "",
    shelfLife: "",
    storageInstructions: "",
    origin: "",
    dietaryInfo: "",
    manufacturingDetails: "",
    netQuantity: "",
};

const emptyVariant = {
    id: null,
    label: "",
    sku: "",
    price: "",
    oldPrice: "",
    stockQuantity: "0",
    isActive: true,
    sortOrder: 0,
};

function toVariantForm(variant, index) {
    return {
        id: variant.id ?? null,
        label: variant.label || "",
        sku: variant.sku || "",
        price: String(variant.price ?? ""),
        oldPrice: variant.old_price ?? variant.oldPrice ?? "",
        stockQuantity: String(variant.stock_quantity ?? variant.stockQuantity ?? 0),
        isActive: Boolean(variant.is_active ?? variant.isActive ?? true),
        sortOrder: Number(variant.sort_order ?? variant.sortOrder ?? index),
    };
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");

    const [modalOpen, setModalOpen] = useState(false);
    const [viewProduct, setViewProduct] = useState(null);
    const [editingProduct, setEditingProduct] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [productDetails, setProductDetails] = useState(emptyProductDetails);
    const [variants, setVariants] = useState([]);

    const [galleryItems, setGalleryItems] = useState([]);

    const fileInputRef = useRef(null);

    /* =====================================================
       LOAD PRODUCTS AND CATEGORIES
    ===================================================== */

    const loadData = useCallback(async (refresh = false) => {
        if (refresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            const [productsResult, categoriesResult] =
                await Promise.all([
                    adminFetch("/admin/products"),
                    adminFetch("/admin/categories"),
                ]);

            setProducts(productsResult.products || []);
            setCategories(categoriesResult.categories || []);
        } catch (loadError) {
            setError(
                loadError.message ||
                "Unable to load products. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    /* =====================================================
       STATISTICS
    ===================================================== */

    const activeProducts = products.filter(
        (product) => product.is_active
    ).length;

    const inactiveProducts =
        products.length - activeProducts;

    const lowStockProducts = products.filter(
        (product) =>
            Number(product.stock_quantity ?? 0) <= 5
    ).length;

    const stats = [
        {
            label: "Total products",
            value: products.length,
            icon: Package,
            tone: "green",
            note: "Products in your catalogue",
        },
        {
            label: "Active products",
            value: activeProducts,
            icon: CheckCircle2,
            tone: "blue",
            note: "Visible in your store",
        },
        {
            label: "Low stock",
            value: lowStockProducts,
            icon: Activity,
            tone: "gold",
            note: "5 units or less",
        },
        {
            label: "Inactive products",
            value: inactiveProducts,
            icon: SlidersHorizontal,
            tone: "grey",
            note: "Currently unavailable",
        },
    ];

    /* =====================================================
       SEARCH, FILTER AND SORT
    ===================================================== */

    const filteredProducts = useMemo(() => {
        let result = [...products];

        const term = search.trim().toLowerCase();

        if (term) {
            result = result.filter((product) => {
                const name = String(product.name || "").toLowerCase();
                const slug = String(product.slug || "").toLowerCase();
                const category = getCategoryName(product).toLowerCase();

                return (
                    name.includes(term) ||
                    slug.includes(term) ||
                    category.includes(term)
                );
            });
        }

        if (categoryFilter !== "all") {
            result = result.filter(
                (product) =>
                    String(product.category_id) ===
                    String(categoryFilter)
            );
        }

        if (statusFilter === "active") {
            result = result.filter(
                (product) => product.is_active
            );
        }

        if (statusFilter === "inactive") {
            result = result.filter(
                (product) => !product.is_active
            );
        }

        if (statusFilter === "low-stock") {
            result = result.filter(
                (product) =>
                    Number(product.stock_quantity ?? 0) <= 5
            );
        }

        result.sort((a, b) => {
            if (sortBy === "newest") {
                return (
                    new Date(b.created_at || 0) -
                    new Date(a.created_at || 0)
                );
            }

            if (sortBy === "oldest") {
                return (
                    new Date(a.created_at || 0) -
                    new Date(b.created_at || 0)
                );
            }

            if (sortBy === "name-asc") {
                return String(a.name || "").localeCompare(
                    String(b.name || "")
                );
            }

            if (sortBy === "price-low") {
                return Number(a.price || 0) - Number(b.price || 0);
            }

            if (sortBy === "price-high") {
                return Number(b.price || 0) - Number(a.price || 0);
            }

            return 0;
        });

        return result;
    }, [
        products,
        search,
        categoryFilter,
        statusFilter,
        sortBy,
    ]);

    function openAddModal() {
        setEditingProduct(null);
        setForm(emptyForm);
        setProductDetails(emptyProductDetails);
        setVariants([]);
        setGalleryItems([]);
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function openEditModal(product) {
        setEditingProduct(product);

        const savedDetails = product.product_details || {};

        setProductDetails({
            ...emptyProductDetails,
            ...savedDetails,
            nutrition: {
                ...emptyProductDetails.nutrition,
                ...(savedDetails.nutrition || {}),
            },
            ingredients: Array.isArray(savedDetails.ingredients)
                ? savedDetails.ingredients.join(", ")
                : "",
            allergens: Array.isArray(savedDetails.allergens)
                ? savedDetails.allergens.join(", ")
                : "",
        });

        setVariants(
            (product.product_variants || []).map((variant, index) =>
                toVariantForm(variant, index)
            )
        );

        const existingImages = Array.isArray(product.images)
            ? product.images
                .map((image) => {
                    if (typeof image === "string") return image;

                    return (
                        image?.url ||
                        image?.image_url ||
                        image?.src ||
                        image?.path ||
                        ""
                    );
                })
                .filter(Boolean)
            : [];

        const primaryImage = getProductImage(product);

        const uniqueImages = [
            ...new Set(
                [primaryImage, ...existingImages].filter(Boolean)
            ),
        ];

        setGalleryItems(
            uniqueImages.map((url, index) => ({
                id: `existing-${product.id}-${index}`,
                file: null,
                preview: url,
                url,
            }))
        );

        setForm({
            name: product.name || "",
            slug: product.slug || "",
            categoryId: product.category_id
                ? String(product.category_id)
                : "",
            description: product.description || "",
            longDescription: product.long_description || "",
            price: String(product.price ?? ""),
            oldPrice: product.old_price ?? "",
            unit: product.unit || "",
            stockQuantity: String(product.stock_quantity ?? 0),
            imageUrl: primaryImage,
            isActive: Boolean(product.is_active),
            featured: Boolean(product.featured),
            isNewArrival: Boolean(product.is_new_arrival),
            isBestSeller: Boolean(product.is_best_seller),
        });

        setError("");
        setSuccess("");
        setModalOpen(true);
    }
    /* =====================================================
       FORM HANDLERS
    ===================================================== */

    function updateField(name, value) {
        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function addVariant() {
        setVariants((previous) => [
            ...previous,
            { ...emptyVariant, sortOrder: previous.length },
        ]);
    }

    function updateVariantField(index, name, value) {
        setVariants((previous) =>
            previous.map((variant, variantIndex) =>
                variantIndex === index
                    ? { ...variant, [name]: value }
                    : variant
            )
        );
    }

    function removeVariant(index) {
        setVariants((previous) =>
            previous
                .map((variant, variantIndex) =>
                    variantIndex === index && variant.id
                        ? { ...variant, isActive: false }
                        : variant
                )
                .filter((variant, variantIndex) =>
                    variantIndex !== index || Boolean(variant.id)
                )
        );
    }

    async function saveProductVariants(productId) {
        for (const variant of variants) {
            const label = variant.label.trim();
            const sku = variant.sku.trim();
            const price = Number(variant.price);
            const oldPrice =
                variant.oldPrice === "" ? null : Number(variant.oldPrice);
            const stockQuantity = Number(variant.stockQuantity);
            const sortOrder = Number(variant.sortOrder);

            if (!label) {
                throw new Error("Every variant must have a size or label.");
            }

            if (!Number.isFinite(price) || price < 0) {
                throw new Error(`Enter a valid price for variant ${label}.`);
            }

            if (
                oldPrice !== null &&
                (!Number.isFinite(oldPrice) || oldPrice < 0)
            ) {
                throw new Error(`Enter a valid old price for variant ${label}.`);
            }

            if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
                throw new Error(`Stock for variant ${label} must be a whole number of 0 or more.`);
            }

            if (!Number.isInteger(sortOrder) || sortOrder < 0) {
                throw new Error(`Sort order for variant ${label} must be 0 or more.`);
            }

            const payload = {
                label,
                sku: sku || null,
                price,
                oldPrice,
                stockQuantity,
                sortOrder,
                isActive: Boolean(variant.isActive),
            };

            if (variant.id) {
                const variantDetails = { ...payload };
                delete variantDetails.isActive;

                await adminFetch(
                    `/admin/products/${productId}/variants/${variant.id}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(variantDetails),
                    }
                );

                await adminFetch(
                    `/admin/products/${productId}/variants/${variant.id}/status`,
                    {
                        method: "PATCH",
                        body: JSON.stringify({ isActive: Boolean(variant.isActive) }),
                    }
                );
            } else {
                await adminFetch(`/admin/products/${productId}/variants`, {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }
        }
    }

    function handleNameChange(value) {
        setForm((previous) => ({
            ...previous,
            name: value,
            slug: previous.slugEdited
                ? previous.slug
                : slugify(value),
        }));
    }

    function handleSlugChange(value) {
        setForm((previous) => ({
            ...previous,
            slug: slugify(value),
            slugEdited: true,
        }));
    }

    function handleImageChange(event) {
        const files = Array.from(event.target.files || []);

        if (!files.length) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/avif",
        ];

        const remainingSlots = 8 - galleryItems.length;

        if (remainingSlots <= 0) {
            setError("You can add a maximum of 8 product images.");
            event.target.value = "";
            return;
        }

        const validFiles = [];

        for (const file of files) {
            if (!allowedTypes.includes(file.type)) {
                setError(
                    `${file.name}: Only JPG, PNG, WebP and AVIF images are allowed.`
                );
                continue;
            }

            if (file.size > 5 * 1024 * 1024) {
                setError(`${file.name}: Image size must be less than 5 MB.`);
                continue;
            }

            validFiles.push(file);
        }

        const filesToAdd = validFiles.slice(0, remainingSlots);

        if (validFiles.length > remainingSlots) {
            setError("Only 8 images are allowed. Extra images were skipped.");
        } else if (filesToAdd.length > 0) {
            setError("");
        }

        const newItems = filesToAdd.map((file) => ({
            id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            file,
            preview: URL.createObjectURL(file),
            url: null,
        }));

        setGalleryItems((previous) => [...previous, ...newItems]);

        event.target.value = "";
    }

    function removeGalleryImage(imageId) {
        setGalleryItems((previous) => {
            const imageToRemove = previous.find(
                (item) => item.id === imageId
            );

            if (imageToRemove?.file && imageToRemove.preview) {
                URL.revokeObjectURL(imageToRemove.preview);
            }

            return previous.filter((item) => item.id !== imageId);
        });
    }

    function setMainGalleryImage(imageId) {
        setGalleryItems((previous) => {
            const selected = previous.find(
                (item) => item.id === imageId
            );

            if (!selected) return previous;

            return [
                selected,
                ...previous.filter((item) => item.id !== imageId),
            ];
        });
    }

    /* Upload all new images and preserve existing image URLs. */
    async function uploadGalleryImages() {
        const uploadedImages = [];

        for (const item of galleryItems) {
            if (item.url) {
                uploadedImages.push(item.url);
                continue;
            }

            if (!item.file) continue;

            const imageFormData = new FormData();
            imageFormData.append("image", item.file);

            const result = await adminFetch(
                "/admin/products/upload-image",
                {
                    method: "POST",
                    body: imageFormData,
                }
            );

            if (!result.imageUrl) {
                throw new Error(
                    `Image upload failed for ${item.file.name}.`
                );
            }

            uploadedImages.push(result.imageUrl);
        }

        return uploadedImages;
    }

    /* =====================================================
       SAVE PRODUCT
    ===================================================== */

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        // All product pricing is managed through size variants.
        // The first active variant supplies the base product fields required
        // by the existing products API for backward compatibility.
        const activeVariants = variants.filter(
            (variant) => variant.isActive
        );
        const primaryVariant = activeVariants[0] || null;

        if (!form.name.trim() || !form.slug.trim()) {
            setError("Please fill in product name and slug.");
            return;
        }

        if (!primaryVariant) {
            setError("Please add at least one active product size with its price and stock.");
            return;
        }

        const priceValue = primaryVariant.price;
        const oldPriceValue = primaryVariant.oldPrice;
        const unitValue = primaryVariant.label;
        const stockValue = primaryVariant.stockQuantity;

        if (priceValue === "" || !String(unitValue || "").trim()) {
            setError("Please enter a size and selling price for the first active variant.");
            return;
        }

        const price = Number(priceValue);
        const oldPrice =
            oldPriceValue === "" || oldPriceValue == null
                ? null
                : Number(oldPriceValue);

        const stockQuantity = Number(stockValue);

        if (!Number.isFinite(price) || price < 0) {
            setError("Please enter a valid product price.");
            return;
        }

        if (
            oldPrice !== null &&
            (!Number.isFinite(oldPrice) || oldPrice < 0)
        ) {
            setError("Please enter a valid old price.");
            return;
        }

        if (
            !Number.isInteger(stockQuantity) ||
            stockQuantity < 0
        ) {
            setError(
                "Stock quantity must be a whole number of 0 or more."
            );
            return;
        }

        setSaving(true);

        try {
            const uploadedImages = await uploadGalleryImages();
            const imageUrl = uploadedImages[0] || null;
            const cleanProductDetails = {
                nutrition: Object.fromEntries(
                    Object.entries(productDetails.nutrition)
                        .map(([key, value]) => [key, String(value || "").trim()])
                        .filter(([, value]) => value)
                ),
                ingredients: productDetails.ingredients
                    .split(",").map((value) => value.trim()).filter(Boolean),
                allergens: productDetails.allergens
                    .split(",").map((value) => value.trim()).filter(Boolean),
                shelfLife: productDetails.shelfLife.trim(),
                storageInstructions: productDetails.storageInstructions.trim(),
                origin: productDetails.origin.trim(),
                dietaryInfo: productDetails.dietaryInfo.trim(),
                manufacturingDetails: productDetails.manufacturingDetails.trim(),
                netQuantity: productDetails.netQuantity.trim(),
            };
            const payload = {
                categoryId: form.categoryId || null,
                name: form.name.trim(),
                slug: form.slug.trim(),
                description: form.description.trim(),
                longDescription: form.longDescription.trim(),
                price,
                oldPrice,
                unit: String(unitValue).trim(),
                imageUrl,
                images: uploadedImages,
                stockQuantity,
                isActive: Boolean(form.isActive),
                featured: Boolean(form.featured),
                isNewArrival: Boolean(form.isNewArrival),
                isBestSeller: Boolean(form.isBestSeller),
                productDetails: cleanProductDetails,
            };

            let savedProductId = editingProduct?.id ?? null;

            if (editingProduct) {
                await adminFetch(
                    `/admin/products/${editingProduct.id}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(payload),
                    }
                );
            } else {
                const createResult = await adminFetch("/admin/products", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });

                savedProductId =
                    createResult.product?.id ??
                    createResult.id ??
                    null;
            }

            if (variants.length > 0) {
                if (!savedProductId) {
                    throw new Error(
                        "The product was saved, but its ID was not returned. Please refresh and add the variants by editing the product."
                    );
                }

                await saveProductVariants(savedProductId);
            }

            setSuccess(
                editingProduct
                    ? "Product and variants updated successfully."
                    : "Product and variants created successfully."
            );

            galleryItems.forEach((item) => {
  if (item.file && item.preview) {
    URL.revokeObjectURL(item.preview);
  }
});

setModalOpen(false);
setForm(emptyForm);
setVariants([]);
setGalleryItems([]);

            await loadData(true);
        } catch (saveError) {
            setError(
                saveError.message ||
                "Unable to save product. Please try again."
            );
        } finally {
            setSaving(false);
        }
    }

    /* =====================================================
       ACTIVATE / DEACTIVATE
    ===================================================== */

    async function toggleProductStatus(product) {
        const nextStatus = !product.is_active;

        const confirmed = window.confirm(
            nextStatus
                ? `Activate "${product.name}"?`
                : `Deactivate "${product.name}"?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await adminFetch(
                `/admin/products/${product.id}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        isActive: nextStatus,
                    }),
                }
            );

            setSuccess(
                nextStatus
                    ? "Product activated successfully."
                    : "Product deactivated successfully."
            );

            await loadData(true);
        } catch (statusError) {
            setError(
                statusError.message ||
                "Unable to update product status."
            );
        }
    }

    /* =====================================================
       DELETE / SOFT DELETE
    ===================================================== */

    async function handleDelete(product) {
        const confirmed = window.confirm(
            `Deactivate "${product.name}"? This product will no longer be active in your store.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await adminFetch(
                `/admin/products/${product.id}`,
                {
                    method: "DELETE",
                }
            );

            setSuccess(
                "Product deactivated successfully."
            );

            await loadData(true);
        } catch (deleteError) {
            setError(
                deleteError.message ||
                "Unable to deactivate product."
            );
        }
    }

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <div className="products-page">

            {/* PAGE HEADER */}

            <div className="products-heading">
                <div>
                    <span className="eyebrow">
                        CATALOGUE MANAGEMENT
                    </span>

                    <h1>Products</h1>

                    <p>
                        Manage your dairy products, pricing and inventory.
                    </p>
                </div>

                <div className="products-heading-actions">
                    <button
                        className="products-refresh-button"
                        onClick={() => loadData(true)}
                        disabled={loading || refreshing}
                        type="button"
                    >
                        <RefreshCw
                            size={16}
                            className={refreshing ? "spin" : ""}
                        />
                        <span>
                            {refreshing ? "Refreshing..." : "Refresh"}
                        </span>
                    </button>

                    <button
                        className="products-add-button"
                        onClick={openAddModal}
                        type="button"
                    >
                        <Plus size={17} />
                        Add product
                    </button>
                </div>
            </div>

            {/* ALERTS */}

            {error && !modalOpen && (
                <div className="products-alert error">
                    <AlertTriangle size={17} />
                    <span>{error}</span>
                    <button
                        onClick={() => setError("")}
                        type="button"
                        aria-label="Close error"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {success && (
                <div className="products-alert success">
                    <CheckCircle2 size={17} />
                    <span>{success}</span>
                    <button
                        onClick={() => setSuccess("")}
                        type="button"
                        aria-label="Close success"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* STATISTICS */}

            <div className="products-stats-grid">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <article
                            className="products-stat-card"
                            key={stat.label}
                        >
                            <div className={`products-stat-icon ${stat.tone}`}>
                                <Icon size={20} />
                            </div>

                            <div className="products-stat-content">
                                <span>{stat.label}</span>

                                <strong>
                                    {loading ? "â€”" : stat.value}
                                </strong>

                                <small>{stat.note}</small>
                            </div>
                        </article>
                    );
                })}
            </div>

            {/* PRODUCT INVENTORY */}

            <section className="products-inventory-card">

                <div className="products-inventory-header">
                    <div>
                        <span className="eyebrow">
                            YOUR INVENTORY
                        </span>

                        <h2>All products</h2>
                    </div>

                    <span className="products-count">
                        {filteredProducts.length} of {products.length}
                    </span>
                </div>

                {/* FILTERS */}

                <div className="products-filters">

                    <div className="products-search">
                        <Search size={17} />

                        <input
                            type="search"
                            placeholder="Search products..."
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
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <div className="products-select-wrap">
                        <Tag size={15} />

                        <select
                            value={categoryFilter}
                            onChange={(event) =>
                                setCategoryFilter(event.target.value)
                            }
                            aria-label="Filter by category"
                        >
                            <option value="all">All categories</option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={String(category.id)}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>

                        <ChevronDown size={14} />
                    </div>

                    <div className="products-select-wrap">
                        <SlidersHorizontal size={15} />

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                            aria-label="Filter by status"
                        >
                            <option value="all">All status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="low-stock">Low stock</option>
                        </select>

                        <ChevronDown size={14} />
                    </div>

                    <div className="products-select-wrap">
                        <select
                            value={sortBy}
                            onChange={(event) =>
                                setSortBy(event.target.value)
                            }
                            aria-label="Sort products"
                        >
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="name-asc">Name Aâ€“Z</option>
                            <option value="price-low">Price: Low to high</option>
                            <option value="price-high">Price: High to low</option>
                        </select>

                        <ChevronDown size={14} />
                    </div>

                </div>

                {/* TABLE */}

                <div className="products-table-wrap">

                    <table className="products-table">

                        <thead>
                            <tr>
                                <th>PRODUCT</th>
                                <th>CATEGORY</th>
                                <th>PRICE</th>
                                <th>INVENTORY</th>
                                <th>STATUS</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan={6}>
                                        <div className="products-loading">
                                            <LoaderCircle className="spin" size={24} />
                                            <span>Loading your products...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={6}>
                                        <div className="products-empty">
                                            <div className="products-empty-icon">
                                                <Package size={27} />
                                            </div>

                                            <strong>No products found</strong>

                                            <span>
                                                Try changing your filters or add a new product.
                                            </span>

                                            {products.length === 0 && (
                                                <button
                                                    type="button"
                                                    onClick={openAddModal}
                                                >
                                                    <Plus size={15} />
                                                    Add your first product
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => {
                                    const image = getProductImage(product);
                                    const lowStock =
                                        Number(product.stock_quantity ?? 0) <= 5;

                                    return (
                                        <tr key={product.id}>

                                            {/* PRODUCT */}

                                            <td>
                                                <div className="products-product-cell">

                                                    <div className="products-product-image">
                                                        {image ? (
                                                            <img
                                                                src={image}
                                                                alt={product.name}
                                                            />
                                                        ) : (
                                                            <Package size={24} />
                                                        )}
                                                    </div>

                                                    <div className="products-product-info">
                                                        <strong>{product.name}</strong>
                                                        <span>{product.unit || "â€”"}</span>

                                                        {product.featured && (
                                                            <small className="products-featured-label">
                                                                <Sparkles size={11} />
                                                                Featured
                                                            </small>
                                                        )}
                                                    </div>

                                                </div>
                                            </td>

                                            {/* CATEGORY */}

                                            <td>
                                                <span className="products-category-pill">
                                                    {getCategoryName(product)}
                                                </span>
                                            </td>

                                            {/* PRICE */}

                                            <td>
                                                <div className="products-price-cell">
                                                    <strong>{money(product.price)}</strong>

                                                    {product.old_price !== null &&
                                                        product.old_price !== undefined &&
                                                        Number(product.old_price) >
                                                        Number(product.price) && (
                                                            <del>
                                                                {money(product.old_price)}
                                                            </del>
                                                        )}
                                                </div>
                                            </td>

                                            {/* STOCK */}

                                            <td>
                                                <div
                                                    className={`products-stock ${lowStock ? "low" : ""
                                                        }`}
                                                >
                                                    {lowStock && (
                                                        <AlertTriangle size={13} />
                                                    )}

                                                    <span>
                                                        {Number(product.stock_quantity ?? 0)} units
                                                    </span>
                                                </div>
                                            </td>

                                            {/* STATUS */}

                                            <td>
                                                <button
                                                    type="button"
                                                    className={`products-status ${product.is_active
                                                        ? "active"
                                                        : "inactive"
                                                        }`}
                                                    onClick={() =>
                                                        toggleProductStatus(product)
                                                    }
                                                    title="Click to change product status"
                                                >
                                                    <i />
                                                    {product.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </button>
                                            </td>

                                            {/* ACTIONS */}

                                            <td>
                                                <div className="products-row-actions">

                                                    <button
                                                        type="button"
                                                        title="Edit product"
                                                        onClick={() =>
                                                            openEditModal(product)
                                                        }
                                                    >
                                                        <Pencil size={15} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="View product"
                                                        onClick={() =>
                                                            setViewProduct(product)
                                                        }
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete"
                                                        title="Deactivate product"
                                                        onClick={() =>
                                                            handleDelete(product)
                                                        }
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })
                            )}

                        </tbody>
                    </table>

                </div>

                <div className="products-table-footer">
                    <span>
                        Showing {filteredProducts.length} of {products.length} products
                    </span>

                    <button
                        type="button"
                        onClick={() => loadData(true)}
                        disabled={refreshing}
                    >
                        <RefreshCw
                            size={13}
                            className={refreshing ? "spin" : ""}
                        />
                        Update inventory
                    </button>
                </div>

            </section>

            {/* =================================================
          ADD / EDIT PRODUCT MODAL
      ================================================= */}

            {modalOpen && (
                <div
                    className="products-modal-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !saving) {
                            setModalOpen(false);
                        }
                    }}
                >

                    <section className="products-modal">

                        <div className="products-modal-header">
                            <div>
                                <span className="eyebrow">
                                    CATALOGUE MANAGEMENT
                                </span>

                                <h2>
                                    {editingProduct
                                        ? "Edit product"
                                        : "Add new product"}
                                </h2>

                                <p>
                                    Enter the product details for your Sai Satvik store.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                disabled={saving}
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {error && (
                            <div className="products-alert error modal-error">
                                <AlertTriangle size={16} />
                                <span>{error}</span>
                            </div>
                        )}

                        <form
                            className="products-form"
                            onSubmit={handleSubmit}
                        >

                            {/* IMAGE UPLOAD */}
{/* IMAGE GALLERY */}

<div className="products-form-section">
  <div className="products-form-section-title">
    <h3>Product image gallery</h3>
    <span>{galleryItems.length}/8 images</span>
  </div>

  <p className="products-gallery-help">
    Add up to 8 product images. The first image is your main
    product image. You can change its position anytime.
    Maximum 5 MB per image.
  </p>

  {galleryItems.length > 0 && (
    <div className="products-gallery-grid">
      {galleryItems.map((item, index) => (
        <div
          className={`products-gallery-item ${
            index === 0 ? "is-main" : ""
          }`}
          key={item.id}
        >
          <div className="products-gallery-image">
            <img
              src={item.preview}
              alt={`Product image ${index + 1}`}
            />

            {index === 0 && (
              <span className="products-gallery-main-label">
                Main image
              </span>
            )}

            <button
              type="button"
              className="products-gallery-remove"
              onClick={() => removeGalleryImage(item.id)}
              aria-label="Remove image"
            >
              <X size={15} />
            </button>
          </div>

          {index !== 0 && (
            <button
              type="button"
              className="products-gallery-main-button"
              onClick={() => setMainGalleryImage(item.id)}
            >
              Set as main
            </button>
          )}

          {index === 0 && (
            <span className="products-gallery-primary-text">
              Primary product image
            </span>
          )}
        </div>
      ))}
    </div>
  )}

  {galleryItems.length < 8 && (
    <div className="products-gallery-add">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        onChange={handleImageChange}
        hidden
      />

      <button
        type="button"
        className="products-gallery-add-button"
        onClick={() => fileInputRef.current?.click()}
      >
        <ImagePlus size={21} />
        <span>Add product images</span>
      </button>

      <span className="products-gallery-format">
        JPG, PNG, WebP or AVIF
      </span>
    </div>
  )}

  {galleryItems.length === 0 && (
    <p className="products-gallery-empty">
      No product images added yet. Add at least one image to
      display this product in the store.
    </p>
  )}
</div>

                            {/* BASIC DETAILS */}

                            <div className="products-form-section">

                                <div className="products-form-section-title">
                                    <h3>Basic information</h3>
                                    <span>Required fields marked *</span>
                                </div>

                                <div className="products-form-grid">

                                    <label className="products-field full">
                                        <span>Product name *</span>

                                        <input
                                            type="text"
                                            placeholder="e.g. Fresh A2 Cow Milk"
                                            value={form.name}
                                            onChange={(event) =>
                                                handleNameChange(event.target.value)
                                            }
                                            required
                                        />
                                    </label>

                                    <label className="products-field">
                                        <span>Product slug *</span>

                                        <input
                                            type="text"
                                            placeholder="fresh-a2-cow-milk"
                                            value={form.slug}
                                            onChange={(event) =>
                                                handleSlugChange(event.target.value)
                                            }
                                            required
                                        />
                                    </label>

                                    <label className="products-field">
                                        <span>Category</span>

                                        <select
                                            value={form.categoryId}
                                            onChange={(event) =>
                                                updateField(
                                                    "categoryId",
                                                    event.target.value
                                                )
                                            }
                                        >
                                            <option value="">
                                                Select category
                                            </option>

                                            {categories.map((category) => (
                                                <option
                                                    key={category.id}
                                                    value={String(category.id)}
                                                >
                                                    {category.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="products-field full">
                                        <span>Short description</span>

                                        <textarea
                                            rows={2}
                                            placeholder="A short introduction to the product..."
                                            value={form.description}
                                            onChange={(event) =>
                                                updateField(
                                                    "description",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </label>

                                    <label className="products-field full">
                                        <span>Full description</span>

                                        <textarea
                                            rows={4}
                                            placeholder="Provide detailed product information..."
                                            value={form.longDescription}
                                            onChange={(event) =>
                                                updateField(
                                                    "longDescription",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </label>

                                </div>
                            </div>

                            {/* PRODUCT DETAILS */}
                            <div className="products-form-section">
                                <div className="products-form-section-title">
                                    <h3>Product details</h3>
                                    <span>Optional information displayed on the product page</span>
                                </div>

                                <div className="products-form-grid">
                                    <label className="products-field">
                                        <span>Energy</span>
                                        <input value={productDetails.nutrition.energy}
                                            placeholder="e.g. 265 kcal"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, nutrition: { ...p.nutrition, energy: e.target.value }
                                            }))} />
                                    </label>

                                    <label className="products-field">
                                        <span>Protein</span>
                                        <input value={productDetails.nutrition.protein}
                                            placeholder="e.g. 18 g"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, nutrition: { ...p.nutrition, protein: e.target.value }
                                            }))} />
                                    </label>

                                    <label className="products-field">
                                        <span>Fat</span>
                                        <input value={productDetails.nutrition.fat}
                                            placeholder="e.g. 20 g"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, nutrition: { ...p.nutrition, fat: e.target.value }
                                            }))} />
                                    </label>

                                    <label className="products-field">
                                        <span>Carbohydrates</span>
                                        <input value={productDetails.nutrition.carbohydrates}
                                            placeholder="e.g. 3 g"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, nutrition: { ...p.nutrition, carbohydrates: e.target.value }
                                            }))} />
                                    </label>

                                    <label className="products-field">
                                        <span>Calcium</span>
                                        <input value={productDetails.nutrition.calcium}
                                            placeholder="e.g. 450 mg"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, nutrition: { ...p.nutrition, calcium: e.target.value }
                                            }))} />
                                    </label>

                                    <label className="products-field">
                                        <span>Net quantity</span>
                                        <input value={productDetails.netQuantity}
                                            placeholder="e.g. 250 g"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, netQuantity: e.target.value
                                            }))} />
                                    </label>

                                    <label className="products-field full">
                                        <span>Ingredients (comma separated)</span>
                                        <textarea rows={2} value={productDetails.ingredients}
                                            placeholder="Enter ingredients separated by commas"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, ingredients: e.target.value
                                            }))} />
                                    </label>

                                    <label className="products-field full">
                                        <span>Allergens (comma separated)</span>
                                        <input value={productDetails.allergens}
                                            placeholder="Enter allergens separated by commas"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, allergens: e.target.value
                                            }))} />
                                    </label>

                                    <label className="products-field">
                                        <span>Shelf life</span>
                                        <input value={productDetails.shelfLife}
                                            placeholder="e.g. 5 days"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, shelfLife: e.target.value
                                            }))} />
                                    </label>

                                    <label className="products-field">
                                        <span>Dietary information</span>
                                        <input value={productDetails.dietaryInfo}
                                            placeholder="Enter dietary information"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, dietaryInfo: e.target.value
                                            }))} />
                                    </label>

                                    <label className="products-field">
                                        <span>Origin</span>
                                        <input value={productDetails.origin}
                                            placeholder="Enter product origin"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, origin: e.target.value
                                            }))} />
                                    </label>

                                    <label className="products-field full">
                                        <span>Storage instructions</span>
                                        <textarea rows={2} value={productDetails.storageInstructions}
                                            placeholder="Enter storage instructions"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, storageInstructions: e.target.value
                                            }))} />
                                    </label>

                                    <label className="products-field full">
                                        <span>Manufacturing details</span>
                                        <textarea rows={3} value={productDetails.manufacturingDetails}
                                            placeholder="Enter manufacturing and packing details"
                                            onChange={(e) => setProductDetails((p) => ({
                                                ...p, manufacturingDetails: e.target.value
                                            }))} />
                                    </label>
                                </div>
                            </div>
                            {/* PRODUCT VARIANTS */}

                            <div className="products-form-section products-variants-section">
                                <div className="products-form-section-title products-variants-heading">
                                    <div>
                                        <h3>Product sizes and variants</h3>
                                        <p>Set a separate price and stock level for each size.</p>
                                    </div>

                                    <button
                                        type="button"
                                        className="products-add-variant-button"
                                        onClick={addVariant}
                                    >
                                        <Plus size={14} />
                                        Add size
                                    </button>
                                </div>

                                {variants.length === 0 ? (
                                    <div className="products-variants-empty">
                                        <Package size={20} />
                                        <div>
                                            <strong>No size variants added</strong>
                                            <span>Leave this empty to keep using the product&apos;s existing price, unit and stock.</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="products-variants-list">
                                        {variants.map((variant, index) => (
                                            <div className={`products-variant-card ${variant.isActive ? "" : "is-inactive"}`} key={variant.id || `new-${index}`}>
                                                <div className="products-variant-card-heading">
                                                    <strong>Variant {index + 1}</strong>
                                                    <button
                                                        type="button"
                                                        className="products-remove-variant-button"
                                                        onClick={() => removeVariant(index)}
                                                        title={variant.id ? "Deactivate variant" : "Remove variant"}
                                                    >
                                                        <Trash2 size={14} />
                                                        {variant.id ? "Deactivate" : "Remove"}
                                                    </button>
                                                </div>

                                                <div className="products-form-grid products-variant-grid">
                                                    <label className="products-field">
                                                        <span>Size / label *</span>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. 250 g, 500 g, 1 kg"
                                                            value={variant.label}
                                                            onChange={(event) => updateVariantField(index, "label", event.target.value)}
                                                            required
                                                        />
                                                    </label>

                                                    <label className="products-field">
                                                        <span>SKU (optional)</span>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. PANEER-500G"
                                                            value={variant.sku}
                                                            onChange={(event) => updateVariantField(index, "sku", event.target.value)}
                                                        />
                                                    </label>

                                                    <label className="products-field">
                                                        <span>Selling price (â‚¹) *</span>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            placeholder="120"
                                                            value={variant.price}
                                                            onChange={(event) => updateVariantField(index, "price", event.target.value)}
                                                            required
                                                        />
                                                    </label>

                                                    <label className="products-field">
                                                        <span>Old price (â‚¹)</span>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            placeholder="150"
                                                            value={variant.oldPrice}
                                                            onChange={(event) => updateVariantField(index, "oldPrice", event.target.value)}
                                                        />
                                                    </label>

                                                    <label className="products-field">
                                                        <span>Stock quantity *</span>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="1"
                                                            value={variant.stockQuantity}
                                                            onChange={(event) => updateVariantField(index, "stockQuantity", event.target.value)}
                                                            required
                                                        />
                                                    </label>

                                                    <label className="products-field">
                                                        <span>Sort order</span>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="1"
                                                            value={variant.sortOrder}
                                                            onChange={(event) => updateVariantField(index, "sortOrder", event.target.value)}
                                                        />
                                                    </label>
                                                </div>

                                                <label className="products-variant-active-toggle">
                                                    <input
                                                        type="checkbox"
                                                        checked={variant.isActive}
                                                        onChange={(event) => updateVariantField(index, "isActive", event.target.checked)}
                                                    />
                                                    <span>Available for customers</span>
                                                </label>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* PRODUCT VISIBILITY */}

                            <div className="products-form-section">

                                <div className="products-form-section-title">
                                    <h3>Product settings</h3>
                                </div>

                                <label className="products-check-row">
                                    <input
                                        type="checkbox"
                                        checked={form.isActive}
                                        onChange={(event) =>
                                            updateField(
                                                "isActive",
                                                event.target.checked
                                            )
                                        }
                                    />

                                    <span className="products-custom-check">
                                        <Check size={12} />
                                    </span>

                                    <span>
                                        <strong>Active product</strong>
                                        <small>
                                            Make this product available in the customer store.
                                        </small>
                                    </span>
                                </label>

                                <label className="products-check-row">
                                    <input
                                        type="checkbox"
                                        checked={form.featured}
                                        onChange={(event) =>
                                            updateField(
                                                "featured",
                                                event.target.checked
                                            )
                                        }
                                    />

                                    <span className="products-custom-check">
                                        <Check size={12} />
                                    </span>

                                    <span>
                                        <strong>Featured product</strong>
                                        <small>
                                            Mark this product as featured in the catalogue.
                                        </small>
                                    </span>
                                </label>

                                <label className="products-check-row">
                                    <input
                                        type="checkbox"
                                        checked={form.isNewArrival}
                                        onChange={(event) =>
                                            updateField(
                                                "isNewArrival",
                                                event.target.checked
                                            )
                                        }
                                    />

                                    <span className="products-custom-check">
                                        <Check size={12} />
                                    </span>

                                    <span>
                                        <strong>New Arrival</strong>
                                        <small>
                                            Display this product in the New Arrivals section on the customer homepage.
                                        </small>
                                    </span>
                                </label>

                                <label className="products-check-row">
                                    <input
                                        type="checkbox"
                                        checked={form.isBestSeller}
                                        onChange={(event) =>
                                            updateField(
                                                "isBestSeller",
                                                event.target.checked
                                            )
                                        }
                                    />

                                    <span className="products-custom-check">
                                        <Check size={12} />
                                    </span>

                                    <span>
                                        <strong>Best Seller</strong>
                                        <small>
                                            Display this product in the Best Sellers section on the customer homepage.
                                        </small>
                                    </span>
                                </label>

                            </div>

                            {/* FOOTER */}

                            <div className="products-modal-footer">

                                <button
                                    type="button"
                                    className="products-cancel-button"
                                    onClick={() => setModalOpen(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="products-save-button"
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <LoaderCircle
                                                size={16}
                                                className="spin"
                                            />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Check size={16} />
                                            {editingProduct
                                                ? "Save changes"
                                                : "Create product"}
                                        </>
                                    )}
                                </button>

                            </div>

                        </form>

                    </section>
                </div>
            )}

            {/* =================================================
          VIEW PRODUCT MODAL
      ================================================= */}

            {viewProduct && (
                <div
                    className="products-modal-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setViewProduct(null);
                        }
                    }}
                >

                    <section className="products-view-modal">

                        <div className="products-modal-header">
                            <div>
                                <span className="eyebrow">
                                    PRODUCT DETAILS
                                </span>
                                <h2>{viewProduct.name}</h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setViewProduct(null)}
                                aria-label="Close details"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {getProductImage(viewProduct) && (
                            <div className="products-view-image">
                                <img
                                    src={getProductImage(viewProduct)}
                                    alt={viewProduct.name}
                                />
                            </div>
                        )}

                        <div className="products-view-details">

                            <div>
                                <span>Category</span>
                                <strong>{getCategoryName(viewProduct)}</strong>
                            </div>

                            <div>
                                <span>Price</span>
                                <strong>{money(viewProduct.price)}</strong>
                            </div>

                            <div>
                                <span>Old price</span>
                                <strong>
                                    {viewProduct.old_price != null
                                        ? money(viewProduct.old_price)
                                        : "â€”"}
                                </strong>
                            </div>

                            <div>
                                <span>Unit</span>
                                <strong>{viewProduct.unit || "â€”"}</strong>
                            </div>

                            <div>
                                <span>Stock</span>
                                <strong>
                                    {Number(viewProduct.stock_quantity ?? 0)} units
                                </strong>
                            </div>

                            <div>
                                <span>Status</span>
                                <strong>
                                    {viewProduct.is_active
                                        ? "Active"
                                        : "Inactive"}
                                </strong>
                            </div>

                            {(viewProduct.product_variants || []).length > 0 && (
                                <div className="full products-view-variants">
                                    <span>Product variants</span>
                                    <div className="products-view-variant-list">
                                        {viewProduct.product_variants
                                            .slice()
                                            .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
                                            .map((variant) => (
                                                <div className="products-view-variant-row" key={variant.id}>
                                                    <div>
                                                        <strong>{variant.label}</strong>
                                                        <small>{variant.sku || "No SKU"}</small>
                                                    </div>
                                                    <strong>{money(variant.price)}</strong>
                                                    <span>{Number(variant.stock_quantity ?? 0)} in stock</span>
                                                    <em className={variant.is_active ? "active" : "inactive"}>
                                                        {variant.is_active ? "Active" : "Inactive"}
                                                    </em>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}

                            <div className="full">
                                <span>Short description</span>
                                <p>
                                    {viewProduct.description || "No description provided."}
                                </p>
                            </div>

                            <div className="full">
                                <span>Full description</span>
                                <p>
                                    {viewProduct.long_description ||
                                        "No detailed description provided."}
                                </p>
                            </div>

                        </div>

                        <div className="products-modal-footer">
                            <button
                                type="button"
                                className="products-cancel-button"
                                onClick={() => setViewProduct(null)}
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                className="products-save-button"
                                onClick={() => {
                                    const product = viewProduct;
                                    setViewProduct(null);
                                    openEditModal(product);
                                }}
                            >
                                <Pencil size={15} />
                                Edit product
                            </button>
                        </div>

                    </section>
                </div>
            )}

        </div>
    );
}
