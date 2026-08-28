import { Icon } from "../../../../shared/components/IconSprite.jsx";

export default function WhyListItem({ item }) {
  return (
    <article>
      <span>
        <Icon name={item.icon} />
      </span>
      <div>
        <h3>{item.title}</h3>
        <p>{item.text}</p>
      </div>
    </article>
  );
}
