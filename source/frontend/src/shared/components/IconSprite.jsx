import IconSymbols from "./IconSprite/IconSymbols.jsx";

export function Icon({ name, className }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={`#${name}`} />
    </svg>
  );
}

export default function IconSprite() {
  return (
    <svg className="icon-sprite" aria-hidden="true">
      <IconSymbols />
    </svg>
  );
}
