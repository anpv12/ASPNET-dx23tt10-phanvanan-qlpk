import { StepHeading } from "../BookingChrome.jsx";

export default function BookingStepHeading({ booking, children, headingId, step, title }) {
  return (
    <StepHeading
      eyebrow={booking.flow.stepEyebrow}
      headingId={headingId}
      step={step}
      title={title}
      total={booking.flow.stepLabels.length}
    >
      {children}
    </StepHeading>
  );
}
