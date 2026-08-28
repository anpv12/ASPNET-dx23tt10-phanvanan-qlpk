import { StepHeading } from "./BookingChrome.jsx";
import Button from "../Button.jsx";

export function BookingReview({ booking, data, form, onChange, selectedDate, stepError }) {
  const copy = booking.flow.review;
  const careNeed = data.careNeeds.find((option) => option.value === form.careNeed)?.label || "";
  const mode = data.meetingModes.find((option) => option.value === form.mode)?.label || "";

  return (
    <section className="booking-step-panel" aria-labelledby="bookingReviewHeading">
      <StepHeading
        eyebrow={booking.flow.stepEyebrow}
        headingId="bookingReviewHeading"
        step="6"
        title={copy.title}
        total={booking.flow.stepLabels.length}
      >
        <p>{copy.lead}</p>
      </StepHeading>
      <dl className="booking-review">
        <div>
          <dt>{copy.patientLabel}</dt>
          <dd>{form.name}</dd>
        </div>
        <div>
          <dt>{copy.careNeedLabel}</dt>
          <dd>{careNeed}</dd>
        </div>
        <div>
          <dt>{copy.serviceLabel}</dt>
          <dd>{form.service}</dd>
        </div>
        <div>
          <dt>{copy.expertLabel}</dt>
          <dd>{form.expert || copy.unassignedExpertLabel}</dd>
        </div>
        <div>
          <dt>{copy.timeLabel}</dt>
          <dd>
            {selectedDate?.label || form.date} · {form.time}
          </dd>
        </div>
        <div>
          <dt>{copy.modeLabel}</dt>
          <dd>{mode}</dd>
        </div>
      </dl>
      <div className="booking-form-grid">
        <label className="booking-label booking-label-full" htmlFor="bookingNote">
          {copy.noteLabel} <span>({booking.flow.optionalLabel})</span>
          <textarea
            id="bookingNote"
            placeholder={booking.notePlaceholder}
            rows="3"
            value={form.note}
            onChange={(event) => onChange({ note: event.target.value })}
          />
        </label>
        <label className="booking-label booking-label-full" htmlFor="bookingReferralSource">
          {copy.referralLabel} <span>({booking.flow.optionalLabel})</span>
          <input
            id="bookingReferralSource"
            value={form.referralSource}
            onChange={(event) => onChange({ referralSource: event.target.value })}
          />
        </label>
      </div>
      <label className="booking-consent" htmlFor="bookingConsent">
        <input
          checked={form.consent}
          id="bookingConsent"
          type="checkbox"
          onChange={(event) => onChange({ consent: event.target.checked })}
        />
        <span>{booking.privacyNotice}</span>
      </label>
      {stepError ? (
        <p className="booking-error" role="alert">
          {stepError}
        </p>
      ) : null}
    </section>
  );
}

export function BookingSuccess({ booking, onClose, result }) {
  const urgent = result.requiresUrgentReview;
  const copy = booking.flow.success;
  return (
    <section className="booking-success" aria-labelledby="bookingSuccessTitle">
      <span className="booking-success-mark" aria-hidden="true">
        ✓
      </span>
      <span className="booking-kicker">{urgent ? copy.urgentKicker : copy.pendingKicker}</span>
      <h3 id="bookingSuccessTitle">{urgent ? copy.urgentTitle : booking.successTitle}</h3>
      <p>{urgent ? copy.urgentText : booking.successText}</p>
      <dl className="booking-summary">
        <div>
          <dt>{copy.codeLabel}</dt>
          <dd>{result.bookingCode}</dd>
        </div>
        <div>
          <dt>{copy.timeLabel}</dt>
          <dd>
            {result.dateLabel || result.date} · {result.time}
          </dd>
        </div>
        <div>
          <dt>{copy.serviceLabel}</dt>
          <dd>{result.service}</dd>
        </div>
      </dl>
      <Button onClick={onClose}>{booking.flow.actions.close}</Button>
    </section>
  );
}
