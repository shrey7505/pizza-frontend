import axios from "axios";
import API_URL from "../config/api";

const API = axios.create({
  baseURL: API_URL,
});

// REGISTER
export const registerUser = (data) => API.post("/auth/register", data);

// LOGIN
export const loginUser = (data) => API.post("/auth/login", data);
