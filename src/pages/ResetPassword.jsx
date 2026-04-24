import { useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Container, TextField, Button, Typography, Paper } from "@mui/material";
import API_URL from "../config/api";

function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API_URL}/auth/reset-password/${token}`, { password });

      alert("Password updated");
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper sx={{ p: 4, mt: 10 }}>
        <Typography variant="h5" align="center">
          Reset Password
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            type="password"
            label="New Password"
            fullWidth
            margin="normal"
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" variant="contained" fullWidth>
            Update Password
          </Button>
        </form>
      </Paper>
    </Container>
  );
}

export default ResetPassword;
