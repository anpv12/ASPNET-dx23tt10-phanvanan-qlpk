import { lazy, Suspense, useEffect } from "react";
import HomePage from "./pages/Home/index.jsx";

const ArticlePage = lazy(() => import("./pages/ArticlePage.jsx"));
const PublicPage = lazy(() => import("./pages/PublicPage.jsx"));

function RouteLoading() {
  return (
    <main className="public-page-state" role="status">
      Đang tải trang…
    </main>
  );
}

function AdminRedirect() {
  const configuredCmsUrl = (import.meta.env.VITE_CMS_ADMIN_URL ?? import.meta.env.VITE_CMS_URL ?? "").replace(
    /\/$/,
    "",
  );
  const localCmsUrl = import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:1337` : "";
  const adminUrl = configuredCmsUrl || localCmsUrl;

  useEffect(() => {
    if (adminUrl) window.location.replace(`${adminUrl}/admin`);
  }, [adminUrl]);

  return (
    <main className="public-page-state" role="status">
      {adminUrl ? "Đang mở trang quản trị…" : "Trang quản trị chưa được cấu hình."}
    </main>
  );
}

export default function App() {
  if (window.location.pathname === "/admin" || window.location.pathname.startsWith("/admin/")) {
    return <AdminRedirect />;
  }
  if (window.location.pathname.startsWith("/bai-viet/")) {
    return (
      <Suspense fallback={<RouteLoading />}>
        <ArticlePage />
      </Suspense>
    );
  }
  if (window.location.pathname.startsWith("/p/")) {
    return (
      <Suspense fallback={<RouteLoading />}>
        <PublicPage />
      </Suspense>
    );
  }
  return <HomePage />;
}
