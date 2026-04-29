import { useState } from "react";
import axios from "axios";
import API_URL from "../config/api";
import "./css/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      showDialog(
        "warning",
        "Email Required",
        "Please enter your email address",
        "We'll send a password reset link to your email",
        null,
        "OK",
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showDialog(
        "error",
        "Invalid Email",
        "Please enter a valid email address",
        "Example: yourname@example.com",
        null,
        "OK",
      );
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API_URL}/auth/forgot-password`, {
        email,
      });

      showDialog(
        "success",
        "Reset Link Sent!",
        "A password reset link has been sent to your email address.",
        "Please check your inbox and follow the instructions to reset your password.",
        () => {
          // Optional: redirect to login page
          // window.location.href = "/login";
        },
        "OK",
      );

      setEmail("");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        "Something went wrong. Please try again.";
      showDialog(
        "error",
        "Failed to Send Link",
        errorMessage,
        "Please make sure you have registered with this email address.",
        null,
        "Try Again",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fp-container">
      <div className="fp-background">
        <div className="fp-circle fp-circle-1"></div>
        <div className="fp-circle fp-circle-2"></div>
        <div className="fp-circle fp-circle-3"></div>
      </div>

      <div className="fp-card">
        <div className="fp-card-header">
          <div className="fp-icon-wrapper">
            <svg
              className="fp-lock-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="5" y="11" width="14" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h1 className="fp-title">Forgot Password?</h1>
          <p className="fp-subtitle">
            Enter your email address and we'll send you a link to reset your
            password
          </p>
        </div>

        <form className="fp-form" onSubmit={handleSubmit}>
          <div className="fp-input-group">
            <label className="fp-label">Email Address</label>
            <div className="fp-input-wrapper">
              <svg
                className="fp-input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <input
                type="email"
                className="fp-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                placeholder="yourname@example.com"
                autoFocus
              />
              {email && !loading && (
                <button
                  type="button"
                  className="fp-clear-btn"
                  onClick={() => setEmail("")}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            className={`fp-submit-btn ${loading ? "fp-loading" : ""}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <svg className="fp-spinner" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a10 10 0 0 1 10 10" />
                </svg>
                Sending...
              </>
            ) : (
              "Send Reset Link"
            )}
          </button>
        </form>

        <div className="fp-card-footer">
          <a href="/login" className="fp-back-link">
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
          className="fp-dialog-overlay"
          onClick={dialog.onConfirm ? undefined : hideDialog}
        >
          <div
            className={`fp-dialog fp-dialog-${dialog.type}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fp-dialog-header">
              <div className={`fp-dialog-icon fp-dialog-icon-${dialog.type}`}>
                {dialog.type === "success" && "✓"}
                {dialog.type === "error" && "✗"}
                {dialog.type === "warning" && "⚠"}
                {dialog.type === "info" && "ℹ"}
              </div>
              <h3 className="fp-dialog-title">{dialog.title}</h3>
              {dialog.type !== "confirm" && (
                <button className="fp-dialog-close" onClick={hideDialog}>
                  ✕
                </button>
              )}
            </div>

            <div className="fp-dialog-body">
              <p className="fp-dialog-message">{dialog.message}</p>
              {dialog.submessage && (
                <p className="fp-dialog-submessage">{dialog.submessage}</p>
              )}
            </div>

            <div className="fp-dialog-footer">
              <button
                className={`fp-dialog-btn fp-dialog-btn-${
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

export default ForgotPassword;
