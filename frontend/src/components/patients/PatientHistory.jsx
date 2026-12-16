import { useEffect, useState } from "react";

import { getPatientHistory } from "../../api/patientApi.js";
import formatCurrency from "../../utils/formatCurrency";
import getErrorMessage from "../../utils/getErrorMessage";

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  });
}

function HistoryTable({ title, columns, rows }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="mb-4 text-lg font-semibold">
        {title}
      </h3>

      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">
          No records found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="p-3">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-slate-100"
                >
                  {row.values.map((value, index) => (
                    <td key={index} className="p-3">
                      {value ?? "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function PatientHistory({ patientId }) {
  const [history, setHistory] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHistory() {
      setLoading(true);
      setError("");
      setHistory(null);

      try {
        const data = await getPatientHistory(
          patientId,
          controller.signal
        );

        setHistory(data.history);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (patientId) loadHistory();

    return () => controller.abort();
  }, [patientId]);

  if (loading) {
    return <p>Loading patient history...</p>;
  }

  if (error) {
    return (
      <p className="rounded-lg bg-red-50 p-4 text-red-700">
        {error}
      </p>
    );
  }

  if (!history) return null;

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">
        Patient History
      </h2>

      <HistoryTable
        title="Appointment History"
        columns={[
          "Date",
          "Time",
          "Doctor",
          "Department",
          "Status",
        ]}
        rows={history.appointments.map((entry) => ({
          id: entry._id,
          values: [
            entry.date,
            entry.startTime,
            entry.doctor?.name,
            entry.department,
            entry.status,
          ],
        }))}
      />

      <HistoryTable
        title="Admission History"
        columns={[
          "Admission Date",
          "Doctor",
          "Bed",
          "Reason",
          "Status",
        ]}
        rows={history.admissions.map((entry) => ({
          id: entry._id,
          values: [
            formatDate(entry.admissionAt),
            entry.doctor?.name,
            entry.bed?.bedNumber,
            entry.reason,
            entry.status,
          ],
        }))}
      />

      {history.canViewBilling && (
        <HistoryTable
          title="Billing History"
          columns={[
            "Date",
            "Total",
            "Paid",
            "Balance",
            "Status",
          ]}
          rows={history.bills.map((entry) => ({
            id: entry._id,
            values: [
              formatDate(entry.createdAt),
              formatCurrency(entry.grandTotal),
              formatCurrency(entry.paidAmount),
              formatCurrency(entry.balance),
              entry.paymentStatus,
            ],
          }))}
        />
      )}

      <HistoryTable
        title="Discharge History"
        columns={[
          "Discharge Date",
          "Diagnosis",
          "Summary",
          "Advice",
          "Follow-up",
        ]}
        rows={history.discharges.map((entry) => ({
          id: entry._id,
          values: [
            formatDate(entry.dischargeAt),
            entry.diagnosis,
            entry.summary,
            entry.advice,
            entry.followUp,
          ],
        }))}
      />
    </div>
  );
}