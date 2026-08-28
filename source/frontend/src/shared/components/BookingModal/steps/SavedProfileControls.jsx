export default function SavedProfileControls({ copy, hasSavedProfile, notice, onForget, onRememberChange, remember }) {
  return (
    <section className="booking-profile-preferences" aria-label={copy.rememberProfileLabel}>
      <label className="booking-profile-choice" htmlFor="bookingRememberProfile">
        <input
          checked={remember}
          id="bookingRememberProfile"
          type="checkbox"
          onChange={(event) => onRememberChange(event.target.checked)}
        />
        <span>
          <strong>{copy.rememberProfileLabel}</strong>
          <small>{copy.rememberProfileDescription}</small>
        </span>
      </label>
      {hasSavedProfile ? (
        <button className="booking-profile-forget" type="button" onClick={onForget}>
          {copy.forgetProfileLabel}
        </button>
      ) : null}
      {notice ? (
        <p className="booking-profile-notice" role="status">
          {notice}
        </p>
      ) : null}
    </section>
  );
}
