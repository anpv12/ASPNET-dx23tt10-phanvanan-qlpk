import useToggleIndex from "../../../../shared/hooks/useToggleIndex.js";
import ServiceBento from "./ServiceBento.jsx";
import ServicesIntro from "./ServicesIntro.jsx";

export default function ServicesSection() {
  const [openService, toggleService] = useToggleIndex();

  return (
    <section className="section services-section" id="dich-vu">
      <div className="shell">
        <div className="services-editorial reveal">
          <ServicesIntro />
          <ServiceBento onToggleService={toggleService} openService={openService} />
        </div>
      </div>
    </section>
  );
}
