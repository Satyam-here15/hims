
import axios from "axios";

import {
  getToken,
  removeToken,
} from "../utils/storage.js";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    const status = error.response?.status;

    const isLoginRequest =
      error.config?.url === "/auth/login";

    if (status === 401 && !isLoginRequest) {
      removeToken();

      window.dispatchEvent(
        new Event("hims:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

export default api;
