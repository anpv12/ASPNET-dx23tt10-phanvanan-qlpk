import { ChoiceButton } from "../BookingChrome.jsx";
import BookingStepHeading from "./BookingStepHeading.jsx";

export default function CareNeedStep({ booking, data, form, onChange }) {
  const copy = booking.flow.care;
  return (
    <section className="booking-step-panel" aria-labelledby="bookingCareNeedHeading">
      <BookingStepHeading booking={booking} headingId="bookingCareNeedHeading" step="4" title={copy.title}>
        <p>{copy.lead}</p>
      </BookingStepHeading>
      <fieldset className="booking-mode-fieldset">
        <legend>
          {copy.directionLabel} <em>*</em>
        </legend>
        <div className="booking-care-options" role="radiogroup" aria-label={copy.optionsLabel}>
          {data.careNeeds.map((option) => (
            <ChoiceButton
              checked={form.careNeed === option.value}
              key={option.value}
              onClick={() => onChange({ careNeed: option.value })}
            >
              <strong>{option.label}</strong>
              <span>{option.description}</span>
            </ChoiceButton>
          ))}
        </div>
      </fieldset>
      <div className="booking-form-grid">
        <label className="booking-label" htmlFor="bookingService">
          {booking.serviceLabel} <em>*</em>
          <select
            id="bookingService"
            value={form.service}
            onChange={(event) => onChange({ service: event.target.value })}
          >
            {data.services.map((service) => (
              <option key={service.value} value={service.value}>
                {service.label}
                {service.category ? ` · ${service.category}` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="booking-label" htmlFor="bookingExpert">
          {booking.expertLabel} <span>({booking.flow.optionalLabel})</span>
          <select id="bookingExpert" value={form.expert} onChange={(event) => onChange({ expert: event.target.value })}>
            <option value="">{copy.unassignedExpertLabel}</option>
            {data.experts.map((expert) => (
              <option key={expert.value} value={expert.value}>
                {expert.label}
                {expert.role ? ` · ${expert.role}` : ""}
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="booking-question">
        <legend>
          {copy.historyLabel} <em>*</em>
        </legend>
        <div className="booking-binary-options" role="radiogroup" aria-label={copy.historyLabel}>
          {data.mentalHealthHistories.map((option) => (
            <ChoiceButton
              checked={form.mentalHealthHistory === option.value}
              key={option.value}
              onClick={() =>
                onChange({
                  mentalHealthHistory: option.value,
                  ...(option.value === "first_time" ? { previousTreatmentDetails: "" } : {}),
                })
              }
            >
              <strong>{option.label}</strong>
            </ChoiceButton>
          ))}
        </div>
      </fieldset>
      {form.mentalHealthHistory === "previous" ? (
        <label className="booking-label" htmlFor="bookingPreviousTreatment">
          {copy.previousTreatmentLabel} <em>*</em>
          <textarea
            id="bookingPreviousTreatment"
            placeholder={copy.previousTreatmentPlaceholder}
            rows="3"
            value={form.previousTreatmentDetails}
            onChange={(event) => onChange({ previousTreatmentDetails: event.target.value })}
          />
        </label>
      ) : null}
    </section>
  );
}
