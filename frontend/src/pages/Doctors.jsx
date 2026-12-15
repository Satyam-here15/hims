
import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  Stethoscope,
  UserCheck,
  Building2,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Pencil,
} from "lucide-react";

import {
  getDoctors,
} from "../api/doctorApi.js";

import useAuth from "../hooks/useAuth.js";

import getErrorMessage from "../utils/getErrorMessage.js";

import DoctorForm from "../components/doctors/DoctorForm.jsx";

const currencyFormatter = new Intl.NumberFormat(
  "en-IN",
  {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }
);

function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div
        className={`mb-3 inline-flex rounded-lg p-2.5 ${color}`}
      >
        <Icon size={21} />
      </div>

      <p className="text-sm text-text-muted">
        {label}
      </p>

      <p className="mt-1 text-2xl font-semibold text-text-primary">
        {value}
      </p>
    </div>
  );
}

function Doctors() {
  const { hasRole } = useAuth();

  const canManage = hasRole("Admin");

  // Doctor data
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] =
    useState([]);

  // Search and filters
  const [search, setSearch] = useState("");
  const [department, setDepartment] =
    useState("");
  const [active, setActive] = useState("");

  // Pagination
  const [page, setPage] = useState(1);

  const [pagination, setPagination] =
    useState({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

  // Request states
  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  // Form states
  const [showForm, setShowForm] =
    useState(false);

  const [selectedDoctor, setSelectedDoctor] =
    useState(null);

  // Retrieve doctors from backend
  useEffect(() => {
    const controller = new AbortController();

    const fetchDoctors = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getDoctors(
          {
            search,
            department,
            active,
            page,
            limit: 10,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          setDoctors(data.doctors);
          setDepartments(data.departments);
          setPagination(data.pagination);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(
      fetchDoctors,
      300
    );

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    search,
    department,
    active,
    page,
    refreshKey,
  ]);

  // Open registration form
  const handleRegister = () => {
    setSelectedDoctor(null);
    setShowForm(true);
  };

  // Open editing form
  const handleEdit = (doctor) => {
    setSelectedDoctor(doctor);
    setShowForm(true);
  };

  // Close form
  const handleClose = () => {
    setShowForm(false);
    setSelectedDoctor(null);
  };

  // Refresh after successful saving
  const handleSuccess = () => {
    handleClose();

    setPage(1);
    setSearch("");
    setDepartment("");
    setActive("");

    setRefreshKey(
      (previous) => previous + 1
    );
  };

  // Clear search and filters
  const handleResetFilters = () => {
    setSearch("");
    setDepartment("");
    setActive("");
    setPage(1);
  };

  const activeOnPage = doctors.filter(
    (doctor) => doctor.active
  ).length;

  const firstRecord =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) *
          pagination.limit +
        1;

  const lastRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Doctors
          </h1>

          <p className="mt-1 text-sm text-text-muted">
            Manage hospital doctors,
            consultation details and availability.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={handleRegister}
            disabled={showForm}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dark disabled:opacity-50"
          >
            <Plus size={18} />
            Register Doctor
          </button>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Matching doctors"
          value={
            loading || error
              ? "—"
              : pagination.total
          }
          icon={Stethoscope}
          color="bg-teal-50 text-teal-700"
        />

        <SummaryCard
          label="Active doctors on page"
          value={
            loading || error
              ? "—"
              : activeOnPage
          }
          icon={UserCheck}
          color="bg-green-50 text-green-700"
        />

        <SummaryCard
          label="Departments"
          value={
            loading || error
              ? "—"
              : departments.length
          }
          icon={Building2}
          color="bg-blue-50 text-blue-700"
        />
      </div>

      {/* Registration and editing form */}
      {canManage && showForm && (
        <DoctorForm
          key={
            selectedDoctor?._id ||
            "new-doctor"
          }
          doctor={selectedDoctor}
          onClose={handleClose}
          onSuccess={handleSuccess}
        />
      )}

      {/* Doctor directory */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-semibold text-text-primary">
            Doctor Directory
          </h2>

          <p className="mt-1 text-sm text-text-muted">
            Search and browse registered doctors.
          </p>

          {/* Search and filters */}
          <div className="mt-4 flex flex-col gap-3 xl:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search name, code or specialization..."
                aria-label="Search doctors"
                maxLength={100}
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <select
              value={department}
              onChange={(event) => {
                setDepartment(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="">
                All departments
              </option>

              {departments.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>
              ))}
            </select>

            <select
              value={active}
              onChange={(event) => {
                setActive(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by doctor status"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="">
                All statuses
              </option>

              <option value="true">
                Active
              </option>

              <option value="false">
                Inactive
              </option>
            </select>

            <button
              type="button"
              onClick={() =>
                setRefreshKey(
                  (previous) => previous + 1
                )
              }
              aria-label="Refresh doctor list"
              title="Refresh"
              className="flex items-center justify-center rounded-lg border border-slate-300 p-2.5 text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          {(search || department || active) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-3 text-sm font-medium text-primary hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <Loader2
              size={30}
              className="animate-spin text-primary"
            />

            <p className="text-sm text-text-muted">
              Loading doctors...
            </p>
          </div>
        ) : error ? (
          /* Error state */
          <div className="p-6">
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>

            <button
              type="button"
              onClick={() =>
                setRefreshKey(
                  (previous) => previous + 1
                )
              }
              className="mt-3 text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        ) : doctors.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center px-4 py-16 text-center">
            <div className="mb-4 rounded-full bg-slate-100 p-4 text-slate-400">
              <Stethoscope size={32} />
            </div>

            <h3 className="font-semibold text-text-primary">
              No doctors found
            </h3>

            <p className="mt-2 text-sm text-text-muted">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            {/* Doctor table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">
                      Doctor
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Department
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Experience
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Consultation
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Availability
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Status
                    </th>

                    {canManage && (
                      <th className="px-5 py-4 font-medium">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {doctors.map((doctor) => (
                    <tr
                      key={doctor._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-primary-light p-2.5 text-primary">
                            <Stethoscope size={20} />
                          </div>

                          <div>
                            <p className="font-medium text-text-primary">
                              {doctor.name}
                            </p>

                            <p className="mt-1 text-xs text-text-muted">
                              {doctor.doctorCode}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium">
                          {doctor.department}
                        </p>

                        <p className="mt-1 text-xs text-text-muted">
                          {doctor.specialization}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {doctor.experience} years
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium">
                          {currencyFormatter.format(
                            doctor.consultationFee
                          )}
                        </p>

                        <p className="mt-1 text-xs text-text-muted">
                          {doctor.consultationDuration} min
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {doctor.availability?.length ||
                          0}{" "}
                        days/week
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            doctor.active
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {doctor.active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      {canManage && (
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={showForm}
                            onClick={() =>
                              handleEdit(doctor)
                            }
                            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-primary hover:bg-teal-50 disabled:opacity-50"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4">
              <p className="text-sm text-text-muted">
                Showing {firstRecord}–{lastRecord}{" "}
                of {pagination.total} doctors
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() =>
                    setPage(
                      (previous) => previous - 1
                    )
                  }
                  aria-label="Previous page"
                  className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="px-2 text-sm font-medium">
                  {pagination.page} /{" "}
                  {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={
                    page >= pagination.totalPages
                  }
                  onClick={() =>
                    setPage(
                      (previous) => previous + 1
                    )
                  }
                  aria-label="Next page"
                  className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default Doctors;
