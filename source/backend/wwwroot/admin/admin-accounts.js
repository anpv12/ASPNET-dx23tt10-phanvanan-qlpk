import { escAttr, escape } from "./admin-utils.js";

const roleLabels = { admin: "Quản trị viên", editor: "Biên tập viên" };
let accounts = [];
let creating = false;
let selectedId = null;
let flashMessage = "";

export function accountRoleLabel(role) {
  return roleLabels[role] || role;
}

function accountListItem(account) {
  const status = account.active ? "Đang hoạt động" : "Đã khoá";
  const selected = account.id === selectedId;
  return `<button class="account-list-item ${selected ? "is-selected" : ""}" aria-pressed="${selected}" data-account-id="${escAttr(account.id)}" type="button"><span><strong>${escape(account.displayName)}</strong>${account.isCurrent ? "<small>Bạn</small>" : ""}</span><span>${escape(account.email)}</span><span>${escape(accountRoleLabel(account.role))} · ${status}</span></button>`;
}

function roleOptions(role) {
  return Object.entries(roleLabels)
    .map(
      ([value, label]) =>
        `<option value="${value}" ${role === value ? "selected" : ""}>${label}</option>`,
    )
    .join("");
}

function renderSectionHeading(title, description, id) {
  return `<div class="account-section-heading"><h3 id="${id}">${title}</h3><p>${description}</p></div>`;
}

function renderAccountForm(account) {
  const isNew = !account;
  const isCurrent = account?.isCurrent;
  const active = isNew || account.active;
  const accountStatus = account
    ? `<span class="status-chip status-chip--${account.active ? "active" : "locked"}">${account.active ? "Đang hoạt động" : "Đã khoá"}</span>`
    : "";
  const accessControl = isNew
    ? ""
    : `<label class="account-status-option"><input aria-label="Cho phép đăng nhập" name="active" type="checkbox" ${active ? "checked" : ""} ${isCurrent ? "disabled" : ""} /><span><strong>Cho phép đăng nhập</strong><small>${isCurrent ? "Không thể tự khoá tài khoản đang sử dụng." : "Tắt quyền truy cập sẽ chặn các lần đăng nhập tiếp theo."}</small></span></label>`;
  const initialPassword = isNew
    ? `<section class="account-section" aria-labelledby="account-initial-password-title">${renderSectionHeading("Bảo mật ban đầu", "Thiết lập mật khẩu dùng cho lần đăng nhập đầu tiên.", "account-initial-password-title")}<div class="account-section-content"><label class="field"><span>Mật khẩu ban đầu</span><input aria-label="Mật khẩu ban đầu" autocomplete="new-password" name="password" required minlength="12" maxlength="128" type="password" /><small>Từ 12 đến 128 ký tự.</small></label></div></section>`
    : "";
  const passwordReset = account
    ? `<form class="account-password-form" id="account-password-form"><section class="account-section" aria-labelledby="account-password-title">${renderSectionHeading("Đặt lại mật khẩu", "Mật khẩu cũ sẽ ngừng sử dụng ngay sau khi hoàn tất.", "account-password-title")}<div class="account-section-content account-security-controls"><label class="field"><span>Mật khẩu mới</span><input aria-label="Mật khẩu mới" autocomplete="new-password" name="password" required minlength="12" maxlength="128" type="password" /><small>Từ 12 đến 128 ký tự.</small></label><button class="button button-secondary" type="submit">Đặt lại mật khẩu</button><p class="form-error" data-password-error role="alert" tabindex="-1" hidden></p><p class="form-success" data-password-success role="status" hidden></p></div></section></form>`
    : "";

  return `<section class="account-editor panel" aria-labelledby="account-editor-title"><header class="account-editor-heading"><div><span>${isNew ? "Tài khoản mới" : "Thông tin tài khoản"}</span><h2 id="account-editor-title">${isNew ? "Thêm tài khoản" : escape(account.displayName)}</h2></div>${accountStatus}</header><form class="account-form" id="account-form"><section class="account-section" aria-labelledby="account-identity-title">${renderSectionHeading("Thông tin đăng nhập", "Thông tin nhận diện và địa chỉ dùng để đăng nhập.", "account-identity-title")}<div class="account-section-content account-field-grid"><label class="field"><span>Tên hiển thị</span><input aria-label="Tên hiển thị" autocomplete="name" name="displayName" required minlength="2" maxlength="100" value="${escAttr(account?.displayName || "")}" /></label><label class="field"><span>Email đăng nhập</span><input aria-label="Email đăng nhập" autocomplete="email" name="email" required maxlength="254" type="email" value="${escAttr(account?.email || "")}" /></label></div></section><section class="account-section" aria-labelledby="account-access-title">${renderSectionHeading("Quyền truy cập", "Vai trò quyết định phạm vi thao tác trong hệ thống.", "account-access-title")}<div class="account-section-content account-access-controls"><label class="field"><span>Vai trò</span><select aria-label="Vai trò" name="role" ${isCurrent ? "disabled" : ""}>${roleOptions(account?.role || "editor")}</select><small>${isCurrent ? "Không thể tự hạ quyền tài khoản đang đăng nhập." : "Quản trị viên quản lý tài khoản; biên tập viên quản lý nội dung và lịch."}</small></label>${accessControl}</div></section>${initialPassword}<footer class="account-form-footer"><div class="account-form-feedback"><p class="account-form-hint">${isNew ? "Kiểm tra lại email, vai trò và mật khẩu trước khi tạo." : "Các thay đổi chỉ có hiệu lực sau khi lưu."}</p><p class="form-error" data-account-error role="alert" tabindex="-1" hidden></p><p class="form-success" data-account-success role="status" ${flashMessage ? "" : "hidden"}>${escape(flashMessage)}</p></div><button class="button button-primary" type="submit">${isNew ? "Tạo tài khoản" : "Lưu thay đổi"}</button></footer></form>${passwordReset}</section>`;
}

function renderAccountsWorkspace(space, api, currentUser, onCurrentUserChange) {
  const selected = creating
    ? null
    : accounts.find((account) => account.id === selectedId) || accounts[0];
  if (selected) selectedId = selected.id;
  space.innerHTML = `<section class="accounts-workspace"><header class="accounts-heading panel"><div><span>Quản trị hệ thống</span><h1>Quản lý tài khoản</h1><p>Tạo tài khoản, phân vai trò và kiểm soát quyền đăng nhập của nhân viên.</p></div><button class="button button-primary" data-create-account type="button">Thêm tài khoản</button></header><div class="accounts-layout"><aside class="account-list panel" aria-label="Danh sách tài khoản"><div class="account-list-summary"><strong>${accounts.length} tài khoản</strong><span>${accounts.filter((account) => account.active).length} đang hoạt động</span></div><div class="account-list-items">${accounts.map(accountListItem).join("")}</div></aside>${renderAccountForm(selected)}</div></section>`;

  space.querySelector("[data-create-account]").addEventListener("click", () => {
    creating = true;
    selectedId = null;
    flashMessage = "";
    renderAccountsWorkspace(space, api, currentUser, onCurrentUserChange);
    space.querySelector("[name='displayName']")?.focus();
  });
  space.querySelectorAll("[data-account-id]").forEach((button) =>
    button.addEventListener("click", () => {
      creating = false;
      selectedId = button.dataset.accountId;
      flashMessage = "";
      renderAccountsWorkspace(space, api, currentUser, onCurrentUserChange);
    }),
  );
  bindAccountForm(space, api, selected, currentUser, onCurrentUserChange);
  if (selected) bindPasswordForm(space, api, selected);
  flashMessage = "";
}

function setFormMessage(form, selector, message) {
  const target = form.querySelector(selector);
  target.textContent = message;
  target.hidden = !message;
  if (message && selector.includes("error")) target.focus?.();
}

function bindAccountForm(
  space,
  api,
  account,
  currentUser,
  onCurrentUserChange,
) {
  const form = space.querySelector("#account-form");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector("[type='submit']");
    const wasActive = account?.active ?? true;
    const active = account?.isCurrent
      ? true
      : Boolean(form.elements.active?.checked ?? true);
    if (
      account &&
      wasActive &&
      !active &&
      !window.confirm(`Khoá tài khoản ${account.displayName}?`)
    )
      return;
    submitButton.disabled = true;
    setFormMessage(form, "[data-account-error]", "");
    try {
      const payload = {
        active,
        displayName: form.elements.displayName.value,
        email: form.elements.email.value,
        role: account?.isCurrent ? "admin" : form.elements.role.value,
        ...(account ? {} : { password: form.elements.password.value }),
      };
      const saved = await api(
        account ? `/api/admin/accounts/${account.id}` : "/api/admin/accounts/",
        {
          body: JSON.stringify(payload),
          method: account ? "PUT" : "POST",
        },
      );
      if (saved.isCurrent) {
        onCurrentUserChange({
          ...currentUser,
          displayName: saved.displayName,
          email: saved.email,
        });
      }
      accounts = await api("/api/admin/accounts/");
      selectedId = saved.id;
      creating = false;
      flashMessage = account
        ? "Đã lưu thay đổi tài khoản."
        : "Đã tạo tài khoản mới.";
      renderAccountsWorkspace(space, api, currentUser, onCurrentUserChange);
    } catch (error) {
      submitButton.disabled = false;
      setFormMessage(form, "[data-account-error]", error.message);
    }
  });
}

function bindPasswordForm(space, api, account) {
  const form = space.querySelector("#account-password-form");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!window.confirm(`Đặt lại mật khẩu cho ${account.displayName}?`)) return;
    const submitButton = form.querySelector("[type='submit']");
    submitButton.disabled = true;
    setFormMessage(form, "[data-password-error]", "");
    setFormMessage(form, "[data-password-success]", "");
    try {
      await api(`/api/admin/accounts/${account.id}/password`, {
        body: JSON.stringify({ password: form.elements.password.value }),
        method: "POST",
      });
      form.reset();
      setFormMessage(form, "[data-password-success]", "Đã đặt lại mật khẩu.");
    } catch (error) {
      setFormMessage(form, "[data-password-error]", error.message);
    } finally {
      submitButton.disabled = false;
    }
  });
}

export async function renderAccounts(
  space,
  api,
  currentUser,
  onCurrentUserChange,
) {
  space.innerHTML = `<section class="panel account-loading" role="status">Đang tải danh sách tài khoản…</section>`;
  try {
    accounts = await api("/api/admin/accounts/");
    if (!selectedId)
      selectedId =
        accounts.find((account) => account.isCurrent)?.id ||
        accounts[0]?.id ||
        null;
    renderAccountsWorkspace(space, api, currentUser, onCurrentUserChange);
  } catch (error) {
    space.innerHTML = `<section class="panel account-error" role="alert"><h1>Không tải được tài khoản</h1><p>${escape(error.message)}</p><button class="button button-secondary" data-retry-accounts type="button">Thử lại</button></section>`;
    space
      .querySelector("[data-retry-accounts]")
      .addEventListener("click", () =>
        renderAccounts(space, api, currentUser, onCurrentUserChange),
      );
  }
}
