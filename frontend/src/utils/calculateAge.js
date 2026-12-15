function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return "—";

  const birth = new Date(dateOfBirth);

  if (Number.isNaN(birth.getTime())) return "—";

  const today = new Date();

  let age =
    today.getFullYear() - birth.getUTCFullYear();

  const monthDifference =
    today.getMonth() - birth.getUTCMonth();

  if (
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      today.getDate() < birth.getUTCDate()
    )
  ) {
    age--;
  }

  return age;
}

export default calculateAge;