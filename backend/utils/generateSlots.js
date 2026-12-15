export function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isFutureSlot(date, time) {
  const appointmentTime = new Date(
    `${date}T${time}:00+05:30`
  );

  return appointmentTime.getTime() > Date.now();
}

function timeToMinutes(time) {
  const [hours, minutes] = time
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
}

function minutesToTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return (
    String(hours).padStart(2, "0") +
    ":" +
    String(minutes).padStart(2, "0")
  );
}

export default function generateSlots(doctor, date) {
  if (!doctor.active) {
    return [];
  }

  const day = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "Asia/Kolkata",
  }).format(
    new Date(`${date}T00:00:00+05:30`)
  );

  const schedule = doctor.availability.find(
    (item) => item.day === day
  );

  if (!schedule) {
    return [];
  }

  const start = timeToMinutes(schedule.startTime);
  const end = timeToMinutes(schedule.endTime);
  const duration = doctor.consultationDuration;

  if (!Number.isFinite(duration) || duration <= 0) {
    return [];
  }

  const slots = [];

  for (
    let current = start;
    current + duration <= end;
    current += duration
  ) {
    const startTime = minutesToTime(current);
    const endTime = minutesToTime(current + duration);

    if (isFutureSlot(date, startTime)) {
      slots.push({
        startTime,
        endTime,
      });
    }
  }

  return slots;
}