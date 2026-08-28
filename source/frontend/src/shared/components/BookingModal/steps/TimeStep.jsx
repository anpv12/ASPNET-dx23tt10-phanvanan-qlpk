import { useMemo } from "react";
import { CheckboxChoice, ChoiceButton } from "../BookingChrome.jsx";
import BookingStepHeading from "./BookingStepHeading.jsx";

export default function TimeStep({ booking, data, form, onChange }) {
  const copy = booking.flow.time;
  const selectedDate = useMemo(() => data.dates.find((item) => item.value === form.date), [data.dates, form.date]);
  const togglePreferredWindow = (value) => {
    const preferredTimeWindows = form.preferredTimeWindows.includes(value)
      ? form.preferredTimeWindows.filter((item) => item !== value)
      : [...form.preferredTimeWindows, value];
    onChange({ preferredTimeWindows });
  };

  return (
    <section className="booking-step-panel" aria-labelledby="bookingTimeHeading">
      <BookingStepHeading booking={booking} headingId="bookingTimeHeading" step="5" title={copy.title}>
        <p>{copy.lead}</p>
      </BookingStepHeading>
      <fieldset className="booking-mode-fieldset">
        <legend>
          {booking.modeLabel} <em>*</em>
        </legend>
        <div className="booking-mode-options" role="radiogroup" aria-label={booking.modeLabel}>
          {data.meetingModes.map((option) => (
            <ChoiceButton
              checked={form.mode === option.value}
              key={option.value}
              onClick={() => onChange({ mode: option.value })}
            >
              <strong>{option.label}</strong>
              <span>{option.description}</span>
            </ChoiceButton>
          ))}
        </div>
      </fieldset>
      <div className="booking-time-selection">
        <label className="booking-label" htmlFor="bookingDate">
          {booking.dateLabel} <em>*</em>
          <select
            id="bookingDate"
            value={form.date}
            onChange={(event) => {
              const date = data.dates.find((item) => item.value === event.target.value);
              onChange({ date: event.target.value, time: date?.slots[0] || "" });
            }}
          >
            {data.dates.map((date) => (
              <option key={date.value} value={date.value}>
                {date.label} · {date.slots.length} {copy.slotCountSuffix}
              </option>
            ))}
          </select>
        </label>
        {selectedDate ? (
          <fieldset className="booking-time-fieldset">
            <legend>
              {booking.timeLabel} <em>*</em>
            </legend>
            <div className="booking-time-grid" role="radiogroup" aria-label={booking.timeLabel}>
              {selectedDate.slots.map((time) => (
                <ChoiceButton checked={form.time === time} key={time} onClick={() => onChange({ time })}>
                  <strong>{time}</strong>
                </ChoiceButton>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="booking-empty">{copy.emptyText}</p>
        )}
      </div>
      <fieldset className="booking-check-fieldset">
        <legend>
          {copy.alternateLabel} <span>({booking.flow.optionalLabel})</span>
        </legend>
        <p>{copy.alternateLead}</p>
        <div className="booking-check-grid booking-check-grid--time">
          {data.preferredTimeWindows.map((option) => (
            <CheckboxChoice
              checked={form.preferredTimeWindows.includes(option.value)}
              id={`bookingPreferred-${option.value}`}
              key={option.value}
              label={option.label}
              onChange={() => togglePreferredWindow(option.value)}
            />
          ))}
        </div>
      </fieldset>
    </section>
  );
}
