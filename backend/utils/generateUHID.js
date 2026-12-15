import { randomBytes } from "node:crypto";

function generateUHID() {
  const year = new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const uniqueCode = randomBytes(6)
    .toString("hex")
    .toUpperCase();

  return `HIMS-${year}-${uniqueCode}`;
}

export default generateUHID;