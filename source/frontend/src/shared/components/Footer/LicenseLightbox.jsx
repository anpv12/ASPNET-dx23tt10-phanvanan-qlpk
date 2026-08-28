import ModalFrame from "../ModalFrame.jsx";

export default function LicenseLightbox({ isOpen, legal, onClose }) {
  if (!isOpen) return null;

  return (
    <ModalFrame
      dialogId="licenseDialog"
      overlayClassName="license-overlay"
      containerClassName="license-card"
      closeButtonClassName="license-close"
      closeButtonLabel="Đóng bản gốc giấy phép"
      ariaLabelledBy="licenseDialogTitle"
      onClose={onClose}
    >
      <h2 className="license-dialog-title" id="licenseDialogTitle">
        Giấy phép hoạt động
      </h2>
      <img className="license-dialog-image" src={legal.licenseImage} alt={legal.licenseImageAlt} />
    </ModalFrame>
  );
}
