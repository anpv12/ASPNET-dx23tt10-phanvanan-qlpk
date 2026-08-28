import { useState } from "react";
import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";
import FaqAccordion from "./FaqAccordion.jsx";
import FaqVisual from "./FaqVisual.jsx";

export default function FaqSection() {
  const [openFaq, setOpenFaq] = useState(0);
  const { faqs, homepage } = useSiteContent();

  return (
    <section className="section faq-section" id="faq">
      <div className="faq-heading faq-heading-outside reveal">
        <h2>{homepage.sections.faq.title}</h2>
        <p>{homepage.sections.faq.description}</p>
      </div>
      <div className="shell">
        <div className="faq-card reveal">
          <FaqVisual imageAlt={homepage.sections.faq.imageAlt} imageSrc={homepage.sections.faq.image} />
          <div className="faq-content-wrap">
            <FaqAccordion faqs={faqs} openFaq={openFaq} onOpenFaq={setOpenFaq} />
          </div>
        </div>
      </div>
    </section>
  );
}
