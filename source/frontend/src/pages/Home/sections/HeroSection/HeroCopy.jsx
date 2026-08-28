import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";

export default function HeroCopy() {
  const { homepage } = useSiteContent();
  const { hero } = homepage;
  return (
    <div className="hero-copy">
      <p className="hero-kicker">{hero.kicker}</p>
      <h1>
        <span>{hero.titleLines[0]}</span>
        <br />
        <span>{hero.titleLines[1]}</span>
      </h1>
      <p className="hero-accent">{hero.accent}</p>
      <div className="hero-proof" aria-label="Chuyên môn đồng hành">
        <span className="hero-proof__label">{hero.proofLabel}</span>
        <div className="hero-proof__items">
          {hero.proofItems.map((item) => (
            <span className="hero-proof__item" key={item}>
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
