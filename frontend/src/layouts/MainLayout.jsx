
import {
  useState,
  useEffect,
} from "react";

import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar.jsx";

import Navbar from "./Navbar.jsx";

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const openSidebar = () => {
    setSidebarOpen(true);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // Close mobile sidebar using Escape
  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-background">

      {/* Permanent desktop / mobile sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      {/* Main application area */}
      <div className="flex min-h-screen min-w-0 flex-col lg:ml-64">

        {/* Top navigation */}
        <Navbar
          onMenuClick={openSidebar}
          isSidebarOpen={sidebarOpen}
        />

        {/* Dynamic page content */}
        <main
          id="main-content"
          className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"
        >

          <Outlet />

        </main>

        {/* Application footer */}
        <footer className="border-t border-slate-200 px-6 py-4 text-center text-xs text-text-muted">

          &copy; {new Date().getFullYear()} HIMS.
          Hospital Information Management System.

        </footer>

      </div>

    </div>
  );
}

export default MainLayout;
