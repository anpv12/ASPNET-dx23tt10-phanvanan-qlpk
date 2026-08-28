import { useState } from "react";

export default function useConcernState(concerns) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [openMobileIndex, setOpenMobileIndex] = useState(-1);

  return {
    activeConcern: concerns[activeIndex],
    activeIndex,
    concerns,
    openMobileIndex,
    setActiveIndex,
    setOpenMobileIndex,
  };
}
