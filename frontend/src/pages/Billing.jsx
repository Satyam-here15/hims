import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
  getBillableAdmissions,
  getBills,
  getBillById,
  createBill,
  addBillItem,
  updateDiscount,
  recordPayment,
} from "../api/billingApi";

import getErrorMessage from "../utils/getErrorMessage";
import formatCurrency from "../utils/formatCurrency";

const categories = [
  "Consultation",
  "Room/Bed",
  "Procedure",
  "Lab",
  "Pharmacy",
  "Other",
];

const modes = [
  "Cash",
  "Card",
  "UPI",
  "Bank Transfer",
];

const emptyItem = {
  category: "Consultation",
  description: "",
  quantity: "1",
  unitPrice: "",
};

const emptyPayment = {
  amount: "",
  mode: "Cash",
  reference: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 p-3";

const buttonClass =
  "rounded-lg bg-teal-700 px-4 py-2 text-white disabled:opacity-50";

const cardClass =
  "rounded-xl border border-slate-200 bg-white p-6";

const statusColors = {
  Unpaid: "bg-red-100 text-red-700",
  "Partially Paid": "bg-amber-100 text-amber-700",
  Paid: "bg-green-100 text-green-700",
};

export default function Billing() {
  const [bills, setBills] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [admissionId, setAdmissionId] = useState("");
  const [selected, setSelected] = useState(null);
  const [payments, setPayments] = useState([]);

  const [item, setItem] = useState(emptyItem);
  const [payment, setPayment] = useState(emptyPayment);
  const [discount, setDiscount] = useState("0");

  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [billData, admissionData] =
        await Promise.all([
          getBills(),
          getBillableAdmissions(),
        ]);

      setBills(billData.bills);
      setAdmissions(admissionData.admissions);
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

  async function openBill(id) {
    try {
      const data = await getBillById(id);

      setSelected(data.bill);
      setPayments(data.payments);
      setDiscount(String(data.bill.discount / 100));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const data = await createBill({
        admission: admissionId,
      });

      toast.success("Bill created successfully");
      setAdmissionId("");

      await loadData();
      await openBill(data.bill._id);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleAddItem(event) {
    event.preventDefault();
    setSaving(true);

    try {
      await addBillItem(selected._id, {
        category: item.category,
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Math.round(
          Number(item.unitPrice) * 100
        ),
      });

      toast.success("Bill item added");
      setItem(emptyItem);

      await openBill(selected._id);
      await loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleDiscount(event) {
    event.preventDefault();
    setSaving(true);

    try {
      await updateDiscount(
        selected._id,
        Math.round(Number(discount) * 100)
      );

      toast.success("Discount updated");

      await openBill(selected._id);
      await loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handlePayment(event) {
    event.preventDefault();

    if (
      !window.confirm(
        "Confirm recording this payment?"
      )
    ) {
      return;
    }

    setSaving(true);

    try {
      await recordPayment(selected._id, {
        amount: Math.round(
          Number(payment.amount) * 100
        ),
        mode: payment.mode,
        reference: payment.reference,
      });

      toast.success("Payment recorded successfully");
      setPayment(emptyPayment);

      await openBill(selected._id);
      await loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  const availableAdmissions = admissions.filter(
    (admission) =>
      !bills.some(
        (bill) =>
          bill.admission?._id === admission._id
      )
  );

  const filteredBills = bills.filter((bill) => {
    const matchesStatus =
      !filter || bill.paymentStatus === filter;

    const text = `
      ${bill.patient?.name || ""}
      ${bill.patient?.uhid || ""}
    `.toLowerCase();

    return (
      matchesStatus &&
      text.includes(search.toLowerCase())
    );
  });

  const editable =
    selected?.admission?.status === "Admitted";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          Billing & Payments
        </h1>

        <p className="mt-1 text-slate-500">
          Manage patient bills and outstanding payments.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          [
            "Total Billed",
            bills.reduce(
              (sum, bill) => sum + bill.grandTotal,
              0
            ),
          ],
          [
            "Total Received",
            bills.reduce(
              (sum, bill) => sum + bill.paidAmount,
              0
            ),
          ],
          [
            "Outstanding Balance",
            bills.reduce(
              (sum, bill) => sum + bill.balance,
              0
            ),
          ],
        ].map(([label, amount]) => (
          <div key={label} className={cardClass}>
            <p className="text-sm text-slate-500">
              {label}
            </p>

            <p className="mt-2 text-2xl font-bold">
              {formatCurrency(amount)}
            </p>
          </div>
        ))}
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

      <form
        onSubmit={handleCreate}
        className={`${cardClass} space-y-4`}
      >
        <h2 className="text-xl font-semibold">
          Create Patient Bill
        </h2>

        <label className="block space-y-2">
          <span>Select Active Admission</span>

          <select
            required
            value={admissionId}
            onChange={(event) =>
              setAdmissionId(event.target.value)
            }
            className={inputClass}
          >
            <option value="">
              Select admitted patient
            </option>

            {availableAdmissions.map((admission) => (
              <option
                key={admission._id}
                value={admission._id}
              >
                {admission.patient?.name} —{" "}
                {admission.patient?.uhid}
              </option>
            ))}
          </select>
        </label>

        <button
          disabled={
            saving || loading || !admissionId
          }
          className={buttonClass}
        >
          Create Bill
        </button>
      </form>

      {selected && (
        <section className={`${cardClass} space-y-6`}>
          <div className="flex justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Bill Details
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

          {editable && (
            <form
              onSubmit={handleAddItem}
              className="space-y-4 rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">
                Add Bill Item
              </h3>

              <div className="grid gap-3 md:grid-cols-4">
                <label>
                  Category

                  <select
                    className={inputClass}
                    value={item.category}
                    onChange={(event) =>
                      setItem({
                        ...item,
                        category: event.target.value,
                      })
                    }
                  >
                    {categories.map((category) => (
                      <option key={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Description

                  <input
                    required
                    maxLength={200}
                    className={inputClass}
                    value={item.description}
                    onChange={(event) =>
                      setItem({
                        ...item,
                        description: event.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Quantity

                  <input
                    required
                    type="number"
                    min="1"
                    max="1000"
                    step="1"
                    className={inputClass}
                    value={item.quantity}
                    onChange={(event) =>
                      setItem({
                        ...item,
                        quantity: event.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Unit Price (₹)

                  <input
                    required
                    type="number"
                    min="0"
                    max="1000000"
                    step="0.01"
                    className={inputClass}
                    value={item.unitPrice}
                    onChange={(event) =>
                      setItem({
                        ...item,
                        unitPrice: event.target.value,
                      })
                    }
                  />
                </label>
              </div>

              <button
                disabled={saving}
                className={buttonClass}
              >
                Add Item
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Category",
                    "Description",
                    "Quantity",
                    "Unit Price",
                    "Amount",
                  ].map((heading) => (
                    <th key={heading} className="p-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {selected.items.map((line) => (
                  <tr
                    key={line._id}
                    className="border-b border-slate-100"
                  >
                    <td className="p-3">
                      {line.category}
                    </td>
                    <td className="p-3">
                      {line.description}
                    </td>
                    <td className="p-3">
                      {line.quantity}
                    </td>
                    <td className="p-3">
                      {formatCurrency(line.unitPrice)}
                    </td>
                    <td className="p-3">
                      {formatCurrency(line.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {selected.items.length === 0 && (
              <p className="p-4 text-slate-500">
                No bill items added.
              </p>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {editable && (
              <form
                onSubmit={handleDiscount}
                className="space-y-3"
              >
                <label className="block">
                  Discount (₹)

                  <input
                    required
                    type="number"
                    min="0"
                    max={
                      (selected.subtotal -
                        selected.paidAmount) / 100
                    }
                    step="0.01"
                    className={inputClass}
                    value={discount}
                    onChange={(event) =>
                      setDiscount(event.target.value)
                    }
                  />
                </label>

                <button
                  disabled={saving}
                  className={buttonClass}
                >
                  Apply Discount
                </button>
              </form>
            )}

            <div className="space-y-3 rounded-lg bg-slate-50 p-5">
              {[
                ["Subtotal", selected.subtotal],
                ["Discount", selected.discount],
                ["Grand Total", selected.grandTotal],
                ["Paid Amount", selected.paidAmount],
                ["Outstanding", selected.balance],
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

                <span
                  className={`rounded-full px-3 py-1 text-sm ${statusColors[selected.paymentStatus]}`}
                >
                  {selected.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {editable && selected.balance > 0 && (
            <form
              onSubmit={handlePayment}
              className="space-y-4 rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">
                Record Payment
              </h3>

              <div className="grid gap-3 md:grid-cols-3">
                <label>
                  Amount (₹)

                  <input
                    required
                    type="number"
                    min="0.01"
                    max={selected.balance / 100}
                    step="0.01"
                    className={inputClass}
                    value={payment.amount}
                    onChange={(event) =>
                      setPayment({
                        ...payment,
                        amount: event.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Payment Mode

                  <select
                    className={inputClass}
                    value={payment.mode}
                    onChange={(event) =>
                      setPayment({
                        ...payment,
                        mode: event.target.value,
                      })
                    }
                  >
                    {modes.map((mode) => (
                      <option key={mode}>{mode}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Reference (Optional)

                  <input
                    maxLength={100}
                    className={inputClass}
                    value={payment.reference}
                    onChange={(event) =>
                      setPayment({
                        ...payment,
                        reference: event.target.value,
                      })
                    }
                  />
                </label>
              </div>

              <button
                disabled={saving}
                className={buttonClass}
              >
                Record Payment
              </button>
            </form>
          )}

          <div>
            <h3 className="mb-3 font-semibold">
              Payment History
            </h3>

            {payments.length === 0 ? (
              <p className="text-slate-500">
                No payments recorded.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {[
                        "Date",
                        "Amount",
                        "Mode",
                        "Reference",
                      ].map((heading) => (
                        <th key={heading} className="p-3">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((entry) => (
                      <tr
                        key={entry._id}
                        className="border-b border-slate-100"
                      >
                        <td className="p-3">
                          {new Date(
                            entry.paidAt
                          ).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}
                        </td>

                        <td className="p-3">
                          {formatCurrency(entry.amount)}
                        </td>

                        <td className="p-3">
                          {entry.mode}
                        </td>

                        <td className="p-3">
                          {entry.reference || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      <section className={cardClass}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">
            Patient Bills
          </h2>

          <div className="flex flex-wrap gap-3">
            <input
              aria-label="Search patient bills"
              placeholder="Search name or UHID"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="rounded-lg border border-slate-300 p-2"
            />

            <select
              aria-label="Filter payment status"
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
              className="rounded-lg border border-slate-300 p-2"
            >
              <option value="">All Statuses</option>
              <option>Unpaid</option>
              <option>Partially Paid</option>
              <option>Paid</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p>Loading bills...</p>
        ) : filteredBills.length === 0 ? (
          <p className="text-slate-500">
            No bills found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Patient",
                    "Grand Total",
                    "Paid",
                    "Balance",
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
                {filteredBills.map((bill) => (
                  <tr
                    key={bill._id}
                    className="border-b border-slate-100"
                  >
                    <td className="p-3">
                      <p className="font-medium">
                        {bill.patient?.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {bill.patient?.uhid}
                      </p>
                    </td>

                    <td className="p-3">
                      {formatCurrency(bill.grandTotal)}
                    </td>

                    <td className="p-3">
                      {formatCurrency(bill.paidAmount)}
                    </td>

                    <td className="p-3">
                      {formatCurrency(bill.balance)}
                    </td>

                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 ${statusColors[bill.paymentStatus]}`}
                      >
                        {bill.paymentStatus}
                      </span>
                    </td>

                    <td className="p-3">
                      <button
                        disabled={saving}
                        onClick={() => openBill(bill._id)}
                        className={buttonClass}
                      >
                        View Bill
                      </button>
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