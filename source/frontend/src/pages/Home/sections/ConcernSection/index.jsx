import ConcernDesktop from "./ConcernDesktop.jsx";
import ConcernMobile from "./ConcernMobile.jsx";
import useConcernState from "./useConcernState.js";
import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";

export default function ConcernSection() {
  const { concerns: contentConcerns, homepage } = useSiteContent();
  const { activeConcern, activeIndex, concerns, openMobileIndex, setActiveIndex, setOpenMobileIndex } =
    useConcernState(contentConcerns);

  return (
    <section className="section concern-section" id="support">
      <div className="shell">
        <div className="section-heading center reveal">
          <h2>{homepage.sections.concerns.title}</h2>
          <p>{homepage.sections.concerns.description}</p>
        </div>
        <ConcernDesktop
          activeConcern={activeConcern}
          activeIndex={activeIndex}
          concerns={concerns}
          detailImage={homepage.sections.concerns.detailImage}
          onSelect={setActiveIndex}
        />
        <ConcernMobile concerns={concerns} onToggle={setOpenMobileIndex} openMobileIndex={openMobileIndex} />
      </div>
    </section>
  );
}
