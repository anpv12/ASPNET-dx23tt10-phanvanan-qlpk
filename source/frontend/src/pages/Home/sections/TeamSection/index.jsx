import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";
import ExpertGrid from "./ExpertGrid.jsx";

export default function TeamSection() {
  const { experts, homepage } = useSiteContent();
  return (
    <section className="section team-section" id="doi-ngu">
      <div className="shell">
        <div className="section-heading center reveal">
          <h2>{homepage.sections.team.title}</h2>
          <p>{homepage.sections.team.description}</p>
        </div>
        <ExpertGrid experts={experts} />
      </div>
    </section>
  );
}
