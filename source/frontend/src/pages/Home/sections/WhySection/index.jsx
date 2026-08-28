import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";
import WhyCopy from "./WhyCopy.jsx";
import WhyImage from "./WhyImage.jsx";

export default function WhySection() {
  const { homepage, whyItems } = useSiteContent();
  return (
    <section className="section why-section" id="gioi-thieu">
      <div className="shell why-grid">
        <WhyImage
          imageSrc={homepage.sections.why.image}
          imageAlt={homepage.sections.why.imageAlt}
          overlayText={homepage.sections.why.overlayText}
          overlayTitle={homepage.sections.why.overlayTitle}
        />
        <WhyCopy description={homepage.sections.why.description} items={whyItems} title={homepage.sections.why.title} />
      </div>
    </section>
  );
}
