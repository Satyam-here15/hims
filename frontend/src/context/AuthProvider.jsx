
import {
  useState,
  useEffect,
  useCallback,
} from "react";

import AuthContext from "./AuthContext.js";

import {
  loginUser,
  getCurrentUser,
  logoutUser,
} from "../api/authApi.js";

import {
  getToken,
  setToken,
  removeToken,
} from "../utils/storage.js";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  // Clear authentication information
  const clearSession = useCallback(() => {
    removeToken();
    setUser(null);
  }, []);

  // Restore existing session on page refresh
  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async () => {
      const token = getToken();

      if (!token) {
        if (!cancelled) {
          setLoading(false);
        }

        return;
      }

      try {
        const data = await getCurrentUser();

        if (!cancelled) {
          setUser(data.user);
        }
      } catch {
        if (!cancelled) {
          clearSession();
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  // Listen for unauthorized API responses
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener(
      "hims:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "hims:unauthorized",
        handleUnauthorized
      );
    };
  }, [clearSession]);

  // Login
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    setToken(data.token);
    setUser(data.user);

    return data.user;
  };

  // Logout
  const logout = async () => {
    try {
      if (getToken()) {
        await logoutUser();
      }
    } finally {
      clearSession();
    }
  };

  // Check role permissions
  const hasRole = (...allowedRoles) => {
    return Boolean(
      user && allowedRoles.includes(user.role)
    );
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
    hasRole,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
