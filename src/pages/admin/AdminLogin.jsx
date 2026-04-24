import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../../config/api"; // Import the string directly
import "./css/AdminLogin.css";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const checkAdminAuth = async () => {
      const token = localStorage.getItem("token");
      const userStr = localStorage.getItem("user");

      if (!token || !userStr) {
        setCheckingAuth(false);
        return;
      }

      try {
        const user = JSON.parse(userStr);

        if (user && user.role !== "admin") {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setCheckingAuth(false);
          return;
        }

        // ✅ FIXED: Use API_URL directly (it already includes /api)
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data?.role === "admin") {
            navigate("/admin/dashboard");
            return;
          } else {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
          }
        } else {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      } catch (error) {
        console.error("Auth check error:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAdminAuth();
  }, [navigate]);

  const validateForm = () => {
    if (!email.trim()) {
      setError("Email is required");
      return false;
    }
    if (!password.trim()) {
      setError("Password is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      // ✅ FIXED: Use API_URL directly (it already includes /api)
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      // Add error handling for non-OK responses
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server response:", errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        if (data.user.role !== "admin") {
          setError(
            "You are not authorized as admin. Please login as customer.",
          );
          return;
        }

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        navigate("/admin/dashboard");
      } else {
        setError(data.message || "Invalid email or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(
        `Network error: ${error.message}. Please check your connection and try again.`,
      );
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="admin-login-loading-container">
        <div className="admin-login-spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-container">
        <div className="admin-login-paper">
          <div className="admin-login-header">
            <div className="admin-login-avatar">
              <svg
                className="admin-login-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9v4c0 3.87 3.13 7 7 7s7-3.13 7-7V9c0-3.87-3.13-7-7-7z" />
                <path d="M12 22v-4" />
                <path d="M8 11h8" />
                <path d="M12 8v6" />
              </svg>
            </div>
            <h1 className="admin-login-title">Admin Login</h1>
            <p className="admin-login-subtitle">
              Login to manage your pizza shop
            </p>
          </div>

          {error && (
            <div className="admin-login-error" onClick={() => setError("")}>
              <span className="admin-login-error-icon">⚠️</span>
              <span className="admin-login-error-text">{error}</span>
              <button className="admin-login-error-close">×</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-login-form">
            <div className="admin-login-field">
              <label htmlFor="email" className="admin-login-label">
                Email Address
              </label>
              <div className="admin-login-input-wrapper">
                <svg
                  className="admin-login-input-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="admin@example.com"
                  className="admin-login-input"
                  required
                />
              </div>
            </div>

            <div className="admin-login-field">
              <label htmlFor="password" className="admin-login-label">
                Password
              </label>
              <div className="admin-login-input-wrapper">
                <svg
                  className="admin-login-input-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Enter your password"
                  className="admin-login-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="admin-login-password-toggle"
                >
                  {showPassword ? (
                    <svg
                      className="admin-login-toggle-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      className="admin-login-toggle-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="admin-login-submit"
            >
              {loading ? (
                <div className="admin-login-submit-spinner"></div>
              ) : (
                <>
                  Login
                  <svg
                    className="admin-login-submit-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M15 3h6v6M9 15L21 3M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="admin-login-divider">
            <span className="admin-login-divider-text">
              Secure Admin Access
            </span>
          </div>

          <div className="admin-login-footer">
            <p className="admin-login-footer-text">
              Only authorized administrators can access this panel
            </p>
          </div>
        </div>

        <div className="admin-login-copyright">
          <p>© {new Date().getFullYear()} Pizza Shop. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
