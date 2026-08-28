import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";
import ProcessLine from "./ProcessLine.jsx";

export default function ProcessSection() {
  const { processSteps, homepage } = useSiteContent();
  return (
    <section className="section process-section" id="process">
      <div className="shell">
        <div className="section-heading center reveal">
          <h2>{homepage.sections.process.title}</h2>
          <p>{homepage.sections.process.description}</p>
        </div>
        <ProcessLine steps={processSteps} />
      </div>
    </section>
  );
}
