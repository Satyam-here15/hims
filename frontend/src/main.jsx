
import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import { Toaster } from "react-hot-toast";

import App from "./App.jsx";

import AuthProvider from "./context/AuthProvider.jsx";

import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>

    <BrowserRouter>

      <AuthProvider>

        <App />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,

            style: {
              borderRadius: "10px",
              fontSize: "14px",
            },

            success: {
              iconTheme: {
                primary: "#16a34a",
                secondary: "#ffffff",
              },
            },

            error: {
              iconTheme: {
                primary: "#dc2626",
                secondary: "#ffffff",
              },
            },
          }}
        />

      </AuthProvider>

    </BrowserRouter>

  </StrictMode>
);
