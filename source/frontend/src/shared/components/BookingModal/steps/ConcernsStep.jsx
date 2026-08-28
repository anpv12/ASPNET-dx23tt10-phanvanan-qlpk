import { CheckboxChoice } from "../BookingChrome.jsx";
import BookingStepHeading from "./BookingStepHeading.jsx";

export default function ConcernsStep({ booking, data, form, onChange }) {
  const copy = booking.flow.concerns;
  const toggleSymptom = (value) => {
    const symptoms = form.symptoms.includes(value)
      ? form.symptoms.filter((item) => item !== value)
      : [...form.symptoms, value];
    onChange({ symptoms, ...(value === "other" && !symptoms.includes("other") ? { symptomOther: "" } : {}) });
  };

  return (
    <section className="booking-step-panel" aria-labelledby="bookingConcernHeading">
      <BookingStepHeading booking={booking} headingId="bookingConcernHeading" step="2" title={copy.title}>
        <p>{copy.lead}</p>
      </BookingStepHeading>
      <div className="booking-form-grid">
        <label className="booking-label booking-label-full" htmlFor="bookingClinicalConcern">
          {copy.clinicalConcernLabel} <em>*</em>
          <textarea
            id="bookingClinicalConcern"
            rows="3"
            value={form.clinicalConcern}
            onChange={(event) => onChange({ clinicalConcern: event.target.value })}
          />
        </label>
        <label className="booking-label booking-label-full" htmlFor="bookingExpectations">
          {copy.expectationsLabel} <em>*</em>
          <textarea
            id="bookingExpectations"
            rows="3"
            value={form.expectations}
            onChange={(event) => onChange({ expectations: event.target.value })}
          />
        </label>
      </div>
      <fieldset className="booking-check-fieldset">
        <legend>
          {copy.symptomsLabel} <span>({booking.flow.multipleChoiceLabel})</span>
        </legend>
        <div className="booking-check-grid">
          {data.symptoms.map((option) => (
            <CheckboxChoice
              checked={form.symptoms.includes(option.value)}
              id={`bookingSymptom-${option.value}`}
              key={option.value}
              label={option.label}
              onChange={() => toggleSymptom(option.value)}
            />
          ))}
        </div>
        {form.symptoms.includes("other") ? (
          <label className="booking-label booking-other-input" htmlFor="bookingSymptomOther">
            {copy.symptomOtherLabel} <em>*</em>
            <input
              id="bookingSymptomOther"
              value={form.symptomOther}
              onChange={(event) => onChange({ symptomOther: event.target.value })}
            />
          </label>
        ) : null}
      </fieldset>
    </section>
  );
}
