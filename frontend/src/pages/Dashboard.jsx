
import {
  UsersRound,
  CalendarDays,
  BedDouble,
  BedSingle,
  Hospital,
  IndianRupee,
  Info,
} from "lucide-react";

import useAuth from "../hooks/useAuth.js";

import {
  PERMISSIONS,
} from "../utils/permissions.js";

import StatCard from "../components/dashboard/StatCard.jsx";

import QuickActions from "../components/dashboard/QuickActions.jsx";

import AppointmentsTable from "../components/dashboard/AppointmentsTable.jsx";

import BedOverview from "../components/dashboard/BedOverview.jsx";

function Dashboard() {
  const { user, hasRole } = useAuth();

  // Hospital date in Indian Standard Time
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  // Live values will be fetched in Step 13
  const dashboardData = {
    totalPatients: null,
    todayAppointments: null,
    occupiedBeds: null,
    availableBeds: null,
    activeAdmissions: null,
    pendingDues: null,
  };

  const statistics = [
    {
      title: "Total patients",
      value: dashboardData.totalPatients,
      icon: UsersRound,
      color: "teal",
      roles: PERMISSIONS.PATIENTS,
    },
    {
      title: "Today's appointments",
      value: dashboardData.todayAppointments,
      icon: CalendarDays,
      color: "blue",
      roles: PERMISSIONS.APPOINTMENTS,
    },
    {
      title: "Occupied beds",
      value: dashboardData.occupiedBeds,
      icon: BedDouble,
      color: "amber",
      roles: PERMISSIONS.BEDS,
    },
    {
      title: "Available beds",
      value: dashboardData.availableBeds,
      icon: BedSingle,
      color: "green",
      roles: PERMISSIONS.BEDS,
    },
    {
      title: "Active admissions",
      value: dashboardData.activeAdmissions,
      icon: Hospital,
      color: "purple",
      roles: PERMISSIONS.ADMISSIONS,
    },
    {
      title: "Pending dues",
      value:
        dashboardData.pendingDues === null
          ? null
          : new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: "INR",
            }).format(dashboardData.pendingDues),
      icon: IndianRupee,
      color: "red",
      roles: PERMISSIONS.BILLING,
    },
  ];

  const allowedStatistics = statistics.filter(
    (statistic) => hasRole(...statistic.roles)
  );

  const canViewAppointments = hasRole(
    ...PERMISSIONS.APPOINTMENTS
  );

  const canViewBeds = hasRole(
    ...PERMISSIONS.BEDS
  );

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Hospital overview
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            Welcome back, {user.name}.
            Here's your hospital workspace.
          </p>

        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-600 sm:text-sm">

          <CalendarDays
            size={18}
            className="shrink-0 text-primary-dark"
          />

          {today}

        </div>

      </div>

      {/* Temporary integration notice */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-blue-800">

        <Info
          size={19}
          className="mt-0.5 shrink-0"
        />

        <div>

          <p className="text-sm font-semibold">
            Dashboard setup in progress
          </p>

          <p className="mt-1 text-xs leading-relaxed">
            Live hospital statistics will appear
            once the dashboard API is connected.
          </p>

        </div>

      </div>

      {/* Statistics */}
      <section aria-label="Hospital statistics">

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">

          {allowedStatistics.map((statistic) => (

            <StatCard
              key={statistic.title}
              title={statistic.title}
              value={statistic.value}
              icon={statistic.icon}
              color={statistic.color}
            />

          ))}

        </div>

      </section>

      {/* Quick actions */}
      <QuickActions />

      {/* Operational overview */}
      {(canViewAppointments || canViewBeds) && (

        <div
          className={`grid items-start gap-6 ${
            canViewAppointments && canViewBeds
              ? "xl:grid-cols-[2fr_1fr]"
              : "grid-cols-1"
          }`}
        >

          {canViewAppointments && (
            <AppointmentsTable
              appointments={null}
            />
          )}

          {canViewBeds && (
            <BedOverview beds={null} />
          )}

        </div>

      )}

    </div>
  );
}

export default Dashboard;
