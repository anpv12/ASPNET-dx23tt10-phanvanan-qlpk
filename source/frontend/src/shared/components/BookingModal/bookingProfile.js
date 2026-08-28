import { INITIAL_BOOKING_FORM } from "./bookingModel.js";

const BOOKING_PROFILE_KEY = "sontam.booking-profile.v1";
const BOOKING_PROFILE_VERSION = 1;
const PROFILE_TTL_MS = 90 * 24 * 60 * 60 * 1000;
const PROFILE_FIELDS = ["name", "dateOfBirth", "gender", "address", "phone", "email"];
const localStorage = () => (typeof window === "undefined" ? null : window.localStorage);

function sanitizeProfile(profile) {
  return Object.fromEntries(
    PROFILE_FIELDS.map((key) => [key, typeof profile?.[key] === "string" ? profile[key] : INITIAL_BOOKING_FORM[key]]),
  );
}

export function restoreBookingProfile(storage = localStorage(), now = Date.now()) {
  if (!storage) return null;
  try {
    const stored = storage.getItem(BOOKING_PROFILE_KEY);
    const record = stored ? JSON.parse(stored) : null;
    if (
      record?.version !== BOOKING_PROFILE_VERSION ||
      !record.profile ||
      typeof record.profile !== "object" ||
      typeof record.expiresAt !== "number" ||
      record.expiresAt <= now
    ) {
      if (stored) storage.removeItem(BOOKING_PROFILE_KEY);
      return null;
    }
    const profile = sanitizeProfile(record.profile);
    return profile.name || profile.phone ? profile : null;
  } catch {
    return null;
  }
}

export function saveBookingProfile(form, storage = localStorage(), now = Date.now()) {
  const profile = sanitizeProfile(form);
  storage?.setItem(
    BOOKING_PROFILE_KEY,
    JSON.stringify({
      expiresAt: now + PROFILE_TTL_MS,
      profile,
      savedAt: now,
      version: BOOKING_PROFILE_VERSION,
    }),
  );
  return profile;
}

export function clearBookingProfile(storage = localStorage()) {
  storage?.removeItem(BOOKING_PROFILE_KEY);
}
