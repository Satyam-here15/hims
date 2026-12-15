
import { Link } from "react-router-dom";

import {
  BedDouble,
  ArrowRight,
} from "lucide-react";

const bedStatuses = [
  {
    key: "available",
    label: "Available",
    color: "bg-green-500",
  },
  {
    key: "occupied",
    label: "Occupied",
    color: "bg-amber-500",
  },
  {
    key: "cleaning",
    label: "Cleaning",
    color: "bg-blue-500",
  },
  {
    key: "maintenance",
    label: "Maintenance",
    color: "bg-slate-500",
  },
];

function BedOverview({ beds = null }) {
  const isConnected = beds !== null;

  const total = isConnected
    ? bedStatuses.reduce(
        (sum, status) =>
          sum + (beds[status.key] ?? 0),
        0
      )
    : null;

  const occupied = beds?.occupied ?? 0;

  const occupancyRate =
    isConnected && total > 0
      ? Math.round((occupied / total) * 100)
      : null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      {/* Heading */}
      <div className="flex items-start justify-between gap-3">

        <div>

          <h2 className="text-lg font-semibold text-text-primary">
            Bed occupancy
          </h2>

          <p className="mt-1 text-sm text-text-muted">
            Hospital bed availability.
          </p>

        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary-dark">

          <BedDouble size={22} />

        </div>

      </div>

      {/* Occupancy percentage */}
      <div className="mt-6 flex items-end justify-between gap-3">

        <div>

          <p className="text-xs text-text-muted">
            Occupancy rate
          </p>

          <p className="mt-1 text-3xl font-bold text-text-primary">
            {occupancyRate === null
              ? "—"
              : `${occupancyRate}%`}
          </p>

        </div>

        <p className="text-sm text-text-muted">
          {total === null
            ? "Awaiting data"
            : `${total} total beds`}
        </p>

      </div>

      {/* Stacked progress bar */}
      <div
        className="mt-5 flex h-3 overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={
          isConnected
            ? `Bed occupancy: ${occupancyRate ?? "not applicable"} percent`
            : "Bed occupancy data unavailable"
        }
      >

        {isConnected && total > 0 &&
          bedStatuses.map((status) => {

            const count = beds[status.key] ?? 0;

            return (
              <div
                key={status.key}
                className={status.color}
                style={{
                  width: `${(count / total) * 100}%`,
                }}
              />
            );
          })}

      </div>

      {/* Bed status breakdown */}
      <div className="mt-6 space-y-4">

        {bedStatuses.map((status) => (

          <div
            key={status.key}
            className="flex items-center justify-between gap-3"
          >

            <div className="flex items-center gap-3">

              <span
                className={`h-3 w-3 rounded-full ${status.color}`}
              />

              <span className="text-sm text-slate-600">
                {status.label}
              </span>

            </div>

            <span className="text-sm font-semibold text-text-primary">

              {isConnected
                ? beds[status.key] ?? 0
                : "—"}

            </span>

          </div>

        ))}

      </div>

      <Link
        to="/beds"
        className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-primary-dark transition hover:border-primary hover:bg-teal-50"
      >

        Manage beds

        <ArrowRight size={16} />

      </Link>

    </section>
  );
}

export default BedOverview;
