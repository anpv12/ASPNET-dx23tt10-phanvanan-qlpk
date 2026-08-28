import MobileConcernItem from "./MobileConcernItem.jsx";

export default function ConcernMobile({ concerns, onToggle, openMobileIndex }) {
  return (
    <div className="concern-mobile reveal" aria-label="Accordion vấn đề thường gặp">
      {concerns.map((item, index) => {
        const isOpen = openMobileIndex === index;

        return (
          <MobileConcernItem
            concern={item}
            isOpen={isOpen}
            key={item.title}
            onToggle={() => onToggle(isOpen ? -1 : index)}
          />
        );
      })}
    </div>
  );
}
