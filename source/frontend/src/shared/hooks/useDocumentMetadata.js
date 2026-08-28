import { useEffect } from "react";

export default function useDocumentMetadata({ description, excerpt, seo, title }) {
  const metaTitle = seo?.meta_title || title;
  const metaDescription = seo?.meta_description || description || excerpt || "";
  const robots = seo?.no_index ? "noindex, nofollow" : "index, follow";

  useEffect(() => {
    const previousTitle = document.title;
    const descriptionNode = document.querySelector('meta[name="description"]') || document.createElement("meta");
    const robotsNode = document.querySelector('meta[name="robots"]') || document.createElement("meta");
    const previousDescription = descriptionNode.parentNode ? descriptionNode.getAttribute("content") : null;
    const previousRobots = robotsNode.parentNode ? robotsNode.getAttribute("content") : null;
    if (!descriptionNode.parentNode) {
      descriptionNode.setAttribute("name", "description");
      document.head.append(descriptionNode);
    }
    if (!robotsNode.parentNode) {
      robotsNode.setAttribute("name", "robots");
      document.head.append(robotsNode);
    }
    document.title = `${metaTitle} | Sơn Tâm`;
    descriptionNode.setAttribute("content", metaDescription);
    robotsNode.setAttribute("content", robots);

    return () => {
      document.title = previousTitle;
      if (previousDescription === null) descriptionNode.remove();
      else descriptionNode.setAttribute("content", previousDescription);
      if (previousRobots === null) robotsNode.remove();
      else robotsNode.setAttribute("content", previousRobots);
    };
  }, [metaDescription, metaTitle, robots]);
}
