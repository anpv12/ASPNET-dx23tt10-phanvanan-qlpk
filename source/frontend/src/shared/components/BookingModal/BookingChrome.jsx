import ModalFrame from "../ModalFrame.jsx";
import Button from "../Button.jsx";

export function BookingFrame({ ariaLabel, children, containerRef, onClose }) {
  return (
    <ModalFrame
      ariaLabel={ariaLabel}
      closeButtonClassName="booking-close"
      containerClassName="booking-card"
      containerRef={containerRef}
      onClose={onClose}
      overlayClassName="booking-overlay"
    >
      {children}
    </ModalFrame>
  );
}

export function BookingStepper({ labels, step }) {
  return (
    <ol className="booking-steps" aria-label="Các bước đặt lịch khám">
      {labels.map((label, index) => {
        const number = index + 1;
        const state = number === step ? "is-active" : number < step ? "is-done" : "";
        return (
          <li className={state} key={label}>
            <span aria-hidden="true">{number}</span>
            <strong>{label}</strong>
          </li>
        );
      })}
    </ol>
  );
}

export function BookingLoadingState({ label }) {
  return (
    <div className="booking-state" role="status" aria-live="polite">
      <span className="booking-state-mark" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function BookingErrorState({ message, onRetry, retryLabel }) {
  return (
    <div className="booking-state booking-state-error" role="alert">
      <p>{message}</p>
      <Button variant="secondary" onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  );
}

export function ChoiceButton({ checked, children, className = "", onClick }) {
  return (
    <button
      aria-checked={checked}
      className={`booking-choice ${checked ? "is-selected" : ""} ${className}`.trim()}
      role="radio"
      type="button"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function CheckboxChoice({ checked, id, label, onChange }) {
  return (
    <label className={checked ? "booking-check-choice is-selected" : "booking-check-choice"} htmlFor={id}>
      <input checked={checked} id={id} type="checkbox" onChange={onChange} />
      <span>{label}</span>
    </label>
  );
}

export function StepHeading({ children, eyebrow, headingId, step, title, total }) {
  return (
    <div className="booking-field-heading">
      <span className="booking-step-eyebrow">{eyebrow.replace("{current}", step).replace("{total}", total)}</span>
      <h3 id={headingId}>{title}</h3>
      {children}
    </div>
  );
}

export function BookingHeader({ booking }) {
  return (
    <header className="booking-header">
      <div>
        <span className="booking-kicker">{booking.kicker}</span>
        <h2 id="bookingTitle">{booking.title}</h2>
        <p>{booking.lead}</p>
      </div>
    </header>
  );
}
