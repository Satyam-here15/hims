
import api from "./axios.js";

// Login user
export const loginUser = async (credentials) => {
  const response = await api.post(
    "/auth/login",
    credentials
  );

  return response.data;
};

// Get authenticated user
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");

  return response.data;
};

// Logout user
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");

  return response.data;
};

// Check backend health
export const checkHealth = async () => {
  const response = await api.get("/health");

  return response.data;
};
