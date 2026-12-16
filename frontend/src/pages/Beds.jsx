import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";
import getErrorMessage from "../utils/getErrorMessage";

import {
  getBeds,
  createBed,
  updateBedStatus,
} from "../api/bedApi";

const emptyForm = {
  wardName: "",
  roomNumber: "",
  bedNumber: "",
  type: "",
};

const statuses = [
  "Available",
  "Occupied",
  "Cleaning",
  "Maintenance",
];

const statusColors = {
  Available: "bg-green-100 text-green-700",
  Occupied: "bg-red-100 text-red-700",
  Cleaning: "bg-amber-100 text-amber-700",
  Maintenance: "bg-slate-200 text-slate-700",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 p-3";

export default function Beds() {
  const { hasRole } = useAuth();

  const [beds, setBeds] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadBeds() {
    setLoading(true);
    setError("");

    try {
      const data = await getBeds();
      setBeds(data.beds);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
  const timer = setTimeout(() => {
    loadBeds();
  }, 0);

  return () => clearTimeout(timer);
}, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      await createBed(form);
      toast.success("Bed created successfully");
      setForm(emptyForm);
      setShowForm(false);
      await loadBeds();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(id, status) {
    setSaving(true);

    try {
      await updateBedStatus(id, status);
      toast.success("Bed status updated");
      await loadBeds();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  const filteredBeds = beds.filter(
    (bed) => !filter || bed.status === filter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Wards & Beds
          </h1>

          <p className="mt-1 text-slate-500">
            Manage hospital beds and availability.
          </p>
        </div>

        {hasRole("Admin") && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-lg bg-teal-700 px-4 py-3 text-white"
          >
            {showForm ? "Close Form" : "+ Add Bed"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statuses.map((status) => (
          <div
            key={status}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">
              {status}
            </p>

            <p className="mt-2 text-3xl font-bold">
              {beds.filter(
                (bed) => bed.status === status
              ).length}
            </p>
          </div>
        ))}
      </div>

      {showForm && hasRole("Admin") && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-xl font-semibold">
            Add Hospital Bed
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["wardName", "Ward Name", 100],
              ["roomNumber", "Room Number", 30],
              ["bedNumber", "Bed Number", 30],
              ["type", "Bed Type", 50],
            ].map(([field, label, maxLength]) => (
              <label key={field} className="space-y-2">
                <span className="font-medium">
                  {label}
                </span>

                <input
                  required
                  maxLength={maxLength}
                  className={inputClass}
                  value={form[field]}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      [field]: event.target.value,
                    })
                  }
                />
              </label>
            ))}
          </div>

          <button
            disabled={saving}
            className="rounded-lg bg-teal-700 px-4 py-2 text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Create Bed"}
          </button>
        </form>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">
            Hospital Beds
          </h2>

          <select
            aria-label="Filter bed status"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
            className="rounded-lg border border-slate-300 p-2"
          >
            <option value="">All Statuses</option>

            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>

        {error ? (
          <div className="text-red-600">
            {error}
            <button
              onClick={loadBeds}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <p>Loading beds...</p>
        ) : filteredBeds.length === 0 ? (
          <p className="text-slate-500">
            No beds found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Ward",
                    "Room",
                    "Bed",
                    "Type",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} className="p-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredBeds.map((bed) => (
                  <tr
                    key={bed._id}
                    className="border-b border-slate-100"
                  >
                    <td className="p-3">{bed.wardName}</td>
                    <td className="p-3">{bed.roomNumber}</td>
                    <td className="p-3">{bed.bedNumber}</td>
                    <td className="p-3">{bed.type}</td>

                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 ${statusColors[bed.status]}`}
                      >
                        {bed.status}
                      </span>
                    </td>

                    <td className="p-3">
                      {bed.status === "Occupied" ? (
                        <span className="text-slate-400">
                          Allocated
                        </span>
                      ) : (
                        <select
                          aria-label={`Status of bed ${bed.bedNumber}`}
                          disabled={saving}
                          value={bed.status}
                          onChange={(event) =>
                            changeStatus(
                              bed._id,
                              event.target.value
                            )
                          }
                          className="rounded-lg border border-slate-300 p-2"
                        >
                          {statuses
                            .filter(
                              (status) =>
                                status !== "Occupied"
                            )
                            .map((status) => (
                              <option key={status}>
                                {status}
                              </option>
                            ))}
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}