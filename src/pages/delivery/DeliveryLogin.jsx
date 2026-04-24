import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../../config/api";
import "./css/DeliveryLogin.css";

const foodIcons = [
  "🍕",
  "🍔",
  "🌮",
  "🥗",
  "🍜",
  "🍣",
  "🥘",
  "🍝",
  "🥙",
  "🍱",
  "🍛",
  "🍲",
  "🥪",
  "🌯",
  "🍚",
];

const DeliveryLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user?.role === "delivery_boy") navigate("/delivery/dashboard");
      } catch (e) {
        console.error("Error parsing user:", e);
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (data.success) {
        if (data.user.role !== "delivery_boy") {
          setError("You are not authorized as a delivery boy.");
          setLoading(false);
          return;
        }
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/delivery/dashboard");
      } else {
        setError(data.message || "Login failed. Please try again.");
      }
    } catch {
      setError("Login failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dl-root">
      {/* ── ANIMATED BACKGROUND ── */}
      <div className="dl-bg">
        <div className="dl-bg__blob dl-bg__blob--1"></div>
        <div className="dl-bg__blob dl-bg__blob--2"></div>
        <div className="dl-bg__blob dl-bg__blob--3"></div>
        <div className="dl-bg__grid"></div>
      </div>

      {/* ── FLOATING FOOD ICONS ── */}
      <div className="dl-floaties" aria-hidden="true">
        {foodIcons.map((icon, i) => (
          <span
            key={i}
            className="dl-floaty"
            style={{
              left: `${(i * 6.8) % 96}%`,
              top: `${(i * 11.3 + 5) % 90}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${13 + (i % 7)}s`,
              fontSize: `${1.1 + (i % 3) * 0.4}rem`,
            }}
          >
            {icon}
          </span>
        ))}
      </div>

      {/* ── CARD ── */}
      <div className="dl-wrapper">
        <div className="dl-card">
          {/* Decorative top bar */}
          <div className="dl-card__topbar"></div>

          {/* ── HERO ── */}
          <div className="dl-hero">
            <div className="dl-hero__ring">
              <div className="dl-hero__avatar">
                <span className="dl-hero__emoji">🛵</span>
              </div>
            </div>
            <h1 className="dl-hero__title">Delivery Login</h1>
            <p className="dl-hero__sub">Manage your deliveries on the go</p>
          </div>

          {/* ── ERROR ── */}
          {error && (
            <div className="dl-error" role="alert">
              <span className="dl-error__icon">⚠️</span>
              <span className="dl-error__text">{error}</span>
            </div>
          )}

          {/* ── FORM ── */}
          <form className="dl-form" onSubmit={handleSubmit} noValidate>
            {/* Email Field */}
            <div
              className={`dl-field ${focused === "email" ? "dl-field--focused" : ""} ${email ? "dl-field--filled" : ""}`}
            >
              <label className="dl-field__label" htmlFor="dl-email">
                Email Address
              </label>
              <div className="dl-field__wrap">
                <span className="dl-field__icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <input
                  id="dl-email"
                  className="dl-field__input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused("")}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password Field */}
            <div
              className={`dl-field ${focused === "password" ? "dl-field--focused" : ""} ${password ? "dl-field--filled" : ""}`}
            >
              <label className="dl-field__label" htmlFor="dl-password">
                Password
              </label>
              <div className="dl-field__wrap">
                <span className="dl-field__icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="dl-password"
                  className="dl-field__input"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused("")}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="dl-field__eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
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

            {/* Submit */}
            <button
              type="submit"
              className={`dl-submit ${loading ? "dl-submit--loading" : ""}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="dl-submit__spinner"></span>
                  <span>Logging in…</span>
                </>
              ) : (
                <>
                  <span>Login</span>
                  <span className="dl-submit__arrow">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </span>
                </>
              )}
            </button>
          </form>

          {/* ── FOOTER ── */}
          <p className="dl-footer">
            Secure delivery partner portal &nbsp;·&nbsp; 🔒 Encrypted
          </p>
        </div>

        {/* Floating order pill */}
        <div className="dl-pill" aria-hidden="true">
          <span className="dl-pill__dot"></span>
          <span>3 orders waiting nearby</span>
        </div>
      </div>
    </div>
  );
};

export default DeliveryLogin;
