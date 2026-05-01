import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Slide,
} from "@mui/material";
import {
  Edit,
  Delete,
  CloudUpload,
  AddCircle,
  RemoveCircle,
  Link as LinkIcon,
  Search,
} from "@mui/icons-material";
import * as XLSX from "xlsx";
import API_URL from "../../config/api";
import "./css/AdminProducts.css";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const BG_FOOD_ICONS = [
  "🍕",
  "🍔",
  "🌮",
  "🧀",
  "🍜",
  "🥗",
  "🍟",
  "🧆",
  "🍱",
  "🫓",
];

const CRUST_OPTIONS = [
  { name: "thin", displayName: "Thin Crust", defaultPrice: 0 },
  { name: "thick", displayName: "Thick Crust", defaultPrice: 0 },
  { name: "cheese-burst", displayName: "Cheese Burst", defaultPrice: 40 },
];

const DEFAULT_FORM = {
  name: "",
  price: "",
  category: "",
  image: "",
  description: "",
  hasSizes: false,
  sizes: [
    { name: "small", price: 0 },
    { name: "medium", price: 0 },
    { name: "large", price: 0 },
  ],
  hasCrusts: false,
  crusts: CRUST_OPTIONS.map((c) => ({ name: c.name, price: c.defaultPrice })),
  hasToppings: false,
  availableToppings: [],
  maxToppings: 5,
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [allToppings, setAllToppings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [importDialog, setImportDialog] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importPreview, setImportPreview] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageTab, setImageTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchToppings();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setProducts(data.data);
      else setError(data.message || "Failed to fetch products");
    } catch {
      setError("Error fetching products");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setCategories(data.data);
    } catch {
      console.error("Error fetching categories");
    }
  };

  const fetchToppings = async () => {
    try {
      const res = await fetch(`${API_URL}/toppings/admin/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setAllToppings(data.data);
    } catch {
      console.error("Error fetching toppings");
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    const matchQ =
      !q ||
      p.name?.toLowerCase().includes(q) ||
      p.category?.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.price?.toString().includes(q);
    const matchCat =
      filterCat === "all" ||
      p.category?._id === filterCat ||
      p.category === filterCat;
    return matchQ && matchCat;
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/jpg", "image/webp"].includes(
        file.type,
      )
    ) {
      setError("Only JPG, PNG, WEBP allowed");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be under 2MB");
      return;
    }
    setUploadingImage(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const res = await fetch(`${API_URL}/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (data.success) {
        setFormData((f) => ({ ...f, image: data.imageUrl }));
        setError("");
      } else setError(data.message || "Upload failed");
    } catch {
      setError("Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSizeChange = (i, field, val) => {
    const s = [...formData.sizes];
    s[i][field] = field === "price" ? parseFloat(val) : val;
    setFormData((f) => ({ ...f, sizes: s }));
  };

  const addSize = () =>
    setFormData((f) => ({ ...f, sizes: [...f.sizes, { name: "", price: 0 }] }));

  const removeSize = (i) =>
    setFormData((f) => ({
      ...f,
      sizes: f.sizes.filter((_, idx) => idx !== i),
    }));

  const toggleCrust = (crustOption) => {
    const exists = formData.crusts.find((c) => c.name === crustOption.name);
    if (exists) {
      setFormData((f) => ({
        ...f,
        crusts: f.crusts.filter((c) => c.name !== crustOption.name),
      }));
    } else {
      setFormData((f) => ({
        ...f,
        crusts: [
          ...f.crusts,
          { name: crustOption.name, price: crustOption.defaultPrice },
        ],
      }));
    }
  };

  const updateCrustPrice = (crustName, price) => {
    setFormData((f) => ({
      ...f,
      crusts: f.crusts.map((c) =>
        c.name === crustName ? { ...c, price: parseFloat(price) || 0 } : c,
      ),
    }));
  };

  const toggleTopping = (toppingId) => {
    setFormData((f) => ({
      ...f,
      availableToppings: f.availableToppings.includes(toppingId)
        ? f.availableToppings.filter((id) => id !== toppingId)
        : [...f.availableToppings, toppingId],
    }));
  };

  // ✅ FIXED: Correct API endpoints for save
  const handleSave = async () => {
    if (!formData.name || !formData.price || !formData.category) {
      setError("Name, Price and Category are required");
      return;
    }
    setSaving(true);
    try {
      // ✅ CRITICAL FIX: Use correct endpoints
      // For create: POST /api/products
      // For update: PUT /api/products/:id
      const url = editingProduct
        ? `${API_URL}/products/${editingProduct._id}`
        : `${API_URL}/products`;
      const method = editingProduct ? "PUT" : "POST";

      let sizesData = [];
      if (formData.hasSizes) {
        sizesData = formData.sizes.filter(
          (s) => s.name && s.name.trim() !== "" && s.price > 0,
        );
      }

      let crustsData = [];
      if (formData.hasCrusts) {
        crustsData = formData.crusts.map((c) => ({
          name: c.name,
          price: c.price || 0,
        }));
      }

      const hasToppingsValue = formData.hasToppings;
      let availableToppingsData = [];
      if (hasToppingsValue && formData.availableToppings.length > 0) {
        availableToppingsData = formData.availableToppings
          .map((id) => (typeof id === "string" ? id : id?._id))
          .filter(Boolean);
      }

      const body = {
        name: formData.name,
        price: parseFloat(formData.price),
        category: formData.category,
        image: formData.image || "",
        description: formData.description || "",
        hasSizes: formData.hasSizes,
        sizes: sizesData,
        hasCrusts: formData.hasCrusts,
        crusts: crustsData,
        hasToppings: hasToppingsValue,
        availableToppings: availableToppingsData,
        maxToppings: formData.maxToppings || 5,
      };

      console.log("=== SAVING PRODUCT ===");
      console.log("URL:", url);
      console.log("Method:", method);
      console.log("hasToppings:", hasToppingsValue);
      console.log("availableToppings:", availableToppingsData);

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        await fetchProducts();
        setOpenDialog(false);
        resetForm();
        setError("");
        alert(
          editingProduct
            ? "Product updated successfully!"
            : "Product created successfully!",
        );
      } else {
        setError(data.message || "Error saving product");
      }
    } catch (err) {
      console.error("Save error:", err);
      setError("Error saving product: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchProducts();
        setDeleteConfirm(null);
      } else setError(data.message || "Error deleting product");
    } catch {
      setError("Error deleting product");
    }
  };

  const resetForm = () => {
    setFormData({
      ...DEFAULT_FORM,
      crusts: CRUST_OPTIONS.map((c) => ({
        name: c.name,
        price: c.defaultPrice,
      })),
      availableToppings: [],
      hasToppings: false,
    });
    setEditingProduct(null);
    setImageTab(0);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    let crustsData = [];
    if (product.crusts && product.crusts.length > 0) {
      crustsData = product.crusts.map((c) => {
        if (typeof c === "string") {
          const defaultCrust = CRUST_OPTIONS.find((opt) => opt.name === c);
          return { name: c, price: defaultCrust?.defaultPrice || 0 };
        }
        return { name: c.name, price: c.price || 0 };
      });
    } else {
      crustsData = CRUST_OPTIONS.map((c) => ({
        name: c.name,
        price: c.defaultPrice,
      }));
    }

    let availableToppingsIds = [];
    if (product.availableToppings && product.availableToppings.length > 0) {
      availableToppingsIds = product.availableToppings.map((t) => t._id || t);
    }

    setFormData({
      ...product,
      category: product.category?._id || product.category,
      crusts: crustsData,
      availableToppings: availableToppingsIds,
      hasToppings: product.hasToppings || false,
      maxToppings: product.maxToppings || 5,
    });
    setOpenDialog(true);
    setError("");
  };

  const handleExcelImport = async () => {
    if (!importFile) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      setImportPreview(rows);
      let ok = 0,
        fail = 0;
      for (const row of rows) {
        try {
          let sizes = [];
          try {
            sizes =
              typeof row.sizes === "string"
                ? JSON.parse(row.sizes)
                : row.sizes || [];
          } catch {}

          let crusts = [];
          if (row.crusts) {
            if (typeof row.crusts === "string") {
              const crustNames = row.crusts.split(",");
              crusts = crustNames.map((name) => {
                const defaultCrust = CRUST_OPTIONS.find(
                  (c) => c.name === name.trim(),
                );
                return {
                  name: name.trim(),
                  price: defaultCrust?.defaultPrice || 0,
                };
              });
            } else if (Array.isArray(row.crusts)) {
              crusts = row.crusts;
            }
          }

          let availableToppings = row.toppings
            ? typeof row.toppings === "string"
              ? row.toppings.split(",").map((t) => t.trim())
              : row.toppings
            : [];

          const response = await fetch(`${API_URL}/products`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: row.name,
              price: parseFloat(row.price),
              category: row.categoryId || row.category,
              image: row.image || "",
              description: row.description || "",
              hasSizes: row.hasSizes === "yes" || row.hasSizes === true,
              sizes,
              hasCrusts: row.hasCrusts === "yes" || row.hasCrusts === true,
              crusts,
              hasToppings:
                row.hasToppings === "yes" || row.hasToppings === true,
              availableToppings,
              maxToppings: row.maxToppings || 5,
            }),
          });
          if (response.ok) ok++;
          else fail++;
        } catch (err) {
          console.error("Import error:", err);
          fail++;
        }
      }
      fetchProducts();
      setImportDialog(false);
      setImportFile(null);
      setImportPreview([]);
      alert(`Import done! ${ok} added, ${fail} failed.`);
    };
    reader.readAsArrayBuffer(importFile);
  };

  const downloadSampleExcel = () => {
    const ws = XLSX.utils.json_to_sheet([
      {
        name: "Margherita Pizza",
        price: 299,
        categoryId: "CATEGORY_ID_HERE",
        description: "Classic cheese pizza with mozzarella and tomato sauce",
        image: "https://example.com/margherita.jpg",
        hasSizes: "yes",
        sizes:
          '[{"name":"small","price":199},{"name":"medium","price":299},{"name":"large","price":399}]',
        hasCrusts: "yes",
        crusts: "thin,thick,cheese-burst",
        hasToppings: "yes",
        toppings: "capsicum,onion,tomato",
        maxToppings: 5,
      },
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Products");
    XLSX.writeFile(wb, "sample_products_with_toppings.xlsx");
  };

  const withSizes = products.filter((p) => p.hasSizes).length;
  const withCrusts = products.filter((p) => p.hasCrusts).length;
  const withToppings = products.filter(
    (p) => p.hasToppings && p.availableToppings?.length > 0,
  ).length;
  const avgRating = products.length
    ? (
        products.reduce((s, p) => s + (p.averageRating || 0), 0) /
        products.length
      ).toFixed(1)
    : "0.0";

  if (loading) {
    return (
      <div className="ap-loading">
        {BG_FOOD_ICONS.map((ic, i) => (
          <span key={i} className="ap-bg-icon" style={{ "--i": i }}>
            {ic}
          </span>
        ))}
        <span className="ap-loading-emoji">🍕</span>
        <CircularProgress sx={{ color: "var(--deep-red)" }} />
        <span className="ap-loading-text">Loading products…</span>
      </div>
    );
  }

  return (
    <div className="ap-root">
      {BG_FOOD_ICONS.map((ic, i) => (
        <span key={i} className="ap-bg-icon" style={{ "--i": i }}>
          {ic}
        </span>
      ))}

      <div className="ap-container">
        <div className="ap-header">
          <div>
            <h1 className="ap-title">🍕 Product Management</h1>
            <p className="ap-subtitle">
              Manage your menu, sizes, crusts, toppings and items
            </p>
          </div>
          <div className="ap-header-actions">
            <button
              className="ap-btn-outline"
              onClick={() => setImportDialog(true)}
            >
              <CloudUpload /> Import Excel
            </button>
            <button
              className="ap-btn-primary"
              onClick={() => {
                resetForm();
                setOpenDialog(true);
                setError("");
              }}
            >
              + Add Product
            </button>
          </div>
        </div>

        <div className="ap-stats">
          <div className="ap-stat">
            <span className="ap-stat-icon">📦</span>
            <div>
              <p className="ap-stat-num">{products.length}</p>
              <p className="ap-stat-lbl">Total</p>
            </div>
          </div>
          <div className="ap-stat">
            <span className="ap-stat-icon">📐</span>
            <div>
              <p className="ap-stat-num">{withSizes}</p>
              <p className="ap-stat-lbl">With Sizes</p>
            </div>
          </div>
          <div className="ap-stat">
            <span className="ap-stat-icon">🥖</span>
            <div>
              <p className="ap-stat-num">{withCrusts}</p>
              <p className="ap-stat-lbl">With Crusts</p>
            </div>
          </div>
          <div className="ap-stat">
            <span className="ap-stat-icon">🧀</span>
            <div>
              <p className="ap-stat-num">{withToppings}</p>
              <p className="ap-stat-lbl">With Toppings</p>
            </div>
          </div>
          <div className="ap-stat">
            <span className="ap-stat-icon">⭐</span>
            <div>
              <p className="ap-stat-num">{avgRating}</p>
              <p className="ap-stat-lbl">Avg Rating</p>
            </div>
          </div>
        </div>

        <div className="ap-toolbar">
          <div className="ap-search-wrap">
            <Search className="ap-search-icon" />
            <input
              className="ap-search"
              placeholder="Search by name, category, description…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="ap-search-clear"
                onClick={() => setSearchQuery("")}
              >
                ✕
              </button>
            )}
          </div>
          <div className="ap-cat-tabs">
            <button
              className={`ap-cat-tab${filterCat === "all" ? " ap-cat-active" : ""}`}
              onClick={() => setFilterCat("all")}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                className={`ap-cat-tab${filterCat === c._id ? " ap-cat-active" : ""}`}
                onClick={() => setFilterCat(c._id)}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {searchQuery && (
          <p className="ap-search-info">
            Found <strong>{filteredProducts.length}</strong> of{" "}
            {products.length} products
          </p>
        )}

        {error && (
          <div className="ap-alert ap-alert-error">
            ⚠️ {error}
            <button onClick={() => setError("")}>✕</button>
          </div>
        )}

        {filteredProducts.length === 0 && !error && (
          <div className="ap-empty">
            <span className="ap-empty-icon">🍕</span>
            <p>
              {searchQuery
                ? `No products matching "${searchQuery}"`
                : "No products yet. Click Add Product to get started."}
            </p>
          </div>
        )}

        <div className="ap-cards">
          {filteredProducts.map((product, idx) => (
            <div
              key={product._id}
              className="ap-card"
              style={{ "--delay": `${idx * 0.04}s` }}
            >
              <div className="ap-card-img-wrap">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="ap-card-img"
                  />
                ) : (
                  <div className="ap-card-img-placeholder">🍕</div>
                )}
                {product.category?.name && (
                  <span className="ap-cat-badge">{product.category.name}</span>
                )}
              </div>

              <div className="ap-card-body">
                <p className="ap-product-name">{product.name}</p>
                {product.description && (
                  <p className="ap-product-desc">
                    {product.description.substring(0, 60)}
                    {product.description.length > 60 ? "…" : ""}
                  </p>
                )}

                <div className="ap-card-meta">
                  <span className="ap-price">₹{product.price}</span>
                  <span className="ap-rating">
                    ⭐ {product.averageRating?.toFixed(1) || "0.0"}{" "}
                    <span className="ap-rating-count">
                      ({product.totalReviews || 0})
                    </span>
                  </span>
                </div>

                {product.hasSizes && product.sizes?.length > 0 && (
                  <div className="ap-chips-row">
                    {product.sizes.map((s) => (
                      <span key={s.name} className="ap-chip ap-chip-size">
                        {s.name}: ₹{s.price}
                      </span>
                    ))}
                  </div>
                )}

                {product.hasCrusts && product.crusts?.length > 0 && (
                  <div className="ap-chips-row">
                    {product.crusts.map((c) => (
                      <span key={c.name} className="ap-chip ap-chip-crust">
                        {c.name}: ₹{c.price}
                      </span>
                    ))}
                  </div>
                )}

                {product.hasToppings &&
                  product.availableToppings?.length > 0 && (
                    <div className="ap-chips-row">
                      <span className="ap-chip ap-chip-toppings">
                        🧀 {product.availableToppings.length} toppings (max{" "}
                        {product.maxToppings})
                      </span>
                    </div>
                  )}
              </div>

              <div className="ap-card-actions">
                <button
                  className="ap-action-btn ap-edit-btn"
                  onClick={() => openEdit(product)}
                >
                  <Edit /> Edit
                </button>
                <button
                  className="ap-action-btn ap-delete-btn"
                  onClick={() => setDeleteConfirm(product)}
                >
                  <Delete /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {products.length > 0 && (
          <p className="ap-count-label">
            Showing {filteredProducts.length} of {products.length} products
            {searchQuery && (
              <button
                className="ap-clear-link"
                onClick={() => setSearchQuery("")}
              >
                Clear search
              </button>
            )}
          </p>
        )}
      </div>

      {/* Add / Edit Product Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        TransitionComponent={Transition}
        maxWidth="md"
        fullWidth
        PaperProps={{ className: "ap-dialog-paper" }}
      >
        <DialogTitle className="ap-dialog-title">
          {editingProduct ? "✏️ Edit Product" : "➕ Add New Product"}
          <button
            className="ap-dialog-close"
            onClick={() => setOpenDialog(false)}
          >
            ✕
          </button>
        </DialogTitle>
        <DialogContent className="ap-dialog-content">
          {error && (
            <div
              className="ap-alert ap-alert-error"
              style={{ marginBottom: 14 }}
            >
              ⚠️ {error}
              <button onClick={() => setError("")}>✕</button>
            </div>
          )}

          <div className="ap-form">
            <p className="ap-form-section">Basic Information</p>
            <div className="ap-form-row">
              <div className="ap-field">
                <label className="ap-label">Product Name *</label>
                <input
                  className="ap-input"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="e.g. Margherita Pizza"
                />
              </div>
              <div className="ap-field">
                <label className="ap-label">Base Price (₹) *</label>
                <input
                  className="ap-input"
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, price: e.target.value }))
                  }
                  placeholder="299"
                />
              </div>
            </div>
            <div className="ap-field">
              <label className="ap-label">Category *</label>
              <select
                className="ap-input ap-select"
                value={formData.category}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, category: e.target.value }))
                }
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="ap-field">
              <label className="ap-label">Description</label>
              <textarea
                className="ap-input ap-textarea"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Describe the product…"
              />
            </div>

            <p className="ap-form-section">Product Image</p>
            <div className="ap-image-tabs">
              <button
                className={`ap-img-tab${imageTab === 0 ? " ap-img-tab-active" : ""}`}
                onClick={() => setImageTab(0)}
              >
                <LinkIcon /> URL
              </button>
              <button
                className={`ap-img-tab${imageTab === 1 ? " ap-img-tab-active" : ""}`}
                onClick={() => setImageTab(1)}
              >
                <CloudUpload /> Upload
              </button>
            </div>
            {imageTab === 0 ? (
              <input
                className="ap-input"
                value={formData.image}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, image: e.target.value }))
                }
                placeholder="https://example.com/image.jpg"
              />
            ) : (
              <div className="ap-upload-area">
                <label className="ap-upload-btn">
                  <CloudUpload />
                  {uploadingImage ? "Uploading…" : "Choose Image"}
                  <input
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/jpg,image/webp"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                  />
                </label>
                <p className="ap-upload-hint">JPG, PNG, WEBP · Max 2MB</p>
              </div>
            )}
            {formData.image && (
              <div className="ap-img-preview-wrap">
                <p className="ap-upload-hint">Preview:</p>
                <img
                  src={formData.image}
                  alt="preview"
                  className="ap-img-preview"
                />
              </div>
            )}

            {/* Sizes */}
            <div className="ap-toggle-section">
              <div className="ap-toggle-header">
                <p className="ap-form-section" style={{ margin: 0 }}>
                  Size Options
                </p>
                <label className="ap-switch">
                  <input
                    type="checkbox"
                    checked={formData.hasSizes}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, hasSizes: e.target.checked }))
                    }
                  />
                  <span className="ap-switch-thumb" />
                </label>
              </div>
              {formData.hasSizes && (
                <div className="ap-sizes">
                  {formData.sizes.map((size, i) => (
                    <div key={i} className="ap-size-row">
                      <input
                        className="ap-input ap-size-input"
                        value={size.name}
                        onChange={(e) =>
                          handleSizeChange(i, "name", e.target.value)
                        }
                        placeholder="size name"
                      />
                      <input
                        className="ap-input ap-size-input"
                        type="number"
                        value={size.price}
                        onChange={(e) =>
                          handleSizeChange(i, "price", e.target.value)
                        }
                        placeholder="Price ₹"
                      />
                      <button
                        className="ap-size-remove"
                        onClick={() => removeSize(i)}
                      >
                        <RemoveCircle />
                      </button>
                    </div>
                  ))}
                  <button className="ap-size-add" onClick={addSize}>
                    <AddCircle /> Add Size
                  </button>
                </div>
              )}
            </div>

            {/* Crusts */}
            <div className="ap-toggle-section">
              <div className="ap-toggle-header">
                <p className="ap-form-section" style={{ margin: 0 }}>
                  Crust Options
                </p>
                <label className="ap-switch">
                  <input
                    type="checkbox"
                    checked={formData.hasCrusts}
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        hasCrusts: e.target.checked,
                      }))
                    }
                  />
                  <span className="ap-switch-thumb" />
                </label>
              </div>
              {formData.hasCrusts && (
                <div className="ap-crusts-container">
                  {CRUST_OPTIONS.map((crustOption) => {
                    const selectedCrust = formData.crusts.find(
                      (c) => c.name === crustOption.name,
                    );
                    return (
                      <div key={crustOption.name} className="ap-crust-item">
                        <button
                          className={`ap-crust-chip ${selectedCrust ? "ap-crust-active" : ""}`}
                          onClick={() => toggleCrust(crustOption)}
                          type="button"
                        >
                          {crustOption.displayName}
                        </button>
                        {selectedCrust && (
                          <div className="ap-crust-price-input">
                            <label className="ap-label-small">
                              Extra Price (₹)
                            </label>
                            <input
                              className="ap-input-small"
                              type="number"
                              value={selectedCrust.price}
                              onChange={(e) =>
                                updateCrustPrice(
                                  crustOption.name,
                                  e.target.value,
                                )
                              }
                              placeholder="Extra price"
                              min="0"
                              step="5"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Toppings */}
            <div className="ap-toggle-section">
              <div className="ap-toggle-header">
                <p className="ap-form-section" style={{ margin: 0 }}>
                  Toppings Options
                </p>
                <label className="ap-switch">
                  <input
                    type="checkbox"
                    checked={formData.hasToppings}
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        hasToppings: e.target.checked,
                      }))
                    }
                  />
                  <span className="ap-switch-thumb" />
                </label>
              </div>
              {formData.hasToppings && (
                <>
                  <div className="ap-field">
                    <label className="ap-label">Max Toppings per Pizza</label>
                    <input
                      className="ap-input"
                      type="number"
                      value={formData.maxToppings}
                      onChange={(e) =>
                        setFormData((f) => ({
                          ...f,
                          maxToppings: parseInt(e.target.value) || 5,
                        }))
                      }
                      min="1"
                      max="10"
                    />
                  </div>
                  <div className="ap-toppings-grid">
                    <p
                      className="ap-form-section"
                      style={{ fontSize: "13px", marginTop: "8px" }}
                    >
                      Select Available Toppings:
                    </p>
                    <div className="ap-toppings-list">
                      {allToppings.map((topping) => (
                        <button
                          key={topping._id}
                          className={`ap-topping-chip${formData.availableToppings.includes(topping._id) ? " ap-topping-active" : ""}`}
                          onClick={() => toggleTopping(topping._id.toString())}
                          type="button"
                        >
                          {topping.displayName || topping.name} (+₹
                          {topping.price})
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </DialogContent>
        <DialogActions className="ap-dialog-actions">
          <button
            className="ap-dlg-btn ap-dlg-cancel"
            onClick={() => setOpenDialog(false)}
          >
            Cancel
          </button>
          <button
            className="ap-dlg-btn ap-dlg-save"
            onClick={handleSave}
            disabled={
              saving || !formData.name || !formData.price || !formData.category
            }
          >
            {saving ? (
              <CircularProgress size={16} sx={{ color: "#fff" }} />
            ) : editingProduct ? (
              "Update Product"
            ) : (
              "Create Product"
            )}
          </button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        TransitionComponent={Transition}
        maxWidth="xs"
        fullWidth
        PaperProps={{ className: "ap-dialog-paper" }}
      >
        <DialogTitle className="ap-dialog-title">🗑️ Delete Product</DialogTitle>
        <DialogContent className="ap-dialog-content">
          <div className="ap-dialog-icon">⚠️</div>
          <p className="ap-dialog-msg">
            Are you sure you want to delete{" "}
            <strong>{deleteConfirm?.name}</strong>? This cannot be undone.
          </p>
        </DialogContent>
        <DialogActions className="ap-dialog-actions">
          <button
            className="ap-dlg-btn ap-dlg-cancel"
            onClick={() => setDeleteConfirm(null)}
          >
            Cancel
          </button>
          <button
            className="ap-dlg-btn ap-dlg-danger"
            onClick={() => handleDelete(deleteConfirm._id)}
          >
            Delete
          </button>
        </DialogActions>
      </Dialog>

      {/* Excel Import Dialog */}
      <Dialog
        open={importDialog}
        onClose={() => setImportDialog(false)}
        TransitionComponent={Transition}
        maxWidth="sm"
        fullWidth
        PaperProps={{ className: "ap-dialog-paper" }}
      >
        <DialogTitle className="ap-dialog-title">
          📊 Import from Excel
          <button
            className="ap-dialog-close"
            onClick={() => setImportDialog(false)}
          >
            ✕
          </button>
        </DialogTitle>
        <DialogContent className="ap-dialog-content">
          <div className="ap-alert ap-alert-info" style={{ marginBottom: 16 }}>
            <strong>Excel Columns:</strong> name, price, categoryId,
            description, image, hasSizes, sizes, hasCrusts, crusts, hasToppings,
            toppings, maxToppings
          </div>
          <div className="ap-import-actions">
            <button className="ap-btn-outline" onClick={downloadSampleExcel}>
              ⬇ Download Sample Excel
            </button>
            <label className="ap-btn-outline ap-file-label">
              📂 Select Excel File
              <input
                type="file"
                hidden
                accept=".xlsx,.xls"
                onChange={(e) => setImportFile(e.target.files[0])}
              />
            </label>
          </div>
          {importFile && (
            <div className="ap-file-chip">
              📄 {importFile.name}
              <button onClick={() => setImportFile(null)}>✕</button>
            </div>
          )}
          {importPreview.length > 0 && (
            <div className="ap-alert ap-alert-info" style={{ marginTop: 12 }}>
              Found <strong>{importPreview.length}</strong> records ready to
              import
            </div>
          )}
        </DialogContent>
        <DialogActions className="ap-dialog-actions">
          <button
            className="ap-dlg-btn ap-dlg-cancel"
            onClick={() => setImportDialog(false)}
          >
            Cancel
          </button>
          <button
            className="ap-dlg-btn ap-dlg-save"
            onClick={handleExcelImport}
            disabled={!importFile}
          >
            Import Products
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AdminProducts;
