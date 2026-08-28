import { useEffect, useState } from "react";

export default function usePublicResource(load, key) {
  const [state, setState] = useState({ data: null, status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    load(key, controller.signal)
      .then((data) => setState({ data, status: "ready" }))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setState({ data: null, status: "missing" });
        }
      });
    return () => controller.abort();
  }, [key, load]);

  return state;
}
