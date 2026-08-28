import { useEffect, useMemo, useState } from "react";
import { fetchPublicContent } from "../api/public-content.js";
import { SiteContentContext } from "./SiteContentContext.js";

function ContentState({ children, title }) {
  return (
    <main className="public-page-state" role="status" aria-live="polite">
      <p>{title}</p>
      {children}
    </main>
  );
}

export function SiteContentProvider({ children }) {
  const [state, setState] = useState({ content: null, status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchPublicContent(controller.signal)
      .then((content) => setState({ content, status: "ready" }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ content: null, status: "error" });
      });
    return () => controller.abort();
  }, []);

  const value = useMemo(() => state.content, [state.content]);
  if (state.status === "loading") return <ContentState title="Đang tải nội dung…" />;
  if (state.status === "error") {
    return <ContentState title="Không thể tải nội dung website.">Vui lòng thử lại sau ít phút.</ContentState>;
  }
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}
