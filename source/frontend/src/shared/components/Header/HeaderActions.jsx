import Button from "../Button.jsx";

export default function HeaderActions({ bookingLabel = "Đặt lịch khám", menuOpen, onBook, onToggleMenu }) {
  return (
    <div className="header-actions">
      <Button className="header-booking-action" onClick={onBook}>
        {bookingLabel}
      </Button>
      <button
        className="menu-toggle"
        type="button"
        aria-label="Mở menu"
        aria-expanded={menuOpen}
        onClick={onToggleMenu}
      >
        <span></span>
        <span></span>
      </button>
    </div>
  );
}
