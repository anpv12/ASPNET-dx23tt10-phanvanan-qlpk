import { BOOKING_STEP_COUNT, INITIAL_BOOKING_FORM } from "./bookingModel.js";

const BOOKING_DRAFT_KEY = "sontam.booking-draft.v1";
const CURRENT_DRAFT_VERSION = 2;
const sessionStorage = () => (typeof window === "undefined" ? null : window.sessionStorage);

function sanitizeForm(form) {
  return Object.fromEntries(
    Object.entries(INITIAL_BOOKING_FORM).map(([key, initialValue]) => {
      const value = form[key];
      if (Array.isArray(initialValue)) {
        return [key, Array.isArray(value) ? value.filter((item) => typeof item === "string") : []];
      }
      if (typeof initialValue === "boolean") return [key, value === true];
      return [key, typeof value === "string" ? value : initialValue];
    }),
  );
}

export function restoreBookingDraft(storage = sessionStorage()) {
  if (!storage) return null;
  try {
    const stored = storage.getItem(BOOKING_DRAFT_KEY);
    const draft = stored ? JSON.parse(stored) : null;
    if (![1, CURRENT_DRAFT_VERSION].includes(draft?.version) || !draft.form || typeof draft.form !== "object") {
      return null;
    }

    const form = sanitizeForm(draft.form);
    if (!hasBookingDraftContent(form)) {
      storage.removeItem(BOOKING_DRAFT_KEY);
      return null;
    }
    const step = Number.isInteger(draft.step) ? Math.min(Math.max(draft.step, 1), BOOKING_STEP_COUNT) : 1;
    return { form, step };
  } catch {
    return null;
  }
}

export function hasBookingDraftContent(form) {
  return Object.entries(INITIAL_BOOKING_FORM).some(([key, initialValue]) => {
    if (["date", "service", "time"].includes(key)) return false;
    const value = form[key];
    if (Array.isArray(initialValue)) return Array.isArray(value) && value.length > 0;
    return value !== initialValue;
  });
}

export function saveBookingDraft(form, step, storage = sessionStorage()) {
  storage?.setItem(BOOKING_DRAFT_KEY, JSON.stringify({ form, step, version: CURRENT_DRAFT_VERSION }));
}

export function clearBookingDraft(storage = sessionStorage()) {
  storage?.removeItem(BOOKING_DRAFT_KEY);
}
