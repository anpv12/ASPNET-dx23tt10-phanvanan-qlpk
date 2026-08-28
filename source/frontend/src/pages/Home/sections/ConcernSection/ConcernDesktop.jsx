import ConcernDetail from "./ConcernDetail.jsx";
import ConcernTabs from "./ConcernTabs.jsx";

export default function ConcernDesktop({ activeConcern, activeIndex, concerns, detailImage, onSelect }) {
  return (
    <div className="concern-desktop reveal">
      <ConcernTabs activeIndex={activeIndex} concerns={concerns} onSelect={onSelect} />
      <ConcernDetail concern={activeConcern} imageSrc={detailImage} />
    </div>
  );
}
