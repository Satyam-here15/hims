
const TIME_PATTERN =
  /^([01]\d|2[0-3]):[0-5]\d$/;

// Convert HH:mm time into minutes
export function timeToMinutes(time) {
  if (
    typeof time !== "string" ||
    !TIME_PATTERN.test(time)
  ) {
    return NaN;
  }

  const [hours, minutes] = time
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
}

// Calculate working duration in minutes
export function calculateWorkingMinutes(
  startTime,
  endTime
) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start
  ) {
    return 0;
  }

  return end - start;
}

// Calculate potential consultation slots
export function calculateDailySlots(
  startTime,
  endTime,
  consultationDuration
) {
  const duration = Number(
    consultationDuration
  );

  if (
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    return 0;
  }

  const workingMinutes =
    calculateWorkingMinutes(
      startTime,
      endTime
    );

  return Math.floor(
    workingMinutes / duration
  );
}

// Calculate weekly schedule statistics
export function calculateWeeklyStats(
  availability = [],
  consultationDuration = 30
) {
  const totalMinutes = availability.reduce(
    (total, schedule) =>
      total +
      calculateWorkingMinutes(
        schedule.startTime,
        schedule.endTime
      ),
    0
  );

  const totalSlots = availability.reduce(
    (total, schedule) =>
      total +
      calculateDailySlots(
        schedule.startTime,
        schedule.endTime,
        consultationDuration
      ),
    0
  );

  return {
    workingDays: availability.length,
    totalMinutes,
    totalHours: totalMinutes / 60,
    totalSlots,
  };
}
