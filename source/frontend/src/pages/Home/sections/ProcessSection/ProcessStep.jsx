import { Icon } from "../../../../shared/components/IconSprite.jsx";

export default function ProcessStep({ item, number }) {
  return (
    <article>
      <div className="process-icon">
        <Icon name={item.icon} />
        <b>{number}</b>
      </div>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
    </article>
  );
}
