import CoreValueCard from "./CoreValueCard.jsx";

export default function CoreValuesRow({ values }) {
  return (
    <div className="core-values-row reveal">
      {values.map((item) => (
        <CoreValueCard item={item} key={item.title} />
      ))}
    </div>
  );
}
