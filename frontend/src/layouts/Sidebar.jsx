
import { NavLink } from "react-router-dom";

import { X, ShieldCheck } from "lucide-react";

import Logo from "../components/Logo.jsx";

import useAuth from "../hooks/useAuth.js";

import {
  NAVIGATION_ITEMS,
} from "../utils/navigation.js";

function Sidebar({ isOpen, onClose }) {
  const { hasRole } = useAuth();

  const allowedItems = NAVIGATION_ITEMS.filter(
    (item) => hasRole(...item.roles)
  );

  return (
    <>
      {/* Mobile background overlay */}
      {isOpen && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        id="main-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex
          h-dvh w-64 flex-col bg-secondary text-white
          transition-transform duration-300
          lg:visible lg:translate-x-0
          ${
            isOpen
              ? "visible translate-x-0"
              : "invisible -translate-x-full"
          }`}
      >

        {/* Logo section */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-6">

          <Logo light />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={22} />
          </button>

        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto px-3 py-6"
        >

          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <div className="space-y-1">

            {allowedItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center gap-3
                    rounded-lg px-3 py-3 text-sm
                    font-medium transition-colors
                    ${
                      isActive
                        ? "bg-primary-dark text-white"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >

                  <Icon
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0"
                  />

                  <span>{item.name}</span>

                </NavLink>
              );
            })}

          </div>

        </nav>

        {/* Sidebar footer */}
        <div className="shrink-0 border-t border-white/10 p-4">

          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-300">

              <ShieldCheck size={20} />

            </div>

            <div>

              <p className="text-xs font-semibold text-white">
                HIMS Staff Portal
              </p>

              <p className="mt-1 text-[10px] text-slate-400">
                Authorized access only
              </p>

            </div>

          </div>

        </div>

      </aside>
    </>
  );
}

export default Sidebar;
