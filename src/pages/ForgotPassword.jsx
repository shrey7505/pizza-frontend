import { useState } from "react";
import axios from "axios";
import { Container, TextField, Button, Typography, Paper } from "@mui/material";
import API_URL from "../config/api";
import "./css/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Custom Dialog State
  const [dialog, setDialog] = useState({
    open: false,
    type: "info", // 'success', 'error', 'warning', 'info'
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
    <>
      <Container maxWidth="sm">
        <Paper sx={{ p: 4, mt: 10 }}>
          <Typography variant="h5" align="center" gutterBottom>
            Forgot Password
          </Typography>

          <Typography
            variant="body2"
            align="center"
            color="textSecondary"
            sx={{ mb: 3 }}
          >
            Enter your email address and we'll send you a link to reset your
            password
          </Typography>

          <form onSubmit={handleSubmit}>
            <TextField
              label="Email Address"
              type="email"
              fullWidth
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoFocus
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{ mt: 3, mb: 2 }}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </Button>
          </form>
        </Paper>
      </Container>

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
    </>
  );
}

export default ForgotPassword;
