import { Icon } from "../../../../shared/components/IconSprite.jsx";

export default function MobileConcernItem({ concern, isOpen, onToggle }) {
  return (
    <article className={`mobile-concern-item${isOpen ? " is-open" : ""}`}>
      <button type="button" aria-expanded={isOpen} onClick={onToggle}>
        <Icon name={concern.icon} />
        <span>
          {concern.title}
          <small>{concern.hint}</small>
        </span>
        <Icon name="i-chevron" />
      </button>
      <div className="mobile-concern-content">
        <div className="mobile-concern-inner">
          <p>{concern.desc}</p>
          <strong>Dấu hiệu bạn có thể đang gặp</strong>
          <ul>
            {concern.signs.map((sign) => (
              <li key={sign}>{sign}</li>
            ))}
          </ul>
          <strong>Sơn Tâm có thể hỗ trợ như thế nào?</strong>
          <p>{concern.support}</p>
        </div>
      </div>
    </article>
  );
}
