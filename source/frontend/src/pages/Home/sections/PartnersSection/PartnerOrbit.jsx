import PartnerLogoMark from "./PartnerLogoMark.jsx";
import { getPartnerLogoStyle } from "./partnersGeometry/partnerLogoStyle.js";

export default function PartnerOrbit({ offsets, partnerIndex, partners, onSelectPartner }) {
  return (
    <div className="partner-orbit-container reveal">
      <div className="partner-logo-list" aria-label="Chọn đối tác">
        {offsets.map((offset, position) => {
          const index = (partnerIndex + offset + partners.length) % partners.length;
          const partner = partners[index];

          return (
            <button
              className={`partner-logo${offset === 0 ? " is-active" : ""}`}
              type="button"
              key={`${partner.name}-${offset}`}
              style={getPartnerLogoStyle(offset, position)}
              aria-label={partner.name}
              onClick={() => onSelectPartner(index)}
            >
              <PartnerLogoMark partner={partner} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
