import ExpertCard from "./ExpertCard.jsx";

export default function ExpertGrid({ experts }) {
  return (
    <div className="experts reveal">
      {experts.map((expert) => (
        <ExpertCard expert={expert} key={expert.name} />
      ))}
    </div>
  );
}
