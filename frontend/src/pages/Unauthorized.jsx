
import {
  ShieldAlert,
  ArrowLeft,
} from "lucide-react";

import { Link } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

function Unauthorized() {
  const { user } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-danger">

          <ShieldAlert size={40} />

        </div>

        <p className="mt-6 text-5xl font-bold text-danger">
          403
        </p>

        <h1 className="mt-3 text-2xl font-bold">
          Access Denied
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          You do not have permission to access
          the requested page.
        </p>

        {user && (
          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">

            Current role:{" "}

            <span className="font-semibold">
              {user.role}
            </span>

          </div>
        )}

        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-dark px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >

          <ArrowLeft size={18} />

          Back to Dashboard

        </Link>

        <p className="mt-6 text-xs text-text-muted">
          Contact your administrator if you
          require additional permissions.
        </p>

      </div>

    </main>
  );
}

export default Unauthorized;
