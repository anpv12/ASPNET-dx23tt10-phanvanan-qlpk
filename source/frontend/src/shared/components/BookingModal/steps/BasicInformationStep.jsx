import { ChoiceButton } from "../BookingChrome.jsx";
import BookingStepHeading from "./BookingStepHeading.jsx";
import SavedProfileControls from "./SavedProfileControls.jsx";

export default function BasicInformationStep({
  booking,
  data,
  form,
  onChange,
  profilePersistence = {
    hasSavedProfile: false,
    notice: "",
    onForget: () => {},
    onRememberChange: () => {},
    remember: false,
  },
}) {
  const copy = booking.flow.basic;
  return (
    <section className="booking-step-panel" aria-labelledby="bookingBasicHeading">
      <BookingStepHeading booking={booking} headingId="bookingBasicHeading" step="1" title={copy.title}>
        <p>{copy.lead}</p>
      </BookingStepHeading>
      <div className="booking-form-grid">
        <label className="booking-label" htmlFor="bookingName">
          {copy.nameLabel} <em>*</em>
          <input
            autoComplete="name"
            id="bookingName"
            placeholder={booking.namePlaceholder}
            value={form.name}
            onChange={(event) => onChange({ name: event.target.value })}
          />
        </label>
        <label className="booking-label" htmlFor="bookingDateOfBirth">
          {copy.birthDateLabel} <em>*</em>
          <input
            id="bookingDateOfBirth"
            max={new Date().toISOString().slice(0, 10)}
            type="date"
            value={form.dateOfBirth}
            onChange={(event) => onChange({ dateOfBirth: event.target.value })}
          />
        </label>
        <fieldset className="booking-mode-fieldset booking-label-full">
          <legend>
            {copy.genderLabel} <em>*</em>
          </legend>
          <div className="booking-compact-choice-grid" role="radiogroup" aria-label={copy.genderLabel}>
            {data.genders.map((option) => (
              <ChoiceButton
                checked={form.gender === option.value}
                key={option.value}
                onClick={() => onChange({ gender: option.value })}
              >
                <strong>{option.label}</strong>
              </ChoiceButton>
            ))}
          </div>
        </fieldset>
        <label className="booking-label booking-label-full" htmlFor="bookingAddress">
          {copy.addressLabel} <em>*</em>
          <input
            autoComplete="street-address"
            id="bookingAddress"
            value={form.address}
            onChange={(event) => onChange({ address: event.target.value })}
          />
        </label>
        <label className="booking-label booking-label-full" htmlFor="bookingPhone">
          {copy.phoneLabel} <em>*</em>
          <input
            autoComplete="tel"
            id="bookingPhone"
            inputMode="tel"
            placeholder={booking.phonePlaceholder}
            type="tel"
            value={form.phone}
            onChange={(event) => onChange({ phone: event.target.value })}
          />
        </label>
        <label className="booking-label booking-label-full" htmlFor="bookingEmail">
          {copy.emailLabel} <span>({booking.flow.optionalLabel})</span>
          <input
            autoComplete="email"
            id="bookingEmail"
            placeholder={booking.emailPlaceholder}
            type="email"
            value={form.email}
            onChange={(event) => onChange({ email: event.target.value })}
          />
        </label>
        <div className="booking-label-full">
          <SavedProfileControls copy={copy} {...profilePersistence} />
        </div>
      </div>
    </section>
  );
}
