import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";
import getErrorMessage from "../utils/getErrorMessage";

import { getPatients } from "../api/patientApi.js";
import { getDoctors } from "../api/doctorApi";
import { getBeds } from "../api/bedApi";

import {
  getAdmissions,
  createAdmission,
} from "../api/admissionApi";

const emptyForm = {
  patient: "",
  doctor: "",
  bed: "",
  reason: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 p-3";

export default function Admissions() {
  const { hasRole } = useAuth();
  const canAdmit = hasRole("Admin", "Reception");

  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [beds, setBeds] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("Admitted");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadAdmissions() {
    setLoading(true);
    setError("");

    try {
      const data = await getAdmissions();
      setAdmissions(data.admissions);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
  const timer = setTimeout(() => {
    loadAdmissions();
  }, 0);

  return () => clearTimeout(timer);
}, []);

  async function openForm() {
    setSaving(true);

    try {
      const [patientData, doctorData, bedData] =
        await Promise.all([
          getPatients({ limit: 100 }),
          getDoctors({ limit: 100, active: true }),
          getBeds({ status: "Available" }),
        ]);

      setPatients(patientData.patients);
      setDoctors(doctorData.doctors);
      setBeds(bedData.beds);
      setForm(emptyForm);
      setShowForm(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (form.reason.trim().length < 2) {
      toast.error("Enter the reason for admission");
      return;
    }

    if (!window.confirm("Admit patient and allocate bed?")) {
      return;
    }

    setSaving(true);

    try {
      await createAdmission(form);
      toast.success("Patient admitted successfully");
      setShowForm(false);
      setForm(emptyForm);
      await loadAdmissions();
    } catch (error) {
      toast.error(getErrorMessage(error));

      try {
        const data = await getBeds({
          status: "Available",
        });

        setBeds(data.beds);
        setForm((previous) => ({
          ...previous,
          bed: "",
        }));
      } catch {
        // Original error is already displayed.
      }
    } finally {
      setSaving(false);
    }
  }

  const selectedDoctor = doctors.find(
    (doctor) => doctor._id === form.doctor
  );

  const filteredAdmissions = admissions.filter(
    (admission) =>
      !filter || admission.status === filter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            IPD Admissions
          </h1>

          <p className="mt-1 text-slate-500">
            Manage inpatient admissions and bed allocation.
          </p>
        </div>

        {canAdmit && (
          <button
            disabled={saving}
            onClick={() =>
              showForm ? setShowForm(false) : openForm()
            }
            className="rounded-lg bg-teal-700 px-4 py-3 text-white disabled:opacity-50"
          >
            {showForm
              ? "Close Form"
              : "+ Admit Patient"}
          </button>
        )}
      </div>

      {showForm && canAdmit && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-xl font-semibold">
            New Patient Admission
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="font-medium">Patient</span>

              <select
                required
                className={inputClass}
                value={form.patient}
                onChange={(event) =>
                  setForm({
                    ...form,
                    patient: event.target.value,
                  })
                }
              >
                <option value="">Select patient</option>

                {patients.map((patient) => (
                  <option
                    key={patient._id}
                    value={patient._id}
                  >
                    {patient.name} — {patient.uhid}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="font-medium">
                Attending Doctor
              </span>

              <select
                required
                className={inputClass}
                value={form.doctor}
                onChange={(event) =>
                  setForm({
                    ...form,
                    doctor: event.target.value,
                  })
                }
              >
                <option value="">Select doctor</option>

                {doctors.map((doctor) => (
                  <option
                    key={doctor._id}
                    value={doctor._id}
                  >
                    {doctor.name} — {doctor.department}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="font-medium">
                Department
              </span>

              <input
                readOnly
                className={`${inputClass} bg-slate-50`}
                value={selectedDoctor?.department || ""}
              />
            </label>

            <label className="space-y-2">
              <span className="font-medium">
                Available Bed
              </span>

              <select
                required
                className={inputClass}
                value={form.bed}
                onChange={(event) =>
                  setForm({
                    ...form,
                    bed: event.target.value,
                  })
                }
              >
                <option value="">Select bed</option>

                {beds.map((bed) => (
                  <option key={bed._id} value={bed._id}>
                    {bed.wardName} — Room {bed.roomNumber}
                    {" — "}Bed {bed.bedNumber}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {beds.length === 0 && (
            <p className="rounded-lg bg-amber-50 p-3 text-amber-700">
              No available beds. Add or release a bed first.
            </p>
          )}

          <label className="block space-y-2">
            <span className="font-medium">
              Reason for Admission
            </span>

            <textarea
              required
              rows={4}
              maxLength={1000}
              className={inputClass}
              value={form.reason}
              onChange={(event) =>
                setForm({
                  ...form,
                  reason: event.target.value,
                })
              }
            />
          </label>

          <p className="text-sm text-slate-500">
            Admission date and time will be recorded
            automatically.
          </p>

          <button
            type="submit"
            disabled={saving || beds.length === 0}
            className="rounded-lg bg-teal-700 px-4 py-3 text-white disabled:opacity-50"
          >
            {saving
              ? "Admitting..."
              : "Admit Patient & Allocate Bed"}
          </button>
        </form>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">
            Patient Admissions
          </h2>

          <select
            aria-label="Filter admission status"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
            className="rounded-lg border border-slate-300 p-2"
          >
            <option value="">All Statuses</option>
            <option value="Admitted">Admitted</option>
            <option value="Discharged">Discharged</option>
          </select>
        </div>

        {error ? (
          <div className="text-red-600">
            {error}
            <button
              onClick={loadAdmissions}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <p>Loading admissions...</p>
        ) : filteredAdmissions.length === 0 ? (
          <p className="text-slate-500">
            No admissions found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Patient",
                    "Doctor",
                    "Department",
                    "Bed",
                    "Admission Date",
                    "Reason",
                    "Status",
                  ].map((heading) => (
                    <th key={heading} className="p-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredAdmissions.map((admission) => (
                  <tr
                    key={admission._id}
                    className="border-b border-slate-100"
                  >
                    <td className="p-3">
                      <p className="font-medium">
                        {admission.patient?.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {admission.patient?.uhid}
                      </p>
                    </td>

                    <td className="p-3">
                      {admission.doctor?.name}
                    </td>

                    <td className="p-3">
                      {admission.department}
                    </td>

                    <td className="p-3">
                      {admission.bed?.wardName}
                      <p className="text-xs text-slate-500">
                        Room {admission.bed?.roomNumber},
                        Bed {admission.bed?.bedNumber}
                      </p>
                    </td>

                    <td className="p-3">
                      {new Date(
                        admission.admissionAt
                      ).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </td>

                    <td className="p-3">
                      {admission.reason}
                    </td>

                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 ${
                          admission.status === "Admitted"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {admission.status}
                      </span>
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