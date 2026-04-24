import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import API_URL from "../config/api";
import "./css/Login.css";
import shopLogo from "../assets/logo.png";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { fetchCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shopName, setShopName] = useState("Pizza Shop");
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  // Fetch shop name from API using config
  useEffect(() => {
    const fetchShopSettings = async () => {
      try {
        const response = await fetch(`${API_URL}/shop-settings/`);
        const data = await response.json();
        if (data.success && data.data?.shopName) {
          setShopName(data.data.shopName);
        }
      } catch (error) {
        console.error("Error fetching shop settings:", error);
      }
    };
    fetchShopSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await login(form.email, form.password);

      if (result.success) {
        await fetchCart();
        navigate("/");
      } else {
        setError(result.message || "Login failed");
      }
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-bg-circle-1"></div>
      <div className="login-bg-circle-2"></div>

      <div className="login-card">
        <div className="login-logo-container">
          <div className="login-logo">
            <img src={shopLogo} alt={shopName} className="login-shop-logo" />
          </div>
          <h2 className="login-title">{shopName}</h2>
          <p className="login-subtitle">Sign in to your account</p>
        </div>

        {error && (
          <div className="login-error">
            <p className="login-error-text">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="login-form-group">
            <label className="login-label">Email Address</label>
            <div className="login-input-wrapper">
              <svg
                className="login-input-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                />
              </svg>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="login-input"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="login-form-group">
            <label className="login-label">Password</label>
            <div className="login-input-wrapper">
              <svg
                className="login-input-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="login-input"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="login-password-toggle"
              >
                {showPassword ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="login-forgot">
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="login-forgot-btn"
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" disabled={loading} className="login-submit-btn">
            {loading ? (
              <>
                <span className="login-spinner"></span>
                Logging in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="login-divider">
          <div className="login-divider-line">
            <div className="login-divider-border"></div>
          </div>
          <div className="login-divider-text">
            <span className="login-divider-span">New Customer?</span>
          </div>
        </div>

        <div className="login-signup-link">
          <Link to="/signup" className="login-link">
            Create New Account
          </Link>
        </div>

        <div className="login-footer">
          <p className="login-footer-text">
            By signing in, you agree to our{" "}
            <Link to="/terms" className="login-link">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="login-link">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
