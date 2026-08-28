export default function PartnerDots({ partnerIndex, partners, onSelectPartner }) {
  const activePartner = partners[partnerIndex];

  return (
    <div className="partner-dots-wrapper reveal">
      <div className="partner-pagination" aria-label="Chọn đối tác">
        <div className="partner-pagination-meta" aria-live="polite">
          <span className="partner-pagination-count">
            {String(partnerIndex + 1).padStart(2, "0")} / {String(partners.length).padStart(2, "0")}
          </span>
          <span className="partner-pagination-name">{activePartner.name}</span>
        </div>

        <div className="partner-dots">
          {partners.map((partner, index) => (
            <button
              className={partnerIndex === index ? "is-active" : ""}
              type="button"
              key={partner.name}
              aria-label={partner.name}
              aria-current={partnerIndex === index ? "true" : undefined}
              title={partner.name}
              onClick={() => onSelectPartner(index)}
            ></button>
          ))}
        </div>
      </div>
    </div>
  );
}
