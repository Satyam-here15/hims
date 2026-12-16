import { useEffect, useState } from "react";

import {
  UsersRound,
  CalendarDays,
  BedDouble,
  Hospital,
  ReceiptIndianRupee,
  RefreshCw,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import { getDashboard } from "../api/dashboardApi";
import getErrorMessage from "../utils/getErrorMessage";
import formatCurrency from "../utils/formatCurrency";

import QuickActions from "../components/dashboard/QuickActions";

const cardClass =
  "rounded-xl border border-slate-200 bg-white p-5";

export default function Dashboard() {
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const result = await getDashboard(
          controller.signal
        );

        setData(result);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => controller.abort();
  }, [refresh]);

  const stats = data?.stats || {};

  const cards = [
    {
      label: "Total Patients",
      value: stats.totalPatients,
      icon: UsersRound,
      color: "bg-blue-100 text-blue-700",
    },
    {
      label: "Today's Appointments",
      value: stats.todayAppointments,
      icon: CalendarDays,
      color: "bg-teal-100 text-teal-700",
    },
    {
      label: "Occupied Beds",
      value: stats.occupiedBeds,
      icon: BedDouble,
      color: "bg-amber-100 text-amber-700",
    },
    {
      label: "Available Beds",
      value: stats.availableBeds,
      icon: BedDouble,
      color: "bg-green-100 text-green-700",
    },
    {
      label: "Active Admissions",
      value: stats.activeAdmissions,
      icon: Hospital,
      color: "bg-purple-100 text-purple-700",
    },
    {
      label: "Pending Dues",
      value:
        stats.pendingDues == null
          ? null
          : formatCurrency(stats.pendingDues),
      icon: ReceiptIndianRupee,
      color: "bg-red-100 text-red-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Dashboard
          </h1>

          <p className="mt-1 text-slate-500">
            Welcome, {user?.name}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {new Date().toLocaleDateString("en-IN", {
              dateStyle: "full",
              timeZone: "Asia/Kolkata",
            })}
          </p>
        </div>

        <button
          disabled={loading}
          onClick={() => setRefresh((value) => value + 1)}
          className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-white disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <p className="text-slate-500">
          Loading dashboard...
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards
          .filter((card) => card.value != null)
          .map(({ label, value, icon: Icon, color }) => (
            <div key={label} className={cardClass}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {label}
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {value}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          ))}
      </div>

      <QuickActions />

      {data && stats.todayAppointments != null && (
        <section className={cardClass}>
          <h2 className="mb-4 text-xl font-semibold">
            Today's Appointments
          </h2>

          {data.appointments.length === 0 ? (
            <p className="text-slate-500">
              No appointments scheduled for today.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    {["Patient", "Doctor", "Time", "Status"]
                      .map((heading) => (
                        <th key={heading} className="p-3">
                          {heading}
                        </th>
                      ))}
                  </tr>
                </thead>

                <tbody>
                  {data.appointments.map((entry) => (
                    <tr
                      key={entry._id}
                      className="border-b border-slate-100"
                    >
                      <td className="p-3">
                        {entry.patientName}
                      </td>
                      <td className="p-3">
                        {entry.doctorName}
                      </td>
                      <td className="p-3">
                        {entry.time}
                      </td>
                      <td className="p-3">
                        <span className="rounded-full bg-teal-50 px-3 py-1 text-teal-700">
                          {entry.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {data?.beds && (
        <section className={cardClass}>
          <h2 className="mb-4 text-xl font-semibold">
            Bed Overview
          </h2>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ["Available", data.beds.available],
              ["Occupied", data.beds.occupied],
              ["Cleaning", data.beds.cleaning],
              ["Maintenance", data.beds.maintenance],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg bg-slate-50 p-4"
              >
                <p className="text-sm text-slate-500">
                  {label}
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}