
import {
  FileQuestion,
  ArrowLeft,
} from "lucide-react";

import { Link } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

function NotFound() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-light text-primary-dark">

          <FileQuestion size={40} />

        </div>

        <p className="mt-6 text-5xl font-bold text-secondary">
          404
        </p>

        <h1 className="mt-3 text-2xl font-bold">
          Page Not Found
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          The page you are looking for does
          not exist or may have been moved.
        </p>

        <Link
          to={
            isAuthenticated
              ? "/dashboard"
              : "/login"
          }
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-dark px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >

          <ArrowLeft size={18} />

          {isAuthenticated
            ? "Back to Dashboard"
            : "Back to Login"}

        </Link>

      </div>

    </main>
  );
}

export default NotFound;
