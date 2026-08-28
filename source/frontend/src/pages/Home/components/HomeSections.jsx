import CoreValuesSection from "../sections/CoreValuesSection/index.jsx";
import ConcernSection from "../sections/ConcernSection/index.jsx";
import FaqSection from "../sections/FaqSection/index.jsx";
import HeroSection from "../sections/HeroSection/index.jsx";
import PartnersSection from "../sections/PartnersSection/index.jsx";
import ProcessSection from "../sections/ProcessSection/index.jsx";
import ServicesSection from "../sections/ServicesSection/index.jsx";
import TeamSection from "../sections/TeamSection/index.jsx";
import WhySection from "../sections/WhySection/index.jsx";

export default function HomeSections() {
  return (
    <main>
      <HeroSection />
      <CoreValuesSection />
      <ConcernSection />
      <ServicesSection />
      <WhySection />
      <ProcessSection />
      <TeamSection />
      <PartnersSection />
      <FaqSection />
    </main>
  );
}
