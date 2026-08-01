import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const cmsTarget = process.env.VITE_CMS_PROXY_TARGET ?? "http://127.0.0.1:1337";
const cmsAdminRoutes = ["/admin"];

function cmsProxy() {
  return {
    // The browser keeps one public origin; Vite forwards only API, media and
    // native-admin paths to the internal application during local development.
    changeOrigin: false,
    target: cmsTarget,
    ws: true,
    xfwd: true,
  };
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": cmsProxy(),
      "/media": cmsProxy(),
      ...Object.fromEntries(cmsAdminRoutes.map((route) => [route, cmsProxy()])),
    },
  },
});
