import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAppointments } from "../api/appointmentApi";
import {
  getConsultations,
  createConsultation,
} from "../api/consultationApi";
import getErrorMessage from "../utils/getErrorMessage";

const emptyMedicine = {
  medicine: "",
  dosage: "",
  frequency: "",
  duration: "",
};

const emptyForm = {
  symptoms: "",
  diagnosis: "",
  notes: "",
  advice: "",
  prescription: [],
};

const inputClass =
  "w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-teal-600";

const buttonClass =
  "rounded-lg bg-teal-700 px-4 py-2 text-white hover:bg-teal-800 disabled:opacity-50";

export default function Consultations() {
  const [appointments, setAppointments] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [appointmentData, consultationData] =
        await Promise.all([
          getAppointments({ status: "Checked-in" }),
          getConsultations(),
        ]);

      setAppointments(appointmentData.appointments);
      setConsultations(consultationData.consultations);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

 useEffect(() => {
  const timer = setTimeout(() => {
    loadData();
  }, 0);

  return () => clearTimeout(timer);
}, []);

  function startConsultation(appointment) {
    setSelected(appointment);
    setViewing(null);
    setForm({ ...emptyForm, prescription: [] });
  }

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function addMedicine() {
    setForm((previous) => ({
      ...previous,
      prescription: [
        ...previous.prescription,
        { ...emptyMedicine },
      ],
    }));
  }

  function updateMedicine(index, field, value) {
    setForm((previous) => ({
      ...previous,
      prescription: previous.prescription.map(
        (medicine, i) =>
          i === index
            ? { ...medicine, [field]: value }
            : medicine
      ),
    }));
  }

  function removeMedicine(index) {
    setForm((previous) => ({
      ...previous,
      prescription: previous.prescription.filter(
        (_, i) => i !== index
      ),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      form.symptoms.trim().length < 2 ||
      form.diagnosis.trim().length < 2
    ) {
      toast.error("Symptoms and diagnosis are required");
      return;
    }

    if (!window.confirm("Complete this consultation?")) {
      return;
    }

    setSaving(true);

    try {
      await createConsultation({
        appointment: selected._id,
        ...form,
      });

      toast.success("Consultation completed successfully");
      setSelected(null);
      await loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Consultation & Prescription
        </h1>
        <p className="mt-1 text-slate-500">
          Manage patient consultations and prescriptions.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
          <button
            onClick={loadData}
            className="ml-4 underline"
          >
            Retry
          </button>
        </div>
      )}

      {selected && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              Consultation: {selected.patient?.name}
            </h2>

            <button
              type="button"
              disabled={saving}
              onClick={() => setSelected(null)}
              className="text-slate-500"
            >
              Close
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["symptoms", "Symptoms", 2000],
              ["diagnosis", "Diagnosis", 2000],
              ["notes", "Clinical Notes", 3000],
              ["advice", "Advice", 2000],
            ].map(([field, label, maxLength]) => (
              <div key={field}>
                <label className="mb-2 block font-medium">
                  {label}
                </label>

                <textarea
                  className={inputClass}
                  rows={4}
                  value={form[field]}
                  maxLength={maxLength}
                  required={
                    field === "symptoms" ||
                    field === "diagnosis"
                  }
                  onChange={(event) =>
                    updateField(field, event.target.value)
                  }
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              Prescription
            </h3>

            <button
              type="button"
              onClick={addMedicine}
              disabled={form.prescription.length >= 30}
              className={buttonClass}
            >
              + Add Medicine
            </button>
          </div>

          {form.prescription.map((medicine, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-lg border border-slate-200 p-4 md:grid-cols-4"
            >
              {[
                ["medicine", "Medicine", 150],
                ["dosage", "Dosage", 100],
                ["frequency", "Frequency", 100],
                ["duration", "Duration", 100],
              ].map(([field, label, maxLength]) => (
                <div key={field}>
                  <label className="mb-1 block text-sm font-medium">
                    {label}
                  </label>

                  <input
                    className={inputClass}
                    value={medicine[field]}
                    maxLength={maxLength}
                    required
                    onChange={(event) =>
                      updateMedicine(
                        index,
                        field,
                        event.target.value
                      )
                    }
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() => removeMedicine(index)}
                className="text-left text-sm text-red-600"
              >
                Remove Medicine
              </button>
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className={buttonClass}
          >
            {saving
              ? "Saving..."
              : "Complete Consultation"}
          </button>
        </form>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold">
          Checked-in Appointments
        </h2>

        {loading ? (
          <p>Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p className="text-slate-500">
            No checked-in appointments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Patient",
                    "UHID",
                    "Doctor",
                    "Date",
                    "Time",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} className="p-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (
                  <tr
                    key={appointment._id}
                    className="border-b border-slate-100"
                  >
                    <td className="p-3">
                      {appointment.patient?.name}
                    </td>
                    <td className="p-3">
                      {appointment.patient?.uhid}
                    </td>
                    <td className="p-3">
                      {appointment.doctor?.name}
                    </td>
                    <td className="p-3">
                      {appointment.date}
                    </td>
                    <td className="p-3">
                      {appointment.startTime}
                    </td>
                    <td className="p-3">
                      <button
                        disabled={saving}
                        onClick={() =>
                          startConsultation(appointment)
                        }
                        className={buttonClass}
                      >
                        Start Consultation
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold">
          Completed Consultations
        </h2>

        {loading ? (
          <p>Loading consultations...</p>
        ) : consultations.length === 0 ? (
          <p className="text-slate-500">
            No completed consultations found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Patient",
                    "Doctor",
                    "Diagnosis",
                    "Date",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} className="p-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {consultations.map((consultation) => (
                  <tr
                    key={consultation._id}
                    className="border-b border-slate-100"
                  >
                    <td className="p-3">
                      {consultation.patient?.name}
                    </td>
                    <td className="p-3">
                      {consultation.doctor?.name}
                    </td>
                    <td className="p-3">
                      {consultation.diagnosis}
                    </td>
                    <td className="p-3">
                      {new Date(
                        consultation.createdAt
                      ).toLocaleDateString("en-IN")}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() =>
                          setViewing(consultation)
                        }
                        className="font-medium text-teal-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {viewing && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex justify-between">
            <h2 className="text-xl font-semibold">
              Consultation Details
            </h2>

            <button onClick={() => setViewing(null)}>
              Close
            </button>
          </div>

          <p>
            <strong>Patient:</strong>{" "}
            {viewing.patient?.name}
          </p>

          <p>
            <strong>Doctor:</strong>{" "}
            {viewing.doctor?.name}
          </p>

          <p>
            <strong>Symptoms:</strong> {viewing.symptoms}
          </p>

          <p>
            <strong>Diagnosis:</strong> {viewing.diagnosis}
          </p>

          <p>
            <strong>Notes:</strong> {viewing.notes || "-"}
          </p>

          <p>
            <strong>Advice:</strong> {viewing.advice || "-"}
          </p>

          <h3 className="font-semibold">Prescription</h3>

          {viewing.prescription?.length ? (
            viewing.prescription.map((medicine, index) => (
              <div
                key={index}
                className="rounded-lg bg-slate-50 p-3"
              >
                <p className="font-semibold">
                  {medicine.medicine}
                </p>
                <p className="text-sm text-slate-600">
                  {medicine.dosage} | {medicine.frequency} |{" "}
                  {medicine.duration}
                </p>
              </div>
            ))
          ) : (
            <p>No medicines prescribed.</p>
          )}
        </section>
      )}
    </div>
  );
}