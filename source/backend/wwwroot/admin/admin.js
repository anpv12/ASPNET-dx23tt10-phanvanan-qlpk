import {
  bookingContentSections,
  collections,
  heroContentSections,
  homepageContentSections,
  navigation,
  siteContentSections,
} from "./admin-config.js";
import { accountRoleLabel, renderAccounts } from "./admin-accounts.js";
import {
  appointmentRow,
  renderBooking,
  renderBookingSchedule,
} from "./admin-booking.js";
import {
  bindCollectionEditor,
  collectionEditor,
  newItem,
  renderEditorSections,
  sectionWorkspace,
  workspaceHeader,
} from "./admin-content-editor.js";
import { state } from "./admin-state.js";

import { clinicLogo, escAttr, escape, get, lines, set } from "./admin-utils.js";

const app = document.querySelector("#app");

async function api(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
  };
  if (state.csrfToken && !["GET", "HEAD", "OPTIONS"].includes(method))
    headers["X-Sontam-Request-Token"] = state.csrfToken;
  const response = await fetch(path, {
    credentials: "same-origin",
    headers,
    ...options,
  });
  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({}));
  if (response.status === 401) {
    if (path === "/api/admin/auth/login")
      throw new Error(
        body?.error?.message || "Email hoặc mật khẩu không đúng.",
      );
    renderLogin();
    throw new Error("Phiên đăng nhập đã kết thúc.");
  }
  if (!response.ok)
    throw new Error(body?.error?.message || "Không thể xử lý yêu cầu lúc này.");
  return body.data;
}

async function loadContent() {
  const snapshot = await api("/api/admin/content/");
  state.content = snapshot.content;
  state.revision = snapshot.revision;
  state.dirty = false;
}
async function loadRequestToken() {
  const result = await api("/api/admin/request-token");
  state.csrfToken = result.token;
}

function renderLogin(message = "") {
  state.navOpen = false;
  app.innerHTML = `<main class="login"><section class="login-card" aria-labelledby="login-title">${clinicLogo("clinic-logo-login")}<h1 id="login-title">Đăng nhập quản trị</h1><p>Quản lý nội dung website và lịch hẹn khám.</p><form id="login-form" class="form-stack"><label class="field"><span>Email</span><input id="username-input" required autocomplete="email" type="email" name="email" /></label><label class="field"><span>Mật khẩu</span><input id="password-input" required autocomplete="current-password" type="password" name="password" /></label><div class="form-actions"><button class="button button-primary" type="submit">Đăng nhập</button></div>${message ? `<p class="form-error" role="alert">${escape(message)}</p>` : ""}</form></section></main>`;
  app.querySelector("#login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const result = await api("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      state.user = result.user;
      await loadRequestToken();
      await loadContent();
      renderShell();
    } catch (error) {
      renderLogin(error.message);
    }
  });
}

function visibleNavigation() {
  return navigation
    .map(([group, items]) => [
      group,
      items.filter(([id]) => id !== "accounts" || state.user?.role === "admin"),
    ])
    .filter(([, items]) => items.length);
}

function currentViewLabel() {
  return (
    visibleNavigation()
      .flatMap(([, items]) => items)
      .find(([id]) => id === state.view)?.[1] || "Quản trị"
  );
}

