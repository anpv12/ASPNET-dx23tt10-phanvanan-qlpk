import PublicSiteShell from "../shared/components/PublicSiteShell.jsx";
import { fetchPublicArticle } from "../shared/api/public-content.js";
import { PageRenderer } from "../shared/content/PageRenderer.jsx";
import useDocumentMetadata from "../shared/hooks/useDocumentMetadata.js";
import usePublicResource from "../shared/hooks/usePublicResource.js";
import "../styles/public-page.css";

function ArticleContent({ article }) {
  useDocumentMetadata(article);

  return (
    <PublicSiteShell>
      <main className="public-page public-article">
        <article className="public-article__header">
          <p className="public-eyebrow">{article.category}</p>
          <h1>{article.title}</h1>
          <p className="public-article__date">{article.date}</p>
          <p className="public-article__excerpt">{article.excerpt}</p>
          {article.image ? <img alt={article.imageAlt} className="public-article__cover" src={article.image} /> : null}
        </article>
        <section className="public-article__content">
          <PageRenderer blocks={article.content} />
        </section>
      </main>
    </PublicSiteShell>
  );
}

export default function ArticlePage() {
  const slug = window.location.pathname.replace(/^\/bai-viet\//, "").replace(/\/$/, "");
  const state = usePublicResource(fetchPublicArticle, slug);

  if (state.status === "loading") return <main className="public-page-state">Đang tải bài viết…</main>;
  if (state.status === "missing") return <main className="public-page-state">Không tìm thấy bài viết.</main>;
  return <ArticleContent article={state.data} />;
}
