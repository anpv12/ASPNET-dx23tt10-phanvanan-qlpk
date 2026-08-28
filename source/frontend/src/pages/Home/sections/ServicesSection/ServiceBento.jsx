import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";
import ServiceTile from "./ServiceTile.jsx";

export default function ServiceBento({ onToggleService, openService }) {
  const { services } = useSiteContent();
  return (
    <div className="service-bento">
      {services.map((service, index) => (
        <ServiceTile
          isOpen={openService === index}
          key={service.title}
          onToggle={() => onToggleService(index)}
          service={service}
        />
      ))}
    </div>
  );
}
