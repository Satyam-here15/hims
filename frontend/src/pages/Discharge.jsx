import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
  getDischargeCandidates,
  getDischarges,
  createDischarge,
} from "../api/dischargeApi";

import formatCurrency from "../utils/formatCurrency";
import getErrorMessage from "../utils/getErrorMessage";

const emptyForm = {
  diagnosis: "",
  summary: "",
  advice: "",
  followUp: "",
};

const cardClass =
  "rounded-xl border border-slate-200 bg-white p-6";

const buttonClass =
  "rounded-lg bg-teal-700 px-4 py-2 text-white hover:bg-teal-800 disabled:opacity-50";

const inputClass =
  "w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-teal-600";

export default function Discharge() {
  const [candidates, setCandidates] = useState([]);
  const [discharges, setDischarges] = useState([]);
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
      const [candidateData, dischargeData] =
        await Promise.all([
          getDischargeCandidates(),
          getDischarges(),
        ]);

      setCandidates(candidateData.candidates);
      setDischarges(dischargeData.discharges);

      setSelected((previous) =>
        previous
          ? candidateData.candidates.find(
              (candidate) =>
                candidate._id === previous._id
            ) || null
          : null
      );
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

  function openDischarge(admission) {
    setSelected(admission);
    setViewing(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      Object.values(form).some(
        (value) => value.trim().length < 2
      )
    ) {
      toast.error("Complete all discharge fields");
      return;
    }

    if (
      !window.confirm(
        "Finalize discharge and release the allocated bed?"
      )
    ) {
      return;
    }

    setSaving(true);

    try {
      await createDischarge({
        admission: selected._id,
        ...form,
      });

      toast.success(
        "Patient discharged successfully"
      );

      setSelected(null);
      setForm(emptyForm);

      await loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  const bill = selected?.bill;

  const canDischarge =
    bill &&
    bill.items?.length > 0 &&
    bill.balance === 0 &&
    bill.paymentStatus === "Paid" &&
    !bill.finalized;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Discharge Management
          </h1>

          <p className="mt-1 text-slate-500">
            Review final bills and discharge patients.
          </p>
        </div>

        <button
          disabled={loading || saving}
          onClick={loadData}
          className={buttonClass}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
          <button
            onClick={loadData}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      )}

      {selected && (
        <section className={`${cardClass} space-y-5`}>
          <div className="flex justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Patient Discharge
              </h2>

              <p className="text-slate-500">
                {selected.patient?.name} —{" "}
                {selected.patient?.uhid}
              </p>
            </div>

            <button
              disabled={saving}
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>

          <div className="grid gap-4 rounded-lg bg-slate-50 p-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">
                Attending Doctor
              </p>

              <p className="font-medium">
                {selected.doctor?.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Allocated Bed
              </p>

              <p className="font-medium">
                {selected.bed?.wardName} —{" "}
                {selected.bed?.bedNumber}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Admission Date
              </p>

              <p className="font-medium">
                {new Date(
                  selected.admissionAt
                ).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}
              </p>
            </div>
          </div>

          <h3 className="text-lg font-semibold">
            Final Bill
          </h3>

          {!bill ? (
            <div className="rounded-lg bg-red-50 p-4 text-red-700">
              No bill found. Create the patient bill
              before discharge.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {[
                        "Category",
                        "Description",
                        "Quantity",
                        "Amount",
                      ].map((heading) => (
                        <th key={heading} className="p-3">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {bill.items.map((item) => (
                      <tr
                        key={item._id}
                        className="border-b border-slate-100"
                      >
                        <td className="p-3">
                          {item.category}
                        </td>

                        <td className="p-3">
                          {item.description}
                        </td>

                        <td className="p-3">
                          {item.quantity}
                        </td>

                        <td className="p-3">
                          {formatCurrency(item.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 rounded-lg bg-slate-50 p-5">
                {[
                  ["Subtotal", bill.subtotal],
                  ["Discount", bill.discount],
                  ["Grand Total", bill.grandTotal],
                  ["Paid Amount", bill.paidAmount],
                  ["Outstanding Balance", bill.balance],
                ].map(([label, amount]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-3"
                  >
                    <span>{label}</span>

                    <strong>
                      {formatCurrency(amount)}
                    </strong>
                  </div>
                ))}

                <div className="flex justify-between border-t border-slate-200 pt-3">
                  <span>Payment Status</span>

                  <strong
                    className={
                      bill.paymentStatus === "Paid"
                        ? "text-green-700"
                        : "text-red-600"
                    }
                  >
                    {bill.paymentStatus}
                  </strong>
                </div>
              </div>
            </>
          )}

          {!canDischarge ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              <p className="font-semibold">
                Discharge Blocked
              </p>

              <p className="mt-1 text-sm">
                A complete and fully paid bill is
                required before discharge.
              </p>
            </div>
          ) : (
            <div className="rounded-lg bg-green-50 p-4 text-green-700">
              Payment settled. Patient is eligible
              for discharge.
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <h3 className="text-lg font-semibold">
              Discharge Summary
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["diagnosis", "Final Diagnosis", 2000],
                ["summary", "Discharge Summary", 3000],
                ["advice", "Discharge Advice", 2000],
                ["followUp", "Follow-up", 1000],
              ].map(([field, label, maxLength]) => (
                <label
                  key={field}
                  className="block space-y-2"
                >
                  <span className="font-medium">
                    {label}
                  </span>

                  <textarea
                    required
                    rows={4}
                    maxLength={maxLength}
                    value={form[field]}
                    className={inputClass}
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

            <p className="text-sm text-slate-500">
              Discharge date and time will be recorded
              automatically.
            </p>

            <button
              type="submit"
              disabled={
                saving || loading || !canDischarge
              }
              className={buttonClass}
            >
              {saving
                ? "Discharging..."
                : "Finalize Discharge"}
            </button>
          </form>
        </section>
      )}

      <section className={cardClass}>
        <h2 className="mb-4 text-xl font-semibold">
          Current Inpatients
        </h2>

        {loading ? (
          <p>Loading patients...</p>
        ) : candidates.length === 0 ? (
          <p className="text-slate-500">
            No active admissions found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Patient",
                    "Doctor",
                    "Bed",
                    "Outstanding",
                    "Payment Status",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} className="p-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {candidates.map((admission) => (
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
                      {admission.bed?.wardName} —{" "}
                      {admission.bed?.bedNumber}
                    </td>

                    <td className="p-3">
                      {admission.bill
                        ? formatCurrency(
                            admission.bill.balance
                          )
                        : "No bill"}
                    </td>

                    <td className="p-3">
                      <span
                        className={
                          admission.bill?.paymentStatus ===
                          "Paid"
                            ? "font-medium text-green-700"
                            : "font-medium text-red-600"
                        }
                      >
                        {admission.bill?.paymentStatus ||
                          "Bill Pending"}
                      </span>
                    </td>

                    <td className="p-3">
                      <button
                        disabled={saving}
                        onClick={() =>
                          openDischarge(admission)
                        }
                        className={buttonClass}
                      >
                        Initiate Discharge
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={cardClass}>
        <h2 className="mb-4 text-xl font-semibold">
          Discharged Patients
        </h2>

        {loading ? (
          <p>Loading discharge records...</p>
        ) : discharges.length === 0 ? (
          <p className="text-slate-500">
            No discharged patients found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Patient",
                    "Discharge Date",
                    "Diagnosis",
                    "Final Bill",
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
                {discharges.map((discharge) => (
                  <tr
                    key={discharge._id}
                    className="border-b border-slate-100"
                  >
                    <td className="p-3">
                      {discharge.patient?.name}
                    </td>

                    <td className="p-3">
                      {new Date(
                        discharge.dischargeAt
                      ).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </td>

                    <td className="p-3">
                      {discharge.diagnosis}
                    </td>

                    <td className="p-3">
                      {formatCurrency(
                        discharge.bill?.grandTotal
                      )}
                    </td>

                    <td className="p-3">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                        Discharged
                      </span>
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() =>
                          setViewing(discharge)
                        }
                        className="font-medium text-teal-700"
                      >
                        View Summary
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
        <section className={`${cardClass} space-y-4`}>
          <div className="flex justify-between">
            <h2 className="text-xl font-semibold">
              Discharge Summary
            </h2>

            <button onClick={() => setViewing(null)}>
              Close
            </button>
          </div>

          {[
            ["Patient", viewing.patient?.name],
            ["Diagnosis", viewing.diagnosis],
            ["Summary", viewing.summary],
            ["Advice", viewing.advice],
            ["Follow-up", viewing.followUp],
            [
              "Final Bill",
              formatCurrency(viewing.bill?.grandTotal),
            ],
            [
              "Outstanding",
              formatCurrency(viewing.bill?.balance),
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="font-semibold">{label}</p>

              <p className="whitespace-pre-wrap text-slate-600">
                {value || "-"}
              </p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}