
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Plus,
  X,
  Loader2,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getAppointments,
  getAvailableSlots,
  createAppointment,
  updateAppointmentStatus,
} from "../api/appointmentApi.js";

import { getPatients } from "../api/patientApi.js";
import { getDoctors } from "../api/doctorApi.js";

import useAuth from "../hooks/useAuth.js";
import getErrorMessage from "../utils/getErrorMessage.js";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100";

const statuses = [
  "Booked",
  "Confirmed",
  "Checked-in",
  "Completed",
  "Cancelled",
];

const statusColors = {
  Booked: "bg-blue-100 text-blue-700",
  Confirmed: "bg-teal-100 text-teal-700",
  "Checked-in": "bg-amber-100 text-amber-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

const transitions = {
  Booked: ["Confirmed", "Cancelled"],
  Confirmed: ["Checked-in", "Cancelled"],
  "Checked-in": ["Cancelled"],
  Completed: [],
  Cancelled: [],
};

function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">
        {label}
      </span>

      {children}
    </label>
  );
}

// Appointment booking form
function AppointmentForm({ onClose, onSuccess }) {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);

  const [patientSearch, setPatientSearch] = useState("");

  const [formData, setFormData] = useState({
    patient: "",
    doctor: "",
    date: getToday(),
    startTime: "",
    reason: "",
  });

  const [loadingPatients, setLoadingPatients] =
    useState(true);

  const [loadingDoctors, setLoadingDoctors] =
    useState(true);

  const [loadingSlots, setLoadingSlots] =
    useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [patientError, setPatientError] = useState("");
  const [doctorError, setDoctorError] = useState("");
  const [slotError, setSlotError] = useState("");
  const [slotRefresh, setSlotRefresh] = useState(0);

  // Search patients
  useEffect(() => {
    const controller = new AbortController();

    const fetchPatients = async () => {
      setLoadingPatients(true);
      setPatientError("");

      try {
        const data = await getPatients(
          {
            search: patientSearch,
            limit: 100,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          setPatients(data.patients);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setPatientError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingPatients(false);
        }
      }
    };

    const timer = setTimeout(fetchPatients, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [patientSearch]);

  // Retrieve active doctors
  useEffect(() => {
    const controller = new AbortController();

    const fetchDoctors = async () => {
      try {
        const data = await getDoctors(
          {
            active: true,
            limit: 100,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          setDoctors(data.doctors);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setDoctorError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingDoctors(false);
        }
      }
    };

    fetchDoctors();

    return () => controller.abort();
  }, []);

  const selectedDoctor = doctors.find(
    (doctor) => doctor._id === formData.doctor
  );

  // Fetch available slots whenever doctor or date changes
  useEffect(() => {
    if (!formData.doctor || !formData.date) {
      return;
    }

    const controller = new AbortController();

    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSlotError("");
      setSlots([]);

      try {
        const data = await getAvailableSlots(
          formData.doctor,
          formData.date,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setSlots(data.slots);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSlotError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSlots(false);
        }
      }
    };

    fetchSlots();

    return () => controller.abort();
  }, [formData.doctor, formData.date, slotRefresh]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "doctor" || name === "date") {
      setSlots([]);
      setSlotError("");
      setLoadingSlots(false);

      setFormData((previous) => ({
        ...previous,
        [name]: value,
        startTime: "",
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (
      !formData.patient ||
      !formData.doctor ||
      !formData.date ||
      !formData.startTime ||
      formData.reason.trim().length < 2
    ) {
      setError("Please complete all required fields");
      return;
    }

    try {
      setSubmitting(true);

      const data = await createAppointment({
        ...formData,
        reason: formData.reason.trim(),
      });

      toast.success(data.message);

      onSuccess();
    } catch (error) {
      const message = getErrorMessage(error);

      setError(message);
      toast.error(message);

      // Refresh slots if another user booked the slot
      if (error.response?.status === 409) {
        setFormData((previous) => ({
          ...previous,
          startTime: "",
        }));

        setSlotRefresh((previous) => previous + 1);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <div>
          <h2 className="text-lg font-semibold">
            Book Appointment
          </h2>

          <p className="mt-1 text-sm text-text-muted">
            Select a patient, doctor and available slot.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close appointment form"
          className="rounded-lg p-2 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-5">
        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <fieldset
          disabled={submitting}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <Field label="Search patient">
            <input
              type="search"
              value={patientSearch}
              onChange={(event) => {
                setPatientSearch(event.target.value);

                setFormData((previous) => ({
                  ...previous,
                  patient: "",
                }));
              }}
              placeholder="Search by name, UHID or phone"
              maxLength={100}
              className={inputClass}
            />
          </Field>

          <Field label="Patient *">
            <select
              name="patient"
              value={formData.patient}
              onChange={handleChange}
              disabled={loadingPatients || Boolean(patientError)}
              required
              className={inputClass}
            >
              <option value="">
                {loadingPatients
                  ? "Loading patients..."
                  : "Select patient"}
              </option>

              {patients.map((patient) => (
                <option
                  key={patient._id}
                  value={patient._id}
                >
                  {patient.name} — {patient.uhid}
                </option>
              ))}
            </select>

            {patientError && (
              <span className="text-xs text-danger">
                {patientError}
              </span>
            )}
          </Field>

          <Field label="Doctor *">
            <select
              name="doctor"
              value={formData.doctor}
              onChange={handleChange}
              disabled={loadingDoctors || Boolean(doctorError)}
              required
              className={inputClass}
            >
              <option value="">
                {loadingDoctors
                  ? "Loading doctors..."
                  : "Select doctor"}
              </option>

              {doctors.map((doctor) => (
                <option
                  key={doctor._id}
                  value={doctor._id}
                >
                  {doctor.name} — {doctor.department}
                </option>
              ))}
            </select>

            {doctorError && (
              <span className="text-xs text-danger">
                {doctorError}
              </span>
            )}
          </Field>

          <Field label="Department">
            <input
              value={selectedDoctor?.department || ""}
              readOnly
              placeholder="Automatically selected"
              className={`${inputClass} bg-slate-50`}
            />
          </Field>

          <Field label="Appointment date *">
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={getToday()}
              required
              className={inputClass}
            />
          </Field>

          <Field label="Available time slot (IST) *">
            <select
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              disabled={
                !formData.doctor ||
                !formData.date ||
                loadingSlots ||
                slots.length === 0
              }
              required
              className={inputClass}
            >
              <option value="">
                {loadingSlots
                  ? "Loading slots..."
                  : "Select time slot"}
              </option>

              {slots.map((slot) => (
                <option
                  key={slot.startTime}
                  value={slot.startTime}
                >
                  {slot.startTime} – {slot.endTime}
                </option>
              ))}
            </select>

            {slotError ? (
              <span className="mt-1 block text-xs text-danger">
                {slotError}
              </span>
            ) : (
              formData.doctor &&
              formData.date &&
              !loadingSlots &&
              slots.length === 0 && (
                <span className="mt-1 block text-xs text-amber-600">
                  No available slots. Choose another date.
                </span>
              )
            )}
          </Field>

          <div className="md:col-span-2">
            <Field label="Reason for visit *">
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={500}
                rows={3}
                placeholder="Enter reason for consultation"
                className={inputClass}
              />
            </Field>
          </div>

          {selectedDoctor && (
            <div className="rounded-lg bg-teal-50 p-3 text-sm text-teal-800 md:col-span-2">
              Consultation fee: ₹
              {selectedDoctor.consultationFee.toLocaleString("en-IN")}
              {" | "}
              Duration: {selectedDoctor.consultationDuration} minutes
            </div>
          )}
        </fieldset>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              submitting ||
              loadingSlots ||
              loadingPatients ||
              loadingDoctors ||
              !formData.startTime
            }
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {submitting && (
              <Loader2 size={16} className="animate-spin" />
            )}

            {submitting ? "Booking..." : "Book Appointment"}
          </button>
        </div>
      </form>
    </section>
  );
}

// Main appointments page
function Appointments() {
  const { hasRole } = useAuth();

  const canManage = hasRole("Admin", "Reception");

  const [appointments, setAppointments] = useState([]);
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAppointments = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getAppointments(
          { date, status },
          controller.signal
        );

        if (!controller.signal.aborted) {
          setAppointments(data.appointments);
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

    fetchAppointments();

    return () => controller.abort();
  }, [date, status, refreshKey]);

  const handleSuccess = () => {
    setShowForm(false);
    setDate("");
    setStatus("");
    setRefreshKey((previous) => previous + 1);
  };

  const handleStatusChange = async (id, newStatus) => {
    if (updatingId) return;

    if (
      newStatus === "Cancelled" &&
      !window.confirm("Cancel this appointment?")
    ) {
      return;
    }

    try {
      setUpdatingId(id);

      const data = await updateAppointmentStatus(
        id,
        newStatus
      );

      toast.success(data.message);

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      toast.error(getErrorMessage(error));

      setRefreshKey((previous) => previous + 1);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Appointments
          </h1>

          <p className="mt-1 text-sm text-text-muted">
            Manage patient appointments and visit status.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            disabled={showForm}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
          >
            <Plus size={18} />
            Book Appointment
          </button>
        )}
      </div>

      {canManage && showForm && (
        <AppointmentForm
          onClose={() => setShowForm(false)}
          onSuccess={handleSuccess}
        />
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-semibold">
            Appointment Directory
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              aria-label="Filter by appointment date"
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter by status"
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            >
              <option value="">All statuses</option>

              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setDate(getToday())}
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            >
              Today
            </button>

            <button
              type="button"
              onClick={() => {
                setDate("");
                setStatus("");
              }}
              className="text-sm font-medium text-primary"
            >
              Clear filters
            </button>

            <button
              type="button"
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
              aria-label="Refresh appointments"
              className="rounded-lg border border-slate-300 p-2.5"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16">
            <Loader2
              size={25}
              className="animate-spin text-primary"
            />

            <span className="text-sm text-text-muted">
              Loading appointments...
            </span>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16">
            <CalendarDays
              size={36}
              className="text-slate-400"
            />

            <p className="text-sm text-text-muted">
              No appointments found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Patient</th>
                  <th className="px-5 py-4">Doctor</th>
                  <th className="px-5 py-4">Date & Time</th>
                  <th className="px-5 py-4">Reason</th>
                  <th className="px-5 py-4">Status</th>

                  {canManage && (
                    <th className="px-5 py-4">Actions</th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {appointments.map((appointment) => (
                  <tr
                    key={appointment._id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {appointment.patient?.name || "Unknown"}
                      </p>

                      <p className="mt-1 text-xs text-text-muted">
                        {appointment.patient?.uhid}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {appointment.doctor?.name || "Unknown"}
                      </p>

                      <p className="mt-1 text-xs text-text-muted">
                        {appointment.department}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p>{appointment.date}</p>

                      <p className="mt-1 text-xs text-text-muted">
                        {appointment.startTime} – {appointment.endTime}
                      </p>
                    </td>

                    <td className="max-w-[220px] break-words px-5 py-4">
                      {appointment.reason}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          statusColors[appointment.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </td>

                    {canManage && (
                      <td className="px-5 py-4">
                        {transitions[appointment.status]?.length > 0 ? (
                          <select
                            value=""
                            disabled={Boolean(updatingId)}
                            aria-label="Update appointment status"
                            onChange={(event) => {
                              if (event.target.value) {
                                handleStatusChange(
                                  appointment._id,
                                  event.target.value
                                );
                              }
                            }}
                            className="rounded-lg border border-slate-300 px-2 py-2 text-xs"
                          >
                            <option value="">
                              {updatingId === appointment._id
                                ? "Updating..."
                                : "Update status"}
                            </option>

                            {transitions[appointment.status].map(
                              (item) => (
                                <option key={item} value={item}>
                                  {item === "Confirmed"
                                    ? "Confirm"
                                    : item === "Checked-in"
                                      ? "Check in"
                                      : "Cancel"}
                                </option>
                              )
                            )}
                          </select>
                        ) : (
                          <span className="text-xs text-text-muted">
                            No actions
                          </span>
                        )}
                      </td>
                    )}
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

export default Appointments;
