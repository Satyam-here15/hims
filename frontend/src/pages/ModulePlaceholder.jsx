
import {
  Construction,
  ArrowLeft,
} from "lucide-react";

import { Link } from "react-router-dom";

function ModulePlaceholder({ title }) {
  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div>

        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          {title}
        </h1>

        <p className="mt-2 text-sm text-text-muted">
          Manage hospital operations and records.
        </p>

      </div>

      {/* Temporary module content */}
      <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">

        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary-dark">

          <Construction size={32} />

        </div>

        <h2 className="mt-6 text-xl font-bold">
          Module under development
        </h2>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-text-muted">
          You have permission to access this module.
          Its functionality will be implemented in
          the upcoming development steps.
        </p>

        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-dark px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
        >

          <ArrowLeft size={18} />

          Back to Dashboard

        </Link>

      </section>

    </div>
  );
}

export default ModulePlaceholder;