function renderShell() {
  if (state.view === "accounts" && state.user?.role !== "admin")
    state.view = "dashboard";
  app.innerHTML = `<div class="admin-shell ${state.navOpen ? "nav-is-open" : ""}"><button class="mobile-scrim" id="close-navigation" aria-label="Đóng menu"></button><aside class="sidebar" aria-label="Điều hướng quản trị"><div class="sidebar-brand">${clinicLogo("clinic-logo-sidebar")}<button class="sidebar-close" id="close-navigation-button" aria-label="Đóng menu">×</button></div><nav id="admin-navigation" aria-label="Quản trị">${visibleNavigation()
    .map(
      ([group, items]) =>
        `<section class="nav-section"><p>${escape(group)}</p>${items.map(([id, label, icon]) => `<button class="nav-item ${state.view === id ? "is-active" : ""}" data-view="${id}" aria-current="${state.view === id ? "page" : "false"}"><span aria-hidden="true">${icon}</span>${escape(label)}</button>`).join("")}</section>`,
    )
    .join(
      "",
    )}</nav><div class="sidebar-account"><strong>${escape(state.user?.displayName || "Tài khoản quản trị")}</strong><span>${escape(accountRoleLabel(state.user?.role || ""))}</span><button class="text-button" id="logout" type="button">Đăng xuất</button></div></aside><div class="admin-main"><button class="menu-button admin-menu-trigger" id="open-navigation" aria-expanded="${state.navOpen}" aria-controls="admin-navigation" type="button"><span aria-hidden="true">☰</span><span>Menu</span></button><main class="workspace" id="workspace" aria-label="${escAttr(currentViewLabel())}"></main></div></div>${renderPicker()}`;
  app.querySelectorAll("[data-view]").forEach((button) =>
    button.addEventListener("click", () => {
      state.view = button.dataset.view;
      state.navOpen = false;
      renderShell();
    }),
  );
  app
    .querySelectorAll(
      "#open-navigation, #close-navigation, #close-navigation-button",
    )
    .forEach((button) =>
      button?.addEventListener("click", () => {
        state.navOpen = button.id === "open-navigation";
        renderShell();
      }),
    );
  app.querySelector("#logout").addEventListener("click", async () => {
    await api("/api/admin/auth/logout", { method: "POST" });
    state.csrfToken = null;
    renderLogin();
  });
  bindPicker();
  app
    .querySelector('.nav-item[aria-current="page"]')
    ?.scrollIntoView({ block: "nearest" });
  renderWorkspace();
  app.querySelector("#save-content")?.addEventListener("click", saveContent);
}

async function saveContent() {
  const button = app.querySelector("#save-content");
  button.disabled = true;
  button.textContent = "Đang lưu…";
  try {
    await api("/api/admin/content/", {
      method: "PUT",
      body: JSON.stringify({
        content: state.content,
        revision: state.revision,
      }),
    });
    await loadContent();
    renderShell();
  } catch (error) {
    alert(error.message);
    button.disabled = false;
    button.textContent = "Lưu thay đổi";
  }
}
function markDirty() {
  state.dirty = true;
  const notice = app.querySelector(".save-status");
  if (notice) {
    notice.classList.add("is-dirty");
    notice.querySelector("span").textContent = "Có thay đổi chưa lưu";
  }
}
function renderWorkspace() {
  const space = app.querySelector("#workspace");
  if (state.view === "accounts")
    return renderAccounts(space, api, state.user, (user) => {
      state.user = user;
    });
  if (state.view === "dashboard") return renderDashboard(space);
  if (state.view === "booking") return renderBooking(space, api);
  if (state.view === "bookingSchedule")
    return renderBookingSchedule(space, api);
  if (state.view === "media") return renderMedia(space);
  if (state.view === "site") return renderSite(space);
  if (state.view === "bookingContent") return renderBookingContent(space);
  if (state.view === "hero") return renderHero(space);
  if (state.view === "sections") return renderHomepageSections(space);
  return renderCollection(space, state.view);
}

async function renderDashboard(space) {
  space.innerHTML = `<section id="dashboard-data" class="dashboard-grid"><p class="loading-copy">Đang tải dữ liệu hôm nay…</p></section>`;
  const overview = await api("/api/admin/booking/overview");
  state.booking = overview;
  const appointments = overview.appointments || [];
  const upcoming = overview.upcomingAppointments || [];
  const pending = upcoming.filter((item) => item.status === "pending");
  const urgent = upcoming.filter((item) => item.requiresUrgentReview);
  const panel = space.querySelector("#dashboard-data");
  if (!panel) return;
  panel.innerHTML = `<section class="metric-grid"><article class="metric"><span>Lịch hôm nay</span><strong>${appointments.length}</strong><small>${escape(overview.dateLabel)}</small></article><article class="metric metric-warning"><span>Chờ xác nhận</span><strong>${pending.length}</strong><small>Trong các lịch sắp tới</small></article><article class="metric metric-urgent"><span>Cần ưu tiên</span><strong>${urgent.length}</strong><small>Cần xem xét sớm</small></article></section><section class="panel action-panel"><div class="panel-heading"><div><h3>Lịch sắp tới</h3><p>Hiển thị yêu cầu từ hôm nay, không bỏ sót lịch đặt trước.</p></div><button class="button button-secondary" data-dashboard-booking type="button">Mở lịch tháng</button></div>${
    upcoming.length
      ? `<div class="appointment-list compact">${upcoming
          .slice(0, 8)
          .map((item) => appointmentRow(item, true))
          .join("")}</div>`
      : `<div class="empty-state"><strong>Chưa có lịch sắp tới</strong><span>Yêu cầu mới sẽ xuất hiện tại đây.</span></div>`
  }</section>`;
  panel
    .querySelector("[data-dashboard-booking]")
    .addEventListener("click", () => {
      state.view = "booking";
      renderShell();
    });
  bindAppointmentRows(panel);
}

