import { useMemo } from "react";
import useDisclosure from "./useDisclosure.js";

export default function useSiteModals() {
  const booking = useDisclosure();

  const modalState = useMemo(() => ({ bookingOpen: booking.isOpen }), [booking.isOpen]);
  const modalActions = useMemo(
    () => ({
      closeBooking: booking.close,
      openBooking: booking.open,
    }),
    [booking.close, booking.open],
  );

  return { modalActions, modalState };
}
