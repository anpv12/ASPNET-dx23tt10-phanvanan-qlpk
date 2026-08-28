import { Icon } from "../../../../shared/components/IconSprite.jsx";

export default function ConcernTabs({ activeIndex, concerns, onSelect }) {
  return (
    <div className="concern-menu" role="tablist" aria-label="Nhóm vấn đề thường gặp">
      {concerns.map((item, index) => (
        <button
          className={`concern-tab${activeIndex === index ? " is-active" : ""}`}
          type="button"
          role="tab"
          aria-selected={activeIndex === index}
          key={item.title}
          onClick={() => onSelect(index)}
        >
          <Icon name={item.icon} />
          <span>
            <strong>{item.title}</strong>
            <small>{item.hint}</small>
          </span>
          <Icon name="i-chevron" className="chev" />
        </button>
      ))}
    </div>
  );
}
