import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";
import CoreDivider from "./CoreDivider.jsx";
import CoreValuesRow from "./CoreValuesRow.jsx";

export default function CoreValuesSection() {
  const { coreValues, homepage } = useSiteContent();
  return (
    <section className="section core-values-section" aria-label="Giá trị cốt lõi">
      <div className="shell">
        <div className="core-values-heading reveal">
          <h2>{homepage.sections.coreValues.title}</h2>
          <CoreDivider />
        </div>
        <CoreValuesRow values={coreValues} />
      </div>
    </section>
  );
}
