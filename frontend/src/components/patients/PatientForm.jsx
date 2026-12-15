import { useState } from "react";

import {
  X,
  Loader2,
  Save,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  createPatient,
  updatePatient,
} from "../../api/patientApi.js";

import getErrorMessage from "../../utils/getErrorMessage.js";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary-light disabled:opacity-60";

const bloodGroups = [
  "Unknown", "A+", "A-", "B+", "B-",
  "AB+", "AB-", "O+", "O-",
];

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>

      {children}
    </label>
  );
}

function PatientForm({
  patient = null,
  onClose,
  onSuccess,
}) {
  const isEditing = Boolean(patient);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: patient?.name || "",
    dateOfBirth:
      patient?.dateOfBirth?.slice(0, 10) || "",
    gender: patient?.gender || "",
    phone: patient?.phone || "",
    email: patient?.email || "",
    bloodGroup: patient?.bloodGroup || "Unknown",
    address: patient?.address || "",
    emergencyContact: {
      name: patient?.emergencyContact?.name || "",
      phone: patient?.emergencyContact?.phone || "",
      relationship:
        patient?.emergencyContact?.relationship || "",
    },
    allergies: patient?.allergies || "",
    medicalHistory: patient?.medicalHistory || "",
  });

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleEmergencyChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      emergencyContact: {
        ...previous.emergencyContact,
        [name]: value,
      },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const data = isEditing
        ? await updatePatient(patient._id, form)
        : await createPatient(form);

      toast.success(data.message);

      onSuccess(data.patient);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="flex items-center justify-between border-b border-slate-200 p-5 sm:p-6">

        <div>
          <h2 className="text-xl font-bold">
            {isEditing
              ? "Edit patient"
              : "Register new patient"}
          </h2>

          <p className="mt-1 text-xs text-text-muted">
            {isEditing
              ? patient.uhid
              : "UHID will be generated automatically."}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close patient form"
          className="rounded-lg p-2 hover:bg-slate-100"
        >
          <X size={22} />
        </button>

      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 p-5 sm:p-6"
      >

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-danger"
          >
            {error}
          </div>
        )}

        <fieldset
          disabled={submitting}
          className="space-y-6"
        >

          <h3 className="font-semibold text-secondary">
            Personal information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">

            <Field label="Full name *">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                minLength={2}
                maxLength={100}
                required
                className={inputClass}
              />
            </Field>

            <Field label="Date of birth *">
              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                max={today}
                required
                className={inputClass}
              />
            </Field>

            <Field label="Gender *">
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </Field>

            <Field label="Blood group">
              <select
                name="bloodGroup"
                value={form.bloodGroup}
                onChange={handleChange}
                className={inputClass}
              >
                {bloodGroups.map((group) => (
                  <option key={group}>{group}</option>
                ))}
              </select>
            </Field>

            <Field label="Phone number *">
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                pattern="[0-9]{10}"
                maxLength={10}
                inputMode="numeric"
                required
                className={inputClass}
              />
            </Field>

            <Field label="Email address">
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                maxLength={254}
                className={inputClass}
              />
            </Field>

          </div>

          <Field label="Address">
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={2}
              maxLength={500}
              className={inputClass}
            />
          </Field>

          <h3 className="border-t border-slate-200 pt-5 font-semibold text-secondary">
            Emergency contact
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <Field label="Contact name">
              <input
                name="name"
                value={form.emergencyContact.name}
                onChange={handleEmergencyChange}
                maxLength={100}
                className={inputClass}
              />
            </Field>

            <Field label="Contact phone">
              <input
                type="tel"
                name="phone"
                value={form.emergencyContact.phone}
                onChange={handleEmergencyChange}
                pattern="[0-9]{10}"
                maxLength={10}
                className={inputClass}
              />
            </Field>

            <Field label="Relationship">
              <input
                name="relationship"
                value={form.emergencyContact.relationship}
                onChange={handleEmergencyChange}
                maxLength={50}
                className={inputClass}
              />
            </Field>

          </div>

          <h3 className="border-t border-slate-200 pt-5 font-semibold text-secondary">
            Medical information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">

            <Field label="Known allergies">
              <textarea
                name="allergies"
                value={form.allergies}
                onChange={handleChange}
                maxLength={1000}
                rows={3}
                className={inputClass}
              />
            </Field>

            <Field label="Medical history">
              <textarea
                name="medicalHistory"
                value={form.medicalHistory}
                onChange={handleChange}
                maxLength={2000}
                rows={3}
                className={inputClass}
              />
            </Field>

          </div>

        </fieldset>

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-lg bg-primary-dark px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {submitting
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Register patient"}
          </button>

        </div>

      </form>

    </section>
  );
}

export default PatientForm;