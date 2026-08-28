import BookingModal from "./BookingModal/index.jsx";

export default function SiteOverlays({ modalActions, modalState }) {
  return <BookingModal isOpen={modalState.bookingOpen} onClose={modalActions.closeBooking} />;
}
