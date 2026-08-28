export default function FooterLegal({ legal }) {
  return (
    <div className="footer-legal" aria-labelledby="footer-legal-title">
      <h3 id="footer-legal-title">Giấy phép hoạt động</h3>
      <div className="footer-legal-item">
        <span>Giấy phép hoạt động</span>
        <strong>{legal.activityLicense}</strong>
        <p>Cấp bởi: {legal.issuer}</p>
      </div>
      <div className="footer-legal-item">
        <span>Mã số doanh nghiệp</span>
        <strong>{legal.businessCode}</strong>
      </div>
    </div>
  );
}
