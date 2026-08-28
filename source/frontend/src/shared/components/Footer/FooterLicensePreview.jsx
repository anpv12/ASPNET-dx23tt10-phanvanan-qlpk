export default function FooterLicensePreview({ legal, onOpen }) {
  return (
    <div className="footer-license-preview">
      <button type="button" className="footer-license-image" aria-label="Phóng to giấy phép hoạt động" onClick={onOpen}>
        <img src={legal.licenseImage} alt={legal.licenseImageAlt} />
      </button>
    </div>
  );
}
