import WhyList from "./WhyList.jsx";

export default function WhyCopy({ description, items, title }) {
  return (
    <div className="why-copy reveal">
      <h2>{title}</h2>
      <p className="why-intro">{description}</p>
      <WhyList items={items} />
    </div>
  );
}