function renderSite(space) {
  const site = state.content.site;
  renderSectionedWorkspace(space, {
    description:
      "Quản lý thông tin nhận diện, liên hệ và pháp lý dùng trên toàn bộ website.",
    eyebrow: "Thiết lập website",
    location: "Toàn bộ website",
    model: site,
    render: renderSite,
    sections: siteContentSections,
    selectionKey: "siteSections",
    title: "Thương hiệu & liên hệ",
  });
}

function renderBookingContent(space) {
  const booking = state.content.site.booking;
  renderSectionedWorkspace(space, {
    description:
      "Chọn đúng bước khách nhìn thấy rồi chỉnh nội dung của bước đó.",
    eyebrow: "Thiết lập website",
    location: "Hộp thoại đặt lịch khám",
    model: booking,
    render: renderBookingContent,
    sections: bookingContentSections,
    selectionKey: "bookingContentSections",
    title: "Nội dung biểu mẫu đặt lịch",
  });
}

function renderHomepageSections(space) {
  const sections = state.content.homepage.sections;
  renderSectionedWorkspace(space, {
    description:
      "Chọn một phần trang chủ để chỉnh tiêu đề, mô tả và hình ảnh của phần đó.",
    eyebrow: "Nội dung trang chủ",
    location: "Trang chủ",
    model: sections,
    render: renderHomepageSections,
    sections: homepageContentSections,
    selectionKey: "homepageSections",
    title: "Tiêu đề & hình ảnh các phần",
  });
}

function renderHero(space) {
  const hero = state.content.homepage.hero;
  space.innerHTML = `${workspaceHeader({ eyebrow: "Nội dung trang chủ", title: "Phần mở đầu", description: "Thông điệp chính khách nhìn thấy ngay khi vào website.", location: "Trang chủ · Đầu trang", showSave: true })}<section class="editor-layout"><div class="editor-panel"><div id="editor">${renderEditorSections({ sections: heroContentSections }, hero)}</div></div><aside class="preview-panel hero-preview"><span>Xem nhanh phần mở đầu</span><strong>${escape(hero.titleLines?.filter(Boolean).join(" "))}</strong><p>${escape(hero.accent)}</p><small>${escape(hero.proofLabel)}</small></aside></section>`;
  bindEditorFields(space.querySelector("#editor"), hero);
}

function renderSectionedWorkspace(
  space,
  {
    description,
    eyebrow,
    location,
    model,
    render,
    sections,
    selectionKey,
    title,
  },
) {
  const selected = Math.min(
    state.selected[selectionKey] || 0,
    Math.max(sections.length - 1, 0),
  );
  state.selected[selectionKey] = selected;
  space.innerHTML = `${workspaceHeader({ eyebrow, title, description, location, showSave: true })}${sectionWorkspace({ sections }, model, selected)}`;
  bindEditorFields(space.querySelector("#editor"), model);
  space.querySelectorAll("[data-select-editor-section]").forEach((button) =>
    button.addEventListener("click", () => {
      const index = Number(button.dataset.selectEditorSection);
      state.selected[selectionKey] = index;
      render(space);
      space.querySelector(`[data-select-editor-section="${index}"]`)?.focus();
    }),
  );
}

function bindEditorFields(target, model) {
  target.querySelectorAll("[data-field]").forEach((input) =>
    input.addEventListener("input", () => {
      set(
        model,
        input.dataset.field,
        input.hasAttribute("data-lines") ? lines(input.value) : input.value,
      );
      if (input.dataset.field === "contact.phone")
        model.contact.tel = input.value.replaceAll(/\D/g, "");
      markDirty();
    }),
  );
  target.querySelectorAll("[data-select-image]").forEach((button) =>
    button.addEventListener("click", () =>
      openPicker({
        model,
        prop: button.dataset.selectImage,
        altProp: button.dataset.altProp,
      }),
    ),
  );
  target
    .querySelectorAll("[data-upload-image]")
    .forEach((input) =>
      input.addEventListener("change", () => uploadForModel(input, model)),
    );
}

function renderCollection(space, key) {
  const config = collections[key];
  const items = config.path
    ? get(state.content, config.path)
    : state.content[key];
  const selected = Math.min(
    state.selected[key] || 0,
    Math.max(items.length - 1, 0),
  );
  state.selected[key] = selected;
  const item = items[selected];
  space.innerHTML = `${workspaceHeader({ eyebrow: key === "articles" || key === "pages" ? "Nội dung mở rộng" : "Nội dung trang chủ", title: config.label, description: config.intro || `Chọn một ${config.item} để chỉnh nội dung.`, location: config.location, showSave: true })}<section class="content-workspace"><aside class="content-list" aria-label="Danh sách ${escape(config.label.toLowerCase())}"><div class="content-list-heading"><span>Danh sách</span><strong>${items.length} ${escape(config.item)}</strong></div><button class="add-item" id="add-item" type="button">＋ Thêm ${escape(config.item)}</button><div class="content-list-items">${items.map((entry, index) => `<button class="content-list-item ${index === selected ? "is-selected" : ""}" data-select-item="${index}" type="button"><strong>${escape(config.name(entry) || "Chưa đặt tên")}</strong><span>${escape(entry.label || entry.role || entry.category || "")}</span></button>`).join("") || `<p class="empty-list">Chưa có nội dung.</p>`}</div></aside><div class="content-editor" id="content-editor">${item ? collectionEditor(config, item, selected, items.length) : `<div class="empty-state editor-empty"><strong>Chưa có ${escape(config.item)}</strong><span>Hãy thêm mục đầu tiên để hiển thị trên website.</span></div>`}</div></section>`;
  space.querySelector("#add-item").addEventListener("click", () => {
    items.push(newItem(key));
    state.selected[key] = items.length - 1;
    markDirty();
    renderShell();
  });
  space.querySelectorAll("[data-select-item]").forEach((button) =>
    button.addEventListener("click", () => {
      state.selected[key] = Number(button.dataset.selectItem);
      renderCollection(space, key);
    }),
  );
  if (item)
    bindCollectionEditor(
      space.querySelector("#content-editor"),
      key,
      item,
      selected,
      items.length,
      items,
      { markDirty, openPicker, renderShell, uploadForModel },
    );
}

async function uploadAsset(file) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/admin/media/", {
    method: "POST",
    body,
    credentials: "same-origin",
    headers: state.csrfToken
      ? { "X-Sontam-Request-Token": state.csrfToken }
      : {},
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result?.error?.message || "Không thể tải ảnh lên.");
  return result.data;
}
async function uploadForModel(input, model) {
  const file = input.files?.[0];
  if (!file) return;
  try {
    const asset = await uploadAsset(file);
    set(model, input.dataset.uploadImage, asset.url);
    if (input.dataset.altProp && !get(model, input.dataset.altProp))
      set(model, input.dataset.altProp, asset.alternativeText);
    state.assets = [
      asset,
      ...state.assets.filter((item) => item.id !== asset.id),
    ];
    markDirty();
    renderShell();
  } catch (error) {
    alert(error.message);
  }
}

async function renderMedia(space) {
  space.innerHTML = `${workspaceHeader({ eyebrow: "Hình ảnh", title: "Thư viện ảnh", description: "Tải lên và kiểm tra các hình ảnh đang dùng cho website.", location: "Toàn bộ website" })}<section class="media-toolbar"><div><strong>Thêm ảnh mới</strong><span>JPG, PNG, WebP hoặc AVIF · tối đa 8 MB</span></div><label class="button button-secondary" for="media-upload">Chọn ảnh</label><input class="visually-hidden" id="media-upload" type="file" accept="image/jpeg,image/png,image/webp,image/avif" /></section><section class="media-grid" id="media-grid"><p class="loading-copy">Đang tải thư viện ảnh…</p></section>`;
  try {
    state.assets = await api("/api/admin/media/");
    mediaGrid(space.querySelector("#media-grid"));
  } catch (error) {
    space.querySelector("#media-grid").innerHTML =
      `<p class="form-error">${escape(error.message)}</p>`;
  }
  space
    .querySelector("#media-upload")
    .addEventListener("change", async (event) => {
      const file = event.currentTarget.files?.[0];
      if (!file) return;
      try {
        state.assets.unshift(await uploadAsset(file));
        mediaGrid(space.querySelector("#media-grid"));
      } catch (error) {
        alert(error.message);
      }
    });
}
function mediaGrid(grid) {
  grid.innerHTML = state.assets.length
    ? state.assets
        .map(
          (asset) =>
            `<article class="media-card"><img src="${escAttr(asset.url)}" alt="" /><div><strong>${escape(asset.originalName)}</strong><small>${asset.byteSize ? `${Math.ceil(asset.byteSize / 1024)} KB` : ""}</small></div></article>`,
        )
        .join("")
    : `<div class="empty-state"><strong>Chưa có ảnh trong thư viện</strong><span>Tải ảnh lên để dùng cho bài viết và các mục trên website.</span></div>`;
}

