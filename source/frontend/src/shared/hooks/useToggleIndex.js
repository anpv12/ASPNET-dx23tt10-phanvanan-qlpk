import { useCallback, useState } from "react";

export default function useToggleIndex(initialValue = null) {
  const [openIndex, setOpenIndex] = useState(initialValue);

  const toggleIndex = useCallback((index) => {
    setOpenIndex((current) => (current === index ? null : index));
  }, []);

  return [openIndex, toggleIndex, setOpenIndex];
}
