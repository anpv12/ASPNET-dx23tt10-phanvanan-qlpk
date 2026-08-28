import { Icon } from "../../../../shared/components/IconSprite.jsx";
import PartnerLogoMark from "./PartnerLogoMark.jsx";

function PartnerShowcaseMedia({ partner }) {
  if (!partner.logo && partner.image) {
    return (
      <div className="partner-image partner-image-photo">
        <img src={partner.image} alt="" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="partner-image partner-image-real">
      <PartnerLogoMark partner={partner} />
    </div>
  );
}

export default function PartnerShowcase({ activePartner, onNext, onPrevious }) {
  return (
    <div className="partner-showcase-container reveal">
      <button className="partner-arrow partner-prev" type="button" aria-label="Đối tác trước" onClick={onPrevious}>
        <Icon name="i-chevron" />
      </button>

      <div className="partner-showcase">
        <article className="partner-highlight" aria-live="polite" key={activePartner.name}>
          <div className="partner-image-col">
            <PartnerShowcaseMedia partner={activePartner} />
          </div>
          <div className="partner-content-col">
            <div className="partner-content">
              <h3>{activePartner.name}</h3>
              <p>{activePartner.desc}</p>
            </div>
          </div>
        </article>
      </div>

      <button className="partner-arrow partner-next" type="button" aria-label="Đối tác tiếp theo" onClick={onNext}>
        <Icon name="i-chevron" />
      </button>
    </div>
  );
}