function bindAppointmentRows(scope) {
  scope.querySelectorAll("[data-appointment]").forEach((button) =>
    button.addEventListener("click", () => {
      const date = button.dataset.appointmentDate;
      state.bookingAppointmentCode = button.dataset.appointment;
      if (date) {
        state.bookingSelectedDate = date;
        state.bookingMonth = date.slice(0, 7);
      }
      state.view = "booking";
      renderShell();
    }),
  );
}

async function openPicker(config) {
  state.picker = config;
  if (!state.assets.length) state.assets = await api("/api/admin/media/");
  renderShell();
}
function renderPicker() {
  if (!state.picker) return "";
  return `<div class="picker-overlay" role="dialog" aria-modal="true" aria-labelledby="picker-title" id="asset-picker"><section class="picker-dialog"><header><div><p>Thư viện ảnh</p><h2 id="picker-title">Chọn ảnh để sử dụng</h2></div><button class="icon-button" data-close-picker aria-label="Đóng thư viện ảnh" type="button">×</button></header><div class="picker-grid">${state.assets.length ? state.assets.map((asset) => `<button class="picker-asset" data-pick-asset="${asset.id}" type="button"><img src="${escAttr(asset.url)}" alt="" /><span>${escape(asset.originalName)}</span></button>`).join("") : `<div class="empty-state"><strong>Chưa có ảnh</strong><span>Tải ảnh mới lên bên dưới.</span></div>`}</div><footer><label class="button button-secondary" for="picker-upload">Tải ảnh mới</label><input class="visually-hidden" id="picker-upload" type="file" accept="image/jpeg,image/png,image/webp,image/avif" /></footer></section></div>`;
}
function bindPicker() {
  const picker = app.querySelector("#asset-picker");
  if (!picker) return;
  picker.querySelector("[data-close-picker]").addEventListener("click", () => {
    state.picker = null;
    renderShell();
  });
  picker
    .querySelectorAll("[data-pick-asset]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        applyAsset(
          state.assets.find((asset) => asset.id === button.dataset.pickAsset),
        ),
      ),
    );
  picker
    .querySelector("#picker-upload")
    .addEventListener("change", async (event) => {
      const file = event.currentTarget.files?.[0];
      if (!file) return;
      try {
        const asset = await uploadAsset(file);
        state.assets.unshift(asset);
        applyAsset(asset);
      } catch (error) {
        alert(error.message);
      }
    });
}
function applyAsset(asset, alternativeText) {
  if (!asset || !state.picker) return;
  const {
    model,
    prop,
    altProp,
    rich,
    richCollection = "content",
  } = state.picker;
  if (rich) {
    model[richCollection] ??= [{}];
    model[richCollection][0] = {
      ...model[richCollection][0],
      __component: "blocks.rich-text",
      body: `${model[richCollection][0]?.body || ""}<p><img src="${escAttr(asset.url)}" alt="${escAttr(alternativeText || asset.alternativeText)}" /></p>`,
    };
  } else {
    set(model, prop, asset.url);
    if (altProp)
      set(model, altProp, alternativeText || asset.alternativeText || "");
  }
  state.picker = null;
  markDirty();
  renderShell();
}

async function boot() {
  try {
    const session = await api("/api/admin/session");
    state.user = session.user;
    await loadRequestToken();
    await loadContent();
    renderShell();
  } catch {
    renderLogin();
  }
}
boot();
