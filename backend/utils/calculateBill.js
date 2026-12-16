export default function calculateBill(bill) {
  bill.subtotal = bill.items.reduce(
    (total, item) => total + item.amount,
    0
  );

  bill.grandTotal = bill.subtotal - bill.discount;

  bill.balance = bill.grandTotal - bill.paidAmount;

  if (bill.balance === 0) {
    bill.paymentStatus = "Paid";
  } else if (bill.paidAmount > 0) {
    bill.paymentStatus = "Partially Paid";
  } else {
    bill.paymentStatus = "Unpaid";
  }

  return bill;
}