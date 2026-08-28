const [{ default: React }, { createRoot }, { default: App }] = await Promise.all([
  import("react"),
  import("react-dom/client"),
  import("./App.jsx"),
  import("./styles/global.css"),
]);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
