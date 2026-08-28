import { useCallback, useMemo, useState } from "react";
import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";
import { getPartnerOffsets } from "./partnersGeometry/partnerOffsets.js";

export default function usePartnerCarousel() {
  const { partners } = useSiteContent();
  const [partnerIndex, setPartnerIndex] = useState(0);
  const partnerCount = partners.length;
  const offsets = useMemo(() => getPartnerOffsets(partnerCount), [partnerCount]);
  const activePartner = partners[partnerIndex];

  const setPartner = useCallback(
    (index) => {
      setPartnerIndex((index + partnerCount) % partnerCount);
    },
    [partnerCount],
  );

  return {
    activePartner,
    offsets,
    partnerIndex,
    partners,
    setPartner,
  };
}
