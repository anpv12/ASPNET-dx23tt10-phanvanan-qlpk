import PartnerDots from "./PartnerDots.jsx";
import PartnerOrbit from "./PartnerOrbit.jsx";
import PartnerShowcase from "./PartnerShowcase.jsx";
import PartnersCurveBackground from "./PartnersCurveBackground.jsx";
import usePartnerCarousel from "./usePartnerCarousel.js";
import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";

export default function PartnersSection() {
  const { activePartner, offsets, partnerIndex, partners, setPartner } = usePartnerCarousel();
  const { homepage } = useSiteContent();

  return (
    <section className="partners-section" id="doi-tac">
      <div className="partners-upper-content">
        <div className="shell">
          <div className="section-heading center partner-heading reveal">
            <h2>{homepage.sections.partners.title}</h2>
            <p>{homepage.sections.partners.description}</p>
          </div>
        </div>
      </div>

      <div className="partners-curved-zone">
        <PartnersCurveBackground />
        <PartnerOrbit offsets={offsets} partnerIndex={partnerIndex} partners={partners} onSelectPartner={setPartner} />

        <div className="partners-lower-content">
          <div className="shell">
            <PartnerShowcase
              activePartner={activePartner}
              onNext={() => setPartner(partnerIndex + 1)}
              onPrevious={() => setPartner(partnerIndex - 1)}
            />
            <PartnerDots partnerIndex={partnerIndex} partners={partners} onSelectPartner={setPartner} />
          </div>
        </div>
      </div>
    </section>
  );
}
