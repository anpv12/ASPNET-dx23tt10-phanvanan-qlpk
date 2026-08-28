import CinematicIntro from "../../shared/components/CinematicIntro/index.jsx";
import PublicSiteShell from "../../shared/components/PublicSiteShell.jsx";
import HomeSections from "./components/HomeSections.jsx";
import useReveal from "./hooks/useReveal.js";

function HomeContent() {
  useReveal();
  return <HomeSections />;
}

export default function HomePage() {
  return (
    <>
      <CinematicIntro />
      <PublicSiteShell>
        <HomeContent />
      </PublicSiteShell>
    </>
  );
}
