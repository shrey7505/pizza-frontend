import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../config/api";
import "./css/ResetPassword.css";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Custom Dialog State
  const [dialog, setDialog] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    submessage: "",
    onConfirm: null,
    confirmText: "OK",
  });

  const showDialog = (
    type,
    title,
    message,
    submessage = "",
    onConfirm = null,
    confirmText = "OK",
  ) => {
    setDialog({
      open: true,
      type,
      title,
      message,
      submessage,
      onConfirm,
      confirmText,
    });
  };

  const hideDialog = () => {
    setDialog({
      open: false,
      type: "info",
      title: "",
      message: "",
      submessage: "",
      onConfirm: null,
      confirmText: "OK",
    });
  };

  const handleDialogConfirm = () => {
    if (dialog.onConfirm) {
      dialog.onConfirm();
    }
    hideDialog();
  };

  const validatePassword = (pwd) => {
    const errors = [];
    if (pwd.length < 8) errors.push("at least 8 characters");
    if (!/[A-Z]/.test(pwd)) errors.push("one uppercase letter");
    if (!/[a-z]/.test(pwd)) errors.push("one lowercase letter");
    if (!/[0-9]/.test(pwd)) errors.push("one number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd))
      errors.push("one special character");
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password) {
      showDialog(
        "warning",
        "Password Required",
        "Please enter a new password",
        "Your password must be strong and secure",
        null,
        "OK",
      );
      return;
    }

    const passwordErrors = validatePassword(password);
    if (passwordErrors.length > 0) {
      showDialog(
        "error",
        "Weak Password",
        `Password must contain: ${passwordErrors.join(", ")}`,
        "Please try a stronger password",
        null,
        "OK",
      );
      return;
    }

    if (password !== confirmPassword) {
      showDialog(
        "warning",
        "Passwords Don't Match",
        "The passwords you entered do not match",
        "Please make sure both passwords are identical",
        null,
        "OK",
      );
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API_URL}/auth/reset-password/${token}`, { password });

      showDialog(
        "success",
        "Password Updated!",
        "Your password has been successfully reset.",
        "You can now login with your new password",
        () => {
          navigate("/login");
        },
        "Go to Login",
      );

      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        "Something went wrong. Please try again.";
      showDialog(
        "error",
        "Failed to Reset Password",
        errorMessage,
        "The reset link may have expired. Please request a new one.",
        null,
        "Try Again",
      );
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = () => {
    if (!password) return 0;
    const errors = validatePassword(password);
    const strength = Math.max(0, 5 - errors.length);
    return strength;
  };

  const passwordStrength = getPasswordStrength();
  const strengthText = [
    "Very Weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
    "Very Strong",
  ];
  const strengthColor = [
    "#ef4444",
    "#f59e0b",
    "#f59e0b",
    "#10b981",
    "#10b981",
    "#059669",
  ];

  return (
    <div className="rp-container">
      <div className="rp-background">
        <div className="rp-circle rp-circle-1"></div>
        <div className="rp-circle rp-circle-2"></div>
        <div className="rp-circle rp-circle-3"></div>
      </div>

      <div className="rp-card">
        <div className="rp-card-header">
          <div className="rp-icon-wrapper">
            <svg
              className="rp-key-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
            </svg>
          </div>
          <h1 className="rp-title">Reset Password</h1>
          <p className="rp-subtitle">
            Create a new strong password for your account
          </p>
        </div>

        <form className="rp-form" onSubmit={handleSubmit}>
          <div className="rp-input-group">
            <label className="rp-label">New Password</label>
            <div className="rp-input-wrapper">
              <svg
                className="rp-input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type={showPassword ? "text" : "password"}
                className="rp-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                placeholder="Enter new password"
                autoFocus
              />
              <button
                type="button"
                className="rp-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg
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
            {password && (
              <div className="rp-strength-meter">
                <div className="rp-strength-bar">
                  <div
                    className="rp-strength-fill"
                    style={{
                      width: `${(passwordStrength / 6) * 100}%`,
                      backgroundColor: strengthColor[passwordStrength],
                      transition: "width 0.3s ease, background-color 0.3s ease",
                    }}
                  />
                </div>
                <span
                  className="rp-strength-text"
                  style={{ color: strengthColor[passwordStrength] }}
                >
                  {strengthText[passwordStrength]}
                </span>
              </div>
            )}
          </div>

          <div className="rp-input-group">
            <label className="rp-label">Confirm Password</label>
            <div className="rp-input-wrapper">
              <svg
                className="rp-input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type={showConfirmPassword ? "text" : "password"}
                className="rp-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                placeholder="Confirm new password"
              />
              <button
                type="button"
                className="rp-eye-btn"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <svg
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
            {confirmPassword && password !== confirmPassword && (
              <div className="rp-match-error">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                Passwords do not match
              </div>
            )}
            {confirmPassword && password === confirmPassword && password && (
              <div className="rp-match-success">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Passwords match
              </div>
            )}
          </div>

          <button
            type="submit"
            className={`rp-submit-btn ${loading ? "rp-loading" : ""}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <svg className="rp-spinner" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a10 10 0 0 1 10 10" />
                </svg>
                Updating...
              </>
            ) : (
              "Update Password"
            )}
          </button>
        </form>

        <div className="rp-card-footer">
          <a href="/login" className="rp-back-link">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to Login
          </a>
        </div>
      </div>

      {/* Custom Dialog */}
      {dialog.open && (
        <div
          className="rp-dialog-overlay"
          onClick={dialog.onConfirm ? undefined : hideDialog}
        >
          <div
            className={`rp-dialog rp-dialog-${dialog.type}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rp-dialog-header">
              <div className={`rp-dialog-icon rp-dialog-icon-${dialog.type}`}>
                {dialog.type === "success" && "✓"}
                {dialog.type === "error" && "✗"}
                {dialog.type === "warning" && "⚠"}
                {dialog.type === "info" && "ℹ"}
              </div>
              <h3 className="rp-dialog-title">{dialog.title}</h3>
              {dialog.type !== "confirm" && (
                <button className="rp-dialog-close" onClick={hideDialog}>
                  ✕
                </button>
              )}
            </div>

            <div className="rp-dialog-body">
              <p className="rp-dialog-message">{dialog.message}</p>
              {dialog.submessage && (
                <p className="rp-dialog-submessage">{dialog.submessage}</p>
              )}
            </div>

            <div className="rp-dialog-footer">
              <button
                className={`rp-dialog-btn rp-dialog-btn-${
                  dialog.type === "error" ? "danger" : "primary"
                }`}
                onClick={handleDialogConfirm}
              >
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResetPassword;
