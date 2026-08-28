export const escape = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const escAttr = (value = "") => escape(value).replaceAll("'", "&#39;");
export const clinicLogo = (className = "") =>
  `<a class="clinic-logo ${className}" href="/" aria-label="Về trang chủ Phòng khám Sơn Tâm"><img src="/assets/site-v2/logo-sontam-clinic.png" alt="" /></a>`;
export const lines = (value) =>
  String(value || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
export const get = (model, path) =>
  path
    ? (path
        .split(".")
        .reduce(
          (result, part) => (result == null ? "" : result[part]),
          model,
        ) ?? "")
    : "";
export const set = (model, path, value) => {
  const parts = path.split(".");
  const last = parts.pop();
  const target = parts.reduce(
    (result, part) => ((result[part] ??= {}), result[part]),
    model,
  );
  target[last] = value;
};
export const slugify = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
export const parseIsoDate = (value) => {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day || 1);
};
export const toIsoDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const monthTitle = (value) => {
  const label = new Intl.DateTimeFormat("vi-VN", {
    month: "long",
    year: "numeric",
  }).format(parseIsoDate(`${value}-01`));
  return label.charAt(0).toUpperCase() + label.slice(1);
};
export const shortDateLabel = (value) =>
  new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
  }).format(parseIsoDate(value));
export const longDateLabel = (value) =>
  new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parseIsoDate(value));
export const shiftMonth = (value, offset) => {
  const date = parseIsoDate(`${value}-01`);
  date.setMonth(date.getMonth() + offset);
  return toIsoDate(date).slice(0, 7);
};
export const arrowIcon = (direction) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${direction === "previous" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}" /></svg>`;
export const statusLabel = (value) =>
  ({ pending: "Chờ xác nhận", confirmed: "Đã xác nhận", cancelled: "Đã huỷ" })[
    value
  ] || value;
export const statusTone = (value) =>
  ({ pending: "warning", confirmed: "success", cancelled: "neutral" })[value] ||
  "neutral";
