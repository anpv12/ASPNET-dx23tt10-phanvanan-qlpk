import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";

export default function ServicesIntro() {
  const { homepage } = useSiteContent();
  const { services } = homepage.sections;
  return (
    <aside className="services-intro">
      <h2>{services.title}</h2>
      <p>{services.description}</p>
    </aside>
  );
}
