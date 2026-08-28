import ProcessStep from "./ProcessStep.jsx";

export default function ProcessLine({ steps }) {
  return (
    <div className="process-line reveal">
      {steps.map((item, index) => (
        <ProcessStep item={item} number={index + 1} key={item.title} />
      ))}
    </div>
  );
}
