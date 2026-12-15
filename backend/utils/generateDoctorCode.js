import { randomBytes } from "node:crypto";

function generateDoctorCode() {
  const year = new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const uniqueCode = randomBytes(6)
    .toString("hex")
    .toUpperCase();

  return `DOC-${year}-${uniqueCode}`;
}

export default generateDoctorCode;