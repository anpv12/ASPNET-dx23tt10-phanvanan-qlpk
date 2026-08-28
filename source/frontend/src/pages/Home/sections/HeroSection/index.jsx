import HeroCopy from "./HeroCopy.jsx";
import HeroMedia from "./HeroMedia.jsx";

export default function HeroSection() {
  return (
    <section className="hero" aria-label="Lời chào Sơn Tâm">
      <div className="shell hero-grid">
        <HeroCopy />
        <HeroMedia />
      </div>
    </section>
  );
}
