import {
  useState,
  useEffect,
} from "react";

import { Link } from "react-router-dom";

import {
  Plus,
  Search,
  Eye,
  UsersRound,
  Loader2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import useAuth from "../hooks/useAuth.js";

import {
  getPatients,
} from "../api/patientApi.js";

import PatientForm from "../components/patients/PatientForm.jsx";

import calculateAge from "../utils/calculateAge.js";

import getErrorMessage from "../utils/getErrorMessage.js";

function Patients() {
  const { hasRole } = useAuth();

  const canRegister = hasRole("Admin", "Reception");

  const [patients, setPatients] = useState([]);

  const [search, setSearch] = useState("");

  const [gender, setGender] = useState("");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getPatients(
          {
            search,
            gender,
            page,
            limit: 10,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          setPatients(data.patients);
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
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, gender, page, refreshKey]);

  const handleSuccess = () => {
    setShowForm(false);
    setPage(1);
    setSearch("");
    setGender("");
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Patient Management
          </h1>

          <p className="mt-2 text-sm text-text-muted">
            Register, search and manage patient records.
          </p>
        </div>

        {canRegister && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-primary-dark px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus size={19} />
            Register patient
          </button>
        )}

      </div>

      {/* Registration form */}
      {showForm && canRegister && (
        <PatientForm
          onClose={() => setShowForm(false)}
          onSuccess={handleSuccess}
        />
      )}

      {/* Patient list */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-5">

          <div className="relative min-w-0 flex-1 basis-56">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search name, UHID or phone..."
              aria-label="Search patients"
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary"
            />

          </div>

          <select
            value={gender}
            onChange={(event) => {
              setGender(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by gender"
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          >
            <option value="">All genders</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>

          <button
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            aria-label="Refresh patients"
            className="rounded-lg border border-slate-300 p-2.5 text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={18} />
          </button>

        </div>

        {loading ? (

          <div className="flex min-h-64 items-center justify-center gap-3 text-text-muted">
            <Loader2 size={24} className="animate-spin text-primary" />
            Loading patients...
          </div>

        ) : error ? (

          <div role="alert" className="p-8 text-center text-sm text-danger">
            {error}
          </div>

        ) : patients.length === 0 ? (

          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">

            <UsersRound size={40} className="text-slate-300" />

            <h3 className="mt-4 font-semibold">
              No patients found
            </h3>

            <p className="mt-2 text-sm text-text-muted">
              Register a patient or change your search filters.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[800px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-text-muted">

                <tr>
                  {[
                    "Patient",
                    "UHID",
                    "Age / Gender",
                    "Phone",
                    "Blood group",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-5 py-4 font-semibold"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {patients.map((patient) => (

                  <tr
                    key={patient._id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-5 py-4 font-semibold">
                      {patient.name}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-primary-dark">
                      {patient.uhid}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {calculateAge(patient.dateOfBirth)} yrs
                      {" / "}
                      {patient.gender}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {patient.phone}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                        {patient.bloodGroup}
                      </span>
                    </td>

                    <td className="px-5 py-4">

                      <Link
                        to={`/patients/${patient._id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary-light px-3 py-2 text-xs font-semibold text-primary-dark"
                      >
                        <Eye size={16} />
                        View
                      </Link>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        {/* Pagination */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-5">

            <p className="text-sm text-text-muted">
              {pagination.total} patient(s) found
            </p>

            <div className="flex items-center gap-3">

              <button
                disabled={page <= 1}
                onClick={() =>
                  setPage((previous) => previous - 1)
                }
                aria-label="Previous page"
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-sm">
                Page {page} of{" "}
                {Math.max(1, pagination.totalPages)}
              </span>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  setPage((previous) => previous + 1)
                }
                aria-label="Next page"
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>

            </div>

          </div>
        )}

      </section>

    </div>
  );
}

export default Patients;