import { useSiteContent } from "../content/SiteContentContext.js";

export default function Brand({ className = "", onClick }) {
  const { site } = useSiteContent();
  const { brand } = site;
  return (
    <a className={`brand ${className}`.trim()} href="/" aria-label={brand.name} onClick={onClick}>
      <span className="brand-icon" aria-hidden="true">
        <img src={brand.logo} alt="" />
      </span>
      <span className="brand-copy">
        <small>{brand.descriptor}</small>
        <strong>{brand.name}</strong>
      </span>
    </a>
  );
}
