export default function MobilePanel({ bookingLabel = "Đặt lịch khám", links, onBook, onClose }) {
  const handleBook = () => {
    onClose();
    onBook?.();
  };

  return (
    <div className="mobile-panel" id="mobilePanel">
      {links.map((link) => (
        <a key={link.href} href={link.href} onClick={onClose}>
          {link.label}
        </a>
      ))}
      <button className="mobile-panel-book" type="button" onClick={handleBook}>
        {bookingLabel}
      </button>
    </div>
  );
}
