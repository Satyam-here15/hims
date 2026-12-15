
import { useEffect, useState } from "react";

import {
  X,
  Save,
  Loader2,
  Stethoscope,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  createDoctor,
  updateDoctor,
  getDoctorUsers,
} from "../../api/doctorApi.js";

import {
  DEPARTMENTS,
  CONSULTATION_DURATIONS,
} from "../../utils/doctorConstants.js";

import {
  calculateWorkingMinutes,
} from "../../utils/doctorUtils.js";

import getErrorMessage from "../../utils/getErrorMessage.js";

import AvailabilitySelector from "./AvailabilitySelector.jsx";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-text-primary">
        {label}
      </span>

      {children}
    </label>
  );
}

function DoctorForm({
  doctor = null,
  onClose,
  onSuccess,
}) {
  const isEditing = Boolean(doctor);

  const linkedUserId =
    doctor?.user?._id ||
    doctor?.user ||
    "";

  const [formData, setFormData] = useState({
    name: doctor?.name ?? "",
    department: doctor?.department ?? "",
    specialization: doctor?.specialization ?? "",
    qualification: doctor?.qualification ?? "",
    experience: doctor?.experience ?? "",
    phone: doctor?.phone ?? "",
    email: doctor?.email ?? "",
    consultationFee: doctor?.consultationFee ?? "",
    consultationDuration:
      doctor?.consultationDuration ?? 30,
    availability: doctor?.availability ?? [],
    user: linkedUserId,
    active: doctor?.active ?? true,
  });

  const [doctorUsers, setDoctorUsers] =
    useState([]);

  const [loadingUsers, setLoadingUsers] =
    useState(true);

  const [usersError, setUsersError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  // Retrieve eligible doctor login accounts
  useEffect(() => {
    const controller = new AbortController();

    const fetchUsers = async () => {
      try {
        const data = await getDoctorUsers(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setDoctorUsers(data.users);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setUsersError(
            getErrorMessage(error)
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingUsers(false);
        }
      }
    };

    fetchUsers();

    return () => controller.abort();
  }, []);

  // Handle normal input changes
  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // Handle weekly availability changes
  const handleAvailabilityChange = (
    availability
  ) => {
    setFormData((previous) => ({
      ...previous,
      availability,
    }));
  };

  // Validate and prepare API payload
  const preparePayload = () => {
    if (
      formData.experience === "" ||
      formData.consultationFee === ""
    ) {
      throw new Error(
        "Experience and consultation fee are required"
      );
    }

    const experience = Number(
      formData.experience
    );

    const consultationFee = Number(
      formData.consultationFee
    );

    const consultationDuration = Number(
      formData.consultationDuration
    );

    if (
      !Number.isInteger(experience) ||
      experience < 0 ||
      experience > 70
    ) {
      throw new Error(
        "Experience must be a whole number between 0 and 70"
      );
    }

    if (
      !Number.isFinite(consultationFee) ||
      consultationFee < 0 ||
      consultationFee > 1000000
    ) {
      throw new Error(
        "Enter a valid consultation fee"
      );
    }

    if (
      Math.abs(
        consultationFee * 100 -
          Math.round(consultationFee * 100)
      ) > 0.000001
    ) {
      throw new Error(
        "Consultation fee can have at most two decimal places"
      );
    }

    if (
      !CONSULTATION_DURATIONS.includes(
        consultationDuration
      )
    ) {
      throw new Error(
        "Invalid consultation duration"
      );
    }

    for (const schedule of formData.availability) {
      const workingMinutes =
        calculateWorkingMinutes(
          schedule.startTime,
          schedule.endTime
        );

      if (
        workingMinutes <
        consultationDuration
      ) {
        throw new Error(
          `${schedule.day}: Working hours must accommodate at least one consultation`
        );
      }
    }

    const payload = {
      name: formData.name.trim(),
      department: formData.department.trim(),
      specialization:
        formData.specialization.trim(),
      qualification:
        formData.qualification.trim(),
      experience,
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      consultationFee,
      consultationDuration,
      availability:
        formData.availability.map(
          (schedule) => ({
            day: schedule.day,
            startTime: schedule.startTime,
            endTime: schedule.endTime,
          })
        ),
      active: formData.active,
    };

    // Only include a selected login account
    if (formData.user) {
      payload.user = formData.user;
    }

    return payload;
  };

  // Submit registration or update request
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    try {
      const payload = preparePayload();

      setSubmitting(true);

      const data = isEditing
        ? await updateDoctor(
            doctor._id,
            payload
          )
        : await createDoctor(payload);

      toast.success(
        data.message ||
          (isEditing
            ? "Doctor updated successfully"
            : "Doctor registered successfully")
      );

      onSuccess(data.doctor);
    } catch (error) {
      const message =
        getErrorMessage(error);

      setError(message);

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Form header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary-light p-3 text-primary">
            <Stethoscope size={24} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              {isEditing
                ? "Edit Doctor"
                : "Register Doctor"}
            </h2>

            <p className="mt-1 text-sm text-text-muted">
              {isEditing
                ? "Update doctor information and availability"
                : "Add a doctor to the hospital directory"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close doctor form"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 p-5"
      >
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <fieldset
          disabled={submitting}
          className="space-y-6"
        >
          {/* Professional information */}
          <section>
            <h3 className="mb-4 font-semibold text-text-primary">
              Professional Information
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Full name *">
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Dr. Demo Sharma"
                  className={inputClass}
                />
              </Field>

              <Field label="Department *">
                <input
                  name="department"
                  list="doctor-departments"
                  value={formData.department}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Select or enter department"
                  className={inputClass}
                />

                <datalist id="doctor-departments">
                  {DEPARTMENTS.map(
                    (department) => (
                      <option
                        key={department}
                        value={department}
                      />
                    )
                  )}
                </datalist>
              </Field>

              <Field label="Specialization *">
                <input
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Cardiologist"
                  className={inputClass}
                />
              </Field>

              <Field label="Qualification *">
                <input
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={150}
                  placeholder="MBBS, MD"
                  className={inputClass}
                />
              </Field>

              <Field label="Experience (years) *">
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  required
                  min={0}
                  max={70}
                  step={1}
                  placeholder="0"
                  className={inputClass}
                />
              </Field>

              <Field label="Phone number *">
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{10}"
                  maxLength={10}
                  inputMode="numeric"
                  placeholder="10-digit phone number"
                  className={inputClass}
                />
              </Field>

              <Field label="Email address">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  maxLength={254}
                  placeholder="doctor@example.com"
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          {/* Consultation information */}
          <section className="border-t border-slate-200 pt-5">
            <h3 className="mb-4 font-semibold text-text-primary">
              Consultation Details
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Consultation fee (₹) *">
                <input
                  type="number"
                  name="consultationFee"
                  value={formData.consultationFee}
                  onChange={handleChange}
                  required
                  min={0}
                  max={1000000}
                  step="0.01"
                  placeholder="500"
                  className={inputClass}
                />
              </Field>

              <Field label="Consultation duration *">
                <select
                  name="consultationDuration"
                  value={
                    formData.consultationDuration
                  }
                  onChange={handleChange}
                  className={inputClass}
                >
                  {CONSULTATION_DURATIONS.map(
                    (duration) => (
                      <option
                        key={duration}
                        value={duration}
                      >
                        {duration} minutes
                      </option>
                    )
                  )}
                </select>
              </Field>
            </div>
          </section>

          {/* Staff account association */}
          <section className="border-t border-slate-200 pt-5">
            <h3 className="mb-4 font-semibold text-text-primary">
              Staff Account & Status
            </h3>

            <Field label="Linked login account (optional)">
              <select
                name="user"
                value={formData.user}
                onChange={handleChange}
                disabled={
                  loadingUsers ||
                  Boolean(usersError)
                }
                className={inputClass}
              >
                <option
                  value=""
                  disabled={Boolean(linkedUserId)}
                >
                  {loadingUsers
                    ? "Loading accounts..."
                    : "No linked account"}
                </option>

                {linkedUserId && (
                  <option value={linkedUserId}>
                    {doctor?.user?.name ||
                      "Currently linked account"}
                    {doctor?.user?.email
                      ? ` (${doctor.user.email})`
                      : ""}
                  </option>
                )}

                {doctorUsers
                  .filter(
                    (user) =>
                      user._id !== linkedUserId
                  )
                  .map((user) => (
                    <option
                      key={user._id}
                      value={user._id}
                    >
                      {user.name} ({user.email})
                    </option>
                  ))}
              </select>
            </Field>

            {usersError && (
              <p className="mt-2 text-sm text-danger">
                Unable to load staff accounts:
                {" "}
                {usersError}
              </p>
            )}

            {!loadingUsers &&
              !usersError &&
              doctorUsers.length === 0 && (
                <p className="mt-2 text-xs text-text-muted">
                  No unlinked doctor accounts
                  are currently available.
                </p>
              )}

            <p className="mt-2 text-xs text-text-muted">
              Linking an account allows the doctor
              to access assigned clinical workflows.
            </p>

            <label className="mt-4 flex items-center gap-3">
              <input
                type="checkbox"
                name="active"
                checked={formData.active}
                onChange={handleChange}
                className="h-4 w-4 accent-teal-600"
              />

              <span className="text-sm font-medium">
                Active doctor
              </span>
            </label>
          </section>

          {/* Weekly availability */}
          <AvailabilitySelector
            availability={formData.availability}
            consultationDuration={Number(
              formData.consultationDuration
            )}
            onChange={handleAvailabilityChange}
            disabled={submitting}
          />
        </fieldset>

        {/* Form actions */}
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <Loader2
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {submitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Register Doctor"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default DoctorForm;
