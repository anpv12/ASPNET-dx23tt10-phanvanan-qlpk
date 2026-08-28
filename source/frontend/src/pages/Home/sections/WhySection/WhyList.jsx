import WhyListItem from "./WhyListItem.jsx";

export default function WhyList({ items }) {
  return (
    <div className="why-list">
      {items.map((item) => (
        <WhyListItem item={item} key={item.title} />
      ))}
    </div>
  );
}
