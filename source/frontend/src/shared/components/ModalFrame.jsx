export default function ModalFrame({
  ariaLabel,
  ariaLabelledBy,
  children,
  closeButtonClassName,
  closeButtonId,
  closeButtonLabel = "Đóng",
  containerClassName,
  containerRef,
  dialogId,
  onClose,
  overlayClassName,
  closeOnBackdrop = true,
}) {
  const handleOverlayClick = (event) => {
    if (!closeOnBackdrop) return;
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <div
      className={overlayClassName}
      id={dialogId}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : ariaLabelledBy}
      onClick={handleOverlayClick}
    >
      <div className={containerClassName} ref={containerRef}>
        <button
          type="button"
          className={closeButtonClassName}
          aria-label={closeButtonLabel}
          id={closeButtonId}
          onClick={onClose}
        >
          &times;
        </button>
        {children}
      </div>
    </div>
  );
}
