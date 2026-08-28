import { useSiteContent } from "../../content/SiteContentContext.js";
import Button from "../Button.jsx";
import {
  BookingErrorState,
  BookingFrame,
  BookingHeader,
  BookingLoadingState,
  BookingStepper,
} from "./BookingChrome.jsx";
import { BasicInformationStep, CareNeedStep, ConcernsStep, SafetyStep, TimeStep } from "./BookingSteps.jsx";
import { BookingReview, BookingSuccess } from "./BookingSummary.jsx";
import useBookingController from "./useBookingController.js";

export default function BookingModal({ isOpen, onClose }) {
  if (!isOpen) return null;
  return <BookingModalContent onClose={onClose} />;
}

function BookingModalContent({ onClose }) {
  const { site } = useSiteContent();
  const booking = site.booking;
  const controller = useBookingController(booking);
  const {
    availability,
    cardRef,
    data,
    draftNotice,
    forgetProfile,
    form,
    hasSavedProfile,
    loadAvailability,
    nextStep,
    previousStep,
    profileNotice,
    rememberProfile,
    resetDraft,
    selectedDate,
    step,
    stepError,
    submission,
    submit,
    setRememberProfile,
    updateForm,
  } = controller;

  return (
    <BookingFrame ariaLabel={booking.kicker} containerRef={cardRef} onClose={onClose}>
      {submission.status === "success" ? (
        <BookingSuccess booking={booking} onClose={onClose} result={submission.result} />
      ) : (
        <>
          <BookingHeader booking={booking} />
          <BookingStepper labels={booking.flow.stepLabels} step={step} />
          {draftNotice ? (
            <div className="booking-draft-notice" role="status">
              <span>{draftNotice}</span>
              <button className="booking-draft-clear" type="button" onClick={resetDraft}>
                {booking.flow.states.clearDraft}
              </button>
            </div>
          ) : null}
          {availability.status === "loading" ? <BookingLoadingState label={booking.flow.states.loading} /> : null}
          {availability.status === "error" ? (
            <BookingErrorState
              message={availability.error}
              onRetry={loadAvailability}
              retryLabel={booking.flow.states.retry}
            />
          ) : null}
          {availability.status === "ready" ? (
            <form className="booking-form" noValidate onSubmit={submit}>
              {step === 1 ? (
                <BasicInformationStep
                  booking={booking}
                  data={data}
                  form={form}
                  onChange={updateForm}
                  profilePersistence={{
                    hasSavedProfile,
                    notice: profileNotice,
                    onForget: forgetProfile,
                    onRememberChange: setRememberProfile,
                    remember: rememberProfile,
                  }}
                />
              ) : null}
              {step === 2 ? <ConcernsStep booking={booking} data={data} form={form} onChange={updateForm} /> : null}
              {step === 3 ? <SafetyStep booking={booking} data={data} form={form} onChange={updateForm} /> : null}
              {step === 4 ? <CareNeedStep booking={booking} data={data} form={form} onChange={updateForm} /> : null}
              {step === 5 ? <TimeStep booking={booking} data={data} form={form} onChange={updateForm} /> : null}
              {step === 6 ? (
                <BookingReview
                  booking={booking}
                  data={data}
                  form={form}
                  onChange={updateForm}
                  selectedDate={selectedDate}
                  stepError={stepError || submission.error}
                />
              ) : null}
              {step < 6 && stepError ? (
                <p className="booking-error booking-step-error" role="alert">
                  {stepError}
                </p>
              ) : null}
              <div className={step > 1 ? "booking-actions booking-actions--with-back" : "booking-actions"}>
                {step > 1 ? (
                  <Button className="booking-action-back" variant="secondary" onClick={previousStep}>
                    {booking.flow.actions.back}
                  </Button>
                ) : null}
                {step < 6 ? (
                  <Button onClick={nextStep}>{booking.flow.actions.next}</Button>
                ) : (
                  <Button disabled={submission.status === "submitting"} type="submit">
                    {submission.status === "submitting" ? booking.flow.actions.submitting : booking.submitLabel}
                  </Button>
                )}
              </div>
            </form>
          ) : null}
        </>
      )}
    </BookingFrame>
  );
}
