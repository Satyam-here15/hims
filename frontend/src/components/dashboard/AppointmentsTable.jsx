
import { Link } from "react-router-dom";

import {
  CalendarDays,
  ArrowRight,
} from "lucide-react";

const statusStyles = {
  Scheduled: "bg-blue-50 text-blue-700",
  Completed: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
  "In Progress": "bg-amber-50 text-amber-700",
};

function AppointmentsTable({
  appointments = null,
}) {
  const isConnected = Array.isArray(appointments);

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Table heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">

        <div>

          <h2 className="text-lg font-semibold text-text-primary">
            Today's appointments
          </h2>

          <p className="mt-1 text-sm text-text-muted">
            Overview of today's patient visits.
          </p>

        </div>

        <Link
          to="/appointments"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary-dark hover:underline"
        >
          View all

          <ArrowRight size={16} />

        </Link>

      </div>

      {/* Responsive table */}
      <div className="overflow-x-auto">

        <table className="w-full min-w-[520px] text-left text-sm">

          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-text-muted">

            <tr>
              <th scope="col" className="px-5 py-4">
                Patient
              </th>

              <th scope="col" className="px-5 py-4">
                Doctor
              </th>

              <th scope="col" className="px-5 py-4">
                Time
              </th>

              <th scope="col" className="px-5 py-4">
                Status
              </th>
            </tr>

          </thead>

          <tbody className="divide-y divide-slate-100">

            {!isConnected || appointments.length === 0 ? (

              <tr>

                <td colSpan={4}>

                  <div className="flex min-h-56 flex-col items-center justify-center p-8 text-center">

                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">

                      <CalendarDays size={27} />

                    </div>

                    <p className="mt-4 font-semibold text-slate-700">

                      {isConnected
                        ? "No appointments today"
                        : "Appointment data not connected yet"}

                    </p>

                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-text-muted">

                      {isConnected
                        ? "Scheduled appointments will appear here."
                        : "Live appointments will appear after dashboard API integration."}

                    </p>

                  </div>

                </td>

              </tr>

            ) : (

              appointments.map((appointment) => (

                <tr
                  key={appointment._id}
                  className="transition hover:bg-slate-50"
                >

                  <td className="px-5 py-4 font-medium text-text-primary">
                    {appointment.patientName}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {appointment.doctorName}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {appointment.time}
                  </td>

                  <td className="px-5 py-4">

                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[appointment.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {appointment.status}
                    </span>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </section>
  );
}

export default AppointmentsTable;
