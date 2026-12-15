
import {
  CalendarClock,
  Clock3,
} from "lucide-react";

import {
  DAYS_OF_WEEK,
  DEFAULT_WORKING_HOURS,
} from "../../utils/doctorConstants.js";

import {
  calculateDailySlots,
  calculateWorkingMinutes,
  calculateWeeklyStats,
} from "../../utils/doctorUtils.js";

function AvailabilitySelector({
  availability = [],
  consultationDuration = 30,
  onChange,
  disabled = false,
}) {
  const stats = calculateWeeklyStats(
    availability,
    consultationDuration
  );

  // Add or remove a working day
  const handleDayToggle = (day) => {
    const exists = availability.some(
      (schedule) => schedule.day === day
    );

    if (exists) {
      onChange(
        availability.filter(
          (schedule) => schedule.day !== day
        )
      );

      return;
    }

    const updatedAvailability = [
      ...availability,
      {
        day,
        ...DEFAULT_WORKING_HOURS,
      },
    ];

    // Maintain Monday-to-Sunday order
    updatedAvailability.sort(
      (a, b) =>
        DAYS_OF_WEEK.indexOf(a.day) -
        DAYS_OF_WEEK.indexOf(b.day)
    );

    onChange(updatedAvailability);
  };

  // Update start or end time
  const handleTimeChange = (
    day,
    field,
    value
  ) => {
    const updatedAvailability =
      availability.map((schedule) =>
        schedule.day === day
          ? {
              ...schedule,
              [field]: value,
            }
          : schedule
      );

    onChange(updatedAvailability);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-lg bg-primary-light p-2.5 text-primary">
          <CalendarClock size={22} />
        </div>

        <div>
          <h3 className="font-semibold text-text-primary">
            Weekly Availability
          </h3>

          <p className="mt-1 text-sm text-text-muted">
            Select working days and consultation
            hours. All timings are in IST.
          </p>
        </div>
      </div>

      <fieldset
        disabled={disabled}
        className="space-y-3"
      >
        {DAYS_OF_WEEK.map((day) => {
          const schedule = availability.find(
            (item) => item.day === day
          );

          const isSelected = Boolean(schedule);

          const workingMinutes = isSelected
            ? calculateWorkingMinutes(
                schedule.startTime,
                schedule.endTime
              )
            : 0;

          const dailySlots = isSelected
            ? calculateDailySlots(
                schedule.startTime,
                schedule.endTime,
                consultationDuration
              )
            : 0;

          const invalidSchedule =
            isSelected &&
            workingMinutes <
              Number(consultationDuration);

          return (
            <div
              key={day}
              className={`rounded-lg border p-3 ${
                isSelected
                  ? "border-teal-200 bg-teal-50/40"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() =>
                      handleDayToggle(day)
                    }
                    className="h-4 w-4 accent-teal-600"
                  />

                  <span className="text-sm font-medium text-text-primary">
                    {day}
                  </span>
                </label>

                {isSelected ? (
                  <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-medium text-teal-700">
                    {dailySlots} potential slots
                  </span>
                ) : (
                  <span className="text-xs text-text-muted">
                    Not available
                  </span>
                )}
              </div>

              {isSelected && (
                <div className="mt-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-text-muted">
                        Start time
                      </span>

                      <input
                        type="time"
                        required
                        value={schedule.startTime}
                        onChange={(event) =>
                          handleTimeChange(
                            day,
                            "startTime",
                            event.target.value
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-text-muted">
                        End time
                      </span>

                      <input
                        type="time"
                        required
                        value={schedule.endTime}
                        onChange={(event) =>
                          handleTimeChange(
                            day,
                            "endTime",
                            event.target.value
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </label>
                  </div>

                  {invalidSchedule && (
                    <p
                      role="alert"
                      className="mt-2 text-xs text-danger"
                    >
                      Working hours must accommodate
                      at least one consultation.
                      End time must be after start
                      time.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </fieldset>

      <div className="mt-5 rounded-lg bg-slate-50 p-4">
        <div className="mb-3 flex items-center gap-2">
          <Clock3
            size={16}
            className="text-primary"
          />

          <h4 className="text-sm font-semibold">
            Weekly Schedule Summary
          </h4>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-text-muted">
              Working days
            </p>

            <p className="mt-1 text-xl font-semibold">
              {stats.workingDays}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">
              Working hours
            </p>

            <p className="mt-1 text-xl font-semibold">
              {Number(
                stats.totalHours.toFixed(2)
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">
              Potential slots
            </p>

            <p className="mt-1 text-xl font-semibold text-primary">
              {stats.totalSlots}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AvailabilitySelector;
