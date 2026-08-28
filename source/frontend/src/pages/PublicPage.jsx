import PublicSiteShell from "../shared/components/PublicSiteShell.jsx";
import { fetchPublicPage } from "../shared/api/public-content.js";
import { PageRenderer } from "../shared/content/PageRenderer.jsx";
import useDocumentMetadata from "../shared/hooks/useDocumentMetadata.js";
import usePublicResource from "../shared/hooks/usePublicResource.js";
import "../styles/public-page.css";

function DynamicPage({ page }) {
  useDocumentMetadata(page);
  return (
    <PublicSiteShell>
      <main className="public-page">
        <header className="public-article__header">
          <p className="public-eyebrow">Sơn Tâm</p>
          <h1>{page.title}</h1>
          {page.description ? <p className="public-article__excerpt">{page.description}</p> : null}
        </header>
        <PageRenderer blocks={page.blocks} />
      </main>
    </PublicSiteShell>
  );
}

function PageState({ title }) {
  return <main className="public-page-state">{title}</main>;
}

export default function PublicPage() {
  const slug = window.location.pathname.replace(/^\/p\//, "").replace(/\/$/, "");
  const state = usePublicResource(fetchPublicPage, slug);

  if (state.status === "loading") return <PageState title="Đang tải trang…" />;
  if (state.status === "missing") {
    return (
      <main className="public-page-state">
        <h1>Không tìm thấy trang</h1>
        <a className="public-action" href="/">
          Về trang chủ
        </a>
      </main>
    );
  }
  return <DynamicPage page={state.data} />;
}
