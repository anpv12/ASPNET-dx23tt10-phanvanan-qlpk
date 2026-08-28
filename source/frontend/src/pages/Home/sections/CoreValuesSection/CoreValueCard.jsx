import { Icon } from "../../../../shared/components/IconSprite.jsx";

export default function CoreValueCard({ item }) {
  return (
    <article>
      <Icon name={item.icon} />
      <div>
        <h3>{item.title}</h3>
        <p>{item.text}</p>
      </div>
    </article>
  );
}
