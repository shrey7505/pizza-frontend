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
  Person,
  LocalShipping,
  AdminPanelSettings,
  Search,
} from "@mui/icons-material";
import API_URL from "../../config/api";
import "./css/AdminUsers.css";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const BG_FOOD_ICONS = ["👤", "🧑‍🍳", "🚴", "📦", "🛵", "👥", "🍕", "🚚", "⭐", "🔑"];

const ROLE_META = {
  admin:        { label: "Admin",        icon: "🛡️", cls: "role-admin"    },
  delivery_boy: { label: "Delivery Boy", icon: "🚴", cls: "role-delivery" },
  user:         { label: "Customer",     icon: "👤", cls: "role-user"     },
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null); // user to delete
  const [savingEdit, setSavingEdit] = useState(false);

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", role: "user",
    isAvailable: true, vehicleType: "bike", vehicleNumber: "",
  });

  const token = localStorage.getItem("token");

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setUsers(data.data);
      else setError(data.message || "Failed to fetch users");
    } catch {
      setError("Error fetching users");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  const handleSave = async () => {
    setSavingEdit(true);
    try {
      const res = await fetch(`${API_URL}/admin/users/${editingUser._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) { fetchUsers(); setOpenDialog(false); }
      else setError("Error saving user");
    } catch {
      setError("Error saving user");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role: newRole }),
      });
      fetchUsers();
    } catch {
      setError("Error updating role");
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API_URL}/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
      setDeleteConfirm(null);
    } catch {
      setError("Error deleting user");
    }
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name || "", email: user.email || "", phone: user.phone || "",
      role: user.role || "user", isAvailable: user.isAvailable ?? true,
      vehicleType: user.vehicleType || "bike", vehicleNumber: user.vehicleNumber || "",
    });
    setOpenDialog(true);
  };

  // Stats
  const adminCount    = users.filter((u) => u.role === "admin").length;
  const deliveryCount = users.filter((u) => u.role === "delivery_boy").length;
  const customerCount = users.filter((u) => u.role === "user").length;
  const activeCount   = users.filter((u) => u.isAvailable !== false).length;

  if (loading) {
    return (
      <div className="au-loading">
        {BG_FOOD_ICONS.map((ic, i) => (
          <span key={i} className="au-bg-icon" style={{ "--i": i }}>{ic}</span>
        ))}
        <span className="au-loading-emoji">👥</span>
        <CircularProgress sx={{ color: "var(--deep-red)" }} />
        <span className="au-loading-text">Loading users…</span>
      </div>
    );
  }

  return (
    <div className="au-root">
      {BG_FOOD_ICONS.map((ic, i) => (
        <span key={i} className="au-bg-icon" style={{ "--i": i }}>{ic}</span>
      ))}

      <div className="au-container">
        {/* ── Header ── */}
        <div className="au-header">
          <div>
            <h1 className="au-title">👥 User Management</h1>
            <p className="au-subtitle">Manage customers, delivery boys, and admins</p>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="au-stats">
          <div className="au-stat">
            <span className="au-stat-icon">📋</span>
            <div><p className="au-stat-num">{users.length}</p><p className="au-stat-lbl">Total Users</p></div>
          </div>
          <div className="au-stat">
            <span className="au-stat-icon">👤</span>
            <div><p className="au-stat-num">{customerCount}</p><p className="au-stat-lbl">Customers</p></div>
          </div>
          <div className="au-stat">
            <span className="au-stat-icon">🚴</span>
            <div><p className="au-stat-num">{deliveryCount}</p><p className="au-stat-lbl">Delivery</p></div>
          </div>
          <div className="au-stat">
            <span className="au-stat-icon">🛡️</span>
            <div><p className="au-stat-num">{adminCount}</p><p className="au-stat-lbl">Admins</p></div>
          </div>
        </div>

        {/* ── Search ── */}
        <div className="au-search-wrap">
          <Search className="au-search-icon" />
          <input
            className="au-search"
            placeholder="Search by name, email, phone or role…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="au-search-clear" onClick={() => setSearchQuery("")}>✕</button>
          )}
        </div>
        {searchQuery && (
          <p className="au-search-info">
            Found <strong>{filteredUsers.length}</strong> of {users.length} users matching "<em>{searchQuery}</em>"
          </p>
        )}

        {/* ── Error ── */}
        {error && (
          <div className="au-alert au-alert-error">
            ⚠️ {error}
            <button onClick={() => setError("")}>✕</button>
          </div>
        )}

        {/* ── Empty ── */}
        {filteredUsers.length === 0 && !error && (
          <div className="au-empty">
            <span className="au-empty-icon">👤</span>
            <p>{searchQuery ? `No users matching "${searchQuery}"` : "No users found."}</p>
          </div>
        )}

        {/* ── User Cards ── */}
        <div className="au-cards">
          {filteredUsers.map((user, idx) => {
            const role = ROLE_META[user.role] || ROLE_META.user;
            return (
              <div
                key={user._id}
                className="au-card"
                style={{ "--delay": `${idx * 0.04}s` }}
              >
                {/* Avatar + Name */}
                <div className="au-card-top">
                  <div className="au-avatar">
                    <span className="au-avatar-icon">{role.icon}</span>
                  </div>
                  <div className="au-card-identity">
                    <p className="au-user-name">{user.name}</p>
                    <p className="au-user-email">{user.email}</p>
                  </div>
                  <span className={`au-status-dot ${user.isAvailable !== false ? "au-dot-active" : "au-dot-inactive"}`} />
                </div>

                {/* Info rows */}
                <div className="au-card-body">
                  <div className="au-info-row">
                    <span className="au-info-lbl">📞 Phone</span>
                    <span className="au-info-val">{user.phone || "—"}</span>
                  </div>
                  <div className="au-info-row">
                    <span className="au-info-lbl">📅 Joined</span>
                    <span className="au-info-val">{new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="au-info-row">
                    <span className="au-info-lbl">🔘 Status</span>
                    <span className={`au-status-badge ${user.isAvailable !== false ? "au-active" : "au-inactive"}`}>
                      {user.isAvailable !== false ? "Active" : "Inactive"}
                    </span>
                  </div>
                  {user.role === "delivery_boy" && user.vehicleNumber && (
                    <div className="au-info-row">
                      <span className="au-info-lbl">🛵 Vehicle</span>
                      <span className="au-info-val">{user.vehicleNumber}</span>
                    </div>
                  )}
                </div>

                {/* Role selector + actions */}
                <div className="au-card-footer">
                  <select
                    className={`au-role-select ${role.cls}`}
                    value={user.role}
                    onChange={(e) => handleRoleChange(user._id, e.target.value)}
                  >
                    <option value="user">👤 Customer</option>
                    <option value="delivery_boy">🚴 Delivery Boy</option>
                    <option value="admin">🛡️ Admin</option>
                  </select>

                  <div className="au-card-actions">
                    <button className="au-action-btn au-edit-btn" onClick={() => openEdit(user)}>
                      <Edit /> Edit
                    </button>
                    <button className="au-action-btn au-delete-btn" onClick={() => setDeleteConfirm(user)}>
                      <Delete /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Showing count */}
        {users.length > 0 && (
          <p className="au-count-label">
            Showing {filteredUsers.length} of {users.length} users
            {searchQuery && (
              <button className="au-clear-link" onClick={() => setSearchQuery("")}>Clear search</button>
            )}
          </p>
        )}
      </div>

      {/* ── Edit Dialog ── */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        TransitionComponent={Transition}
        maxWidth="sm"
        fullWidth
        PaperProps={{ className: "au-dialog-paper" }}
      >
        <DialogTitle className="au-dialog-title">
          ✏️ Edit User
          <button className="au-dialog-close" onClick={() => setOpenDialog(false)}>✕</button>
        </DialogTitle>
        <DialogContent className="au-dialog-content">
          <div className="au-form">
            <div className="au-field">
              <label className="au-label">Full Name</label>
              <input
                className="au-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Full name"
              />
            </div>
            <div className="au-field">
              <label className="au-label">Email</label>
              <input
                className="au-input"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Email address"
              />
            </div>
            <div className="au-field">
              <label className="au-label">Phone</label>
              <input
                className="au-input"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Phone number"
              />
            </div>
            {formData.role === "delivery_boy" && (
              <>
                <div className="au-field">
                  <label className="au-label">Vehicle Number</label>
                  <input
                    className="au-input"
                    value={formData.vehicleNumber}
                    onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                    placeholder="e.g. GJ01AB1234"
                  />
                </div>
                <div className="au-field">
                  <label className="au-label">Vehicle Type</label>
                  <select
                    className="au-input au-select"
                    value={formData.vehicleType}
                    onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                  >
                    <option value="bike">🏍️ Bike</option>
                    <option value="scooter">🛵 Scooter</option>
                    <option value="car">🚗 Car</option>
                  </select>
                </div>
              </>
            )}
          </div>
        </DialogContent>
        <DialogActions className="au-dialog-actions">
          <button className="au-dlg-btn au-dlg-cancel" onClick={() => setOpenDialog(false)}>Cancel</button>
          <button className="au-dlg-btn au-dlg-save" onClick={handleSave} disabled={savingEdit}>
            {savingEdit ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : "Save Changes"}
          </button>
        </DialogActions>
      </Dialog>

      {/* ── Delete Confirm Dialog ── */}
      <Dialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        TransitionComponent={Transition}
        maxWidth="xs"
        fullWidth
        PaperProps={{ className: "au-dialog-paper" }}
      >
        <DialogTitle className="au-dialog-title">🗑️ Delete User</DialogTitle>
        <DialogContent className="au-dialog-content">
          <div className="au-dialog-icon">⚠️</div>
          <p className="au-dialog-msg">
            Are you sure you want to delete <strong>{deleteConfirm?.name}</strong>? This action cannot be undone.
          </p>
        </DialogContent>
        <DialogActions className="au-dialog-actions">
          <button className="au-dlg-btn au-dlg-cancel" onClick={() => setDeleteConfirm(null)}>Cancel</button>
          <button className="au-dlg-btn au-dlg-danger" onClick={() => handleDelete(deleteConfirm._id)}>
            Delete
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AdminUsers;