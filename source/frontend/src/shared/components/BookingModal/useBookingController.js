import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchBookingAvailability, submitAppointment } from "../../api/public-content.js";
import { clearBookingDraft, hasBookingDraftContent, restoreBookingDraft, saveBookingDraft } from "./bookingDraft.js";
import { BOOKING_STEP_COUNT, INITIAL_BOOKING_FORM, validateBookingStep } from "./bookingModel.js";
import { clearBookingProfile, restoreBookingProfile, saveBookingProfile } from "./bookingProfile.js";

const EMPTY_AVAILABILITY = { dates: [], experts: [], services: [] };

export default function useBookingController(booking) {
  const cardRef = useRef(null);
  const availabilityControllerRef = useRef(null);
  const [restoredDraft] = useState(restoreBookingDraft);
  const [savedProfile, setSavedProfile] = useState(restoreBookingProfile);
  const [availability, setAvailability] = useState({ data: null, error: "", status: "loading" });
  const [form, setForm] = useState(() => restoredDraft?.form ?? { ...INITIAL_BOOKING_FORM, ...savedProfile });
  const formRef = useRef(form);
  const [draftStarted, setDraftStarted] = useState(Boolean(restoredDraft));
  const [step, setStep] = useState(() => restoredDraft?.step ?? 1);
  const [stepError, setStepError] = useState("");
  const [draftNotice, setDraftNotice] = useState(() => (restoredDraft ? booking.flow.states.draftRestored : ""));
  const [rememberProfile, setRememberProfileState] = useState(Boolean(savedProfile));
  const [profileNotice, setProfileNotice] = useState(() =>
    !restoredDraft && savedProfile ? booking.flow.states.profileRestored : "",
  );
  const [submission, setSubmission] = useState({ error: "", result: null, status: "idle" });

  const fetchAndApplyAvailability = useCallback(
    (signal) => {
      fetchBookingAvailability(signal)
        .then((data) => {
          const firstDate = data.dates?.[0];
          const firstService = data.services?.[0];
          const current = formRef.current;
          const selectedDate = data.dates?.find((item) => item.value === current.date);
          const selectedSlotIsUnavailable = current.date && current.time && !selectedDate?.slots.includes(current.time);
          const selectedServiceIsAvailable = data.services?.some((item) => item.value === current.service);
          const selectedExpertIsAvailable =
            !current.expert || data.experts?.some((item) => item.value === current.expert);
          const nextForm = {
            ...current,
            service: selectedServiceIsAvailable ? current.service : firstService?.value || "",
            expert: selectedExpertIsAvailable ? current.expert : "",
            date: selectedSlotIsUnavailable ? "" : current.date || firstDate?.value || "",
            time: selectedSlotIsUnavailable ? "" : current.time || firstDate?.slots?.[0] || "",
          };
          setAvailability({ data, error: "", status: "ready" });
          formRef.current = nextForm;
          setForm(nextForm);
          if (selectedSlotIsUnavailable) {
            setStep((currentStep) => Math.min(currentStep, 5));
            setStepError("");
            setDraftNotice(booking.flow.states.slotExpired);
          }
        })
        .catch((error) => {
          if (error.name !== "AbortError") {
            setAvailability({ data: null, error: booking.flow.states.availabilityError, status: "error" });
          }
        });
    },
    [booking.flow.states.availabilityError, booking.flow.states.slotExpired],
  );

  const startAvailabilityRequest = useCallback(() => {
    availabilityControllerRef.current?.abort();
    const controller = new AbortController();
    availabilityControllerRef.current = controller;
    fetchAndApplyAvailability(controller.signal);
  }, [fetchAndApplyAvailability]);

  const loadAvailability = useCallback(() => {
    setAvailability({ data: null, error: "", status: "loading" });
    startAvailabilityRequest();
  }, [startAvailabilityRequest]);

  useEffect(() => {
    startAvailabilityRequest();
    return () => {
      availabilityControllerRef.current?.abort();
      availabilityControllerRef.current = null;
    };
  }, [startAvailabilityRequest]);

  useEffect(() => {
    cardRef.current?.scrollTo({ behavior: "auto", top: 0 });
  }, [step]);

  useEffect(() => {
    formRef.current = form;
  }, [form]);

  useEffect(() => {
    if (submission.status === "success" || !draftStarted || !hasBookingDraftContent(form)) {
      clearBookingDraft();
      return;
    }
    saveBookingDraft(form, step);
  }, [draftStarted, form, step, submission.status]);

  const data = availability.data || EMPTY_AVAILABILITY;
  const selectedDate = useMemo(() => data.dates.find((item) => item.value === form.date), [data.dates, form.date]);

  const updateForm = useCallback(
    (changes) => {
      setDraftStarted(true);
      setForm((current) => {
        const next = { ...current, ...changes };
        formRef.current = next;
        return next;
      });
      setStepError("");
      if (submission.status === "error") setSubmission({ error: "", result: null, status: "idle" });
    },
    [submission.status],
  );

  const setRememberProfile = useCallback(
    (remember) => {
      setRememberProfileState(remember);
      if (!remember && savedProfile) {
        clearBookingProfile();
        setSavedProfile(null);
        setProfileNotice(booking.flow.states.profileCleared);
      } else {
        setProfileNotice("");
      }
    },
    [booking.flow.states.profileCleared, savedProfile],
  );

  const forgetProfile = useCallback(() => {
    clearBookingProfile();
    setSavedProfile(null);
    setRememberProfileState(false);
    setProfileNotice(booking.flow.states.profileCleared);
  }, [booking.flow.states.profileCleared]);

  const resetDraft = useCallback(() => {
    clearBookingDraft();
    const nextForm = { ...INITIAL_BOOKING_FORM, ...savedProfile };
    formRef.current = nextForm;
    setForm(nextForm);
    setDraftStarted(false);
    setStep(1);
    setStepError("");
    setSubmission({ error: "", result: null, status: "idle" });
    setDraftNotice(booking.flow.states.draftCleared);
  }, [booking.flow.states.draftCleared, savedProfile]);

  const nextStep = useCallback(() => {
    const validationError = validateBookingStep(step, form);
    if (validationError) {
      setStepError(validationError);
      return;
    }
    setStepError("");
    setStep((current) => Math.min(current + 1, BOOKING_STEP_COUNT));
  }, [form, step]);

  const previousStep = useCallback(() => {
    setStepError("");
    setStep((current) => Math.max(current - 1, 1));
  }, []);

  const submit = useCallback(
    async (event) => {
      event.preventDefault();
      const validationError = validateBookingStep(6, form);
      if (validationError) {
        setStepError(validationError);
        return;
      }
      if (submission.status === "submitting") return;
      setSubmission({ error: "", result: null, status: "submitting" });
      try {
        const response = await submitAppointment({ ...form, website: "" });
        clearBookingDraft();
        setDraftStarted(false);
        if (rememberProfile) {
          const profile = saveBookingProfile(form);
          setSavedProfile(profile);
        } else {
          clearBookingProfile();
          setSavedProfile(null);
        }
        setSubmission({ error: "", result: response.data, status: "success" });
      } catch (error) {
        const message =
          error.status === 409
            ? booking.flow.states.conflictError
            : error.status === 422
              ? booking.flow.states.validationError
              : booking.errorText;
        setSubmission({ error: message, result: null, status: "error" });
      }
    },
    [
      booking.errorText,
      booking.flow.states.conflictError,
      booking.flow.states.validationError,
      form,
      rememberProfile,
      submission.status,
    ],
  );

  return {
    availability,
    cardRef,
    data,
    draftNotice,
    forgetProfile,
    form,
    hasSavedProfile: Boolean(savedProfile),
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
  };
}
