
import { useState } from "react";

import { useLocation } from "react-router-dom";

import {
  Menu,
  LogOut,
  Loader2,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuth from "../hooks/useAuth.js";

import {
  NAVIGATION_ITEMS,
} from "../utils/navigation.js";

function Navbar({ onMenuClick, isSidebarOpen }) {
  const { user, logout } = useAuth();

  const location = useLocation();

  const [loggingOut, setLoggingOut] =
    useState(false);

  // Determine the current page title
  const currentPage = NAVIGATION_ITEMS.find(
    (item) =>
      location.pathname === item.path ||
      location.pathname.startsWith(
        `${item.path}/`
      )
  );

  const pageTitle =
    currentPage?.name || "Workspace";

  // Generate initials from the user's name
  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "U";

  // Handle logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();

      toast.success("Logged out successfully");

    } catch {
      toast.error(
        "Local session cleared, but server logout could not be confirmed."
      );

    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">

      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={isSidebarOpen}
          aria-controls="main-sidebar"
          className="shrink-0 rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
        >

          <Menu size={24} />

        </button>

        {/* Current page title */}
        <div className="min-w-0">

          <p className="hidden text-[10px] font-medium uppercase tracking-wider text-text-muted sm:block">
            Hospital Workspace
          </p>

          <h2 className="truncate text-base font-semibold text-text-primary sm:text-lg">
            {pageTitle}
          </h2>

        </div>

      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">

        {/* User profile */}
        <div className="flex items-center gap-3">

          <div
            title={user?.name}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary-dark"
          >
            {initials}
          </div>

          <div className="hidden sm:block">

            <p className="max-w-48 truncate text-sm font-semibold text-text-primary">
              {user?.name}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              {user?.role}
            </p>

          </div>

        </div>

        {/* Vertical divider */}
        <div className="h-8 w-px bg-slate-200" />

        {/* Logout button */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          title="Logout"
          aria-label="Logout"
          className="flex items-center gap-2 rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-danger disabled:opacity-60"
        >

          {loggingOut ? (
            <Loader2
              size={20}
              className="animate-spin"
            />
          ) : (
            <LogOut size={20} />
          )}

          <span className="hidden text-sm font-medium xl:block">
            Logout
          </span>

        </button>

      </div>

    </header>
  );
}

export default Navbar;
