import {
  escAttr,
  escape,
  longDateLabel,
  slugify,
  statusLabel,
  statusTone,
} from "./admin-utils.js";

const missingValue = "Chưa cung cấp";

const detailValue = (value) => {
  const normalized = String(value ?? "").trim();
  return normalized || missingValue;
};

const detailRow = (label, value, linkPrefix = "") => {
  const normalized = detailValue(value);
  const content =
    linkPrefix && normalized !== missingValue
      ? `<a href="${escAttr(`${linkPrefix}${normalized}`)}">${escape(normalized)}</a>`
      : escape(normalized);
  return `<div class="appointment-detail-row"><dt>${escape(label)}</dt><dd>${content}</dd></div>`;
};

const detailSection = (title, rows, className = "") =>
  `<section class="appointment-detail-section ${className}" aria-labelledby="${escAttr(`appointment-${slugify(title)}`)}"><h3 id="${escAttr(`appointment-${slugify(title)}`)}">${escape(title)}</h3><dl>${rows.join("")}</dl></section>`;

const createdAtLabel = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return missingValue;
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
};

export function renderAppointmentDetails(item) {
  const urgentNotice = item.requiresUrgentReview
    ? `<div class="appointment-urgent-notice" role="alert"><strong>Cần ưu tiên xem xét</strong><span>Thông tin sàng lọc có nội dung cần nhân viên y tế kiểm tra sớm.</span></div>`
    : "";
  const hasStaffNote = Boolean(item.staffNote?.trim());
  return `<div class="appointment-detail-content"><div class="appointment-detail-heading"><div><span class="status-chip ${statusTone(item.status)}">${escape(statusLabel(item.status))}</span><p>Mã lịch hẹn: <strong>${escape(item.bookingCode)}</strong></p></div></div>${urgentNotice}<div class="appointment-detail-grid">${detailSection(
    "Lịch hẹn",
    [
      detailRow("Ngày khám", longDateLabel(item.appointmentDate)),
      detailRow("Giờ khám", item.appointmentTime),
      detailRow("Dịch vụ", item.service),
      detailRow("Nhu cầu hỗ trợ", item.careNeed),
      detailRow("Chuyên gia mong muốn", item.preferredExpert),
      detailRow("Hình thức", item.mode),
    ],
  )}${detailSection("Thông tin người khám", [
    detailRow("Họ và tên", item.fullName),
    detailRow("Ngày sinh", item.dateOfBirth),
    detailRow("Giới tính", item.gender),
    detailRow("Địa chỉ", item.address),
    detailRow("Điện thoại", item.phone, "tel:"),
    detailRow("Email", item.email, "mailto:"),
  ])}${detailSection(
    "Nội dung trao đổi",
    [
      detailRow("Vấn đề đang gặp", item.clinicalConcern),
      detailRow("Mong đợi", item.expectations),
      detailRow("Triệu chứng", item.symptoms),
      detailRow("Triệu chứng khác", item.symptomOther),
      detailRow("Tiền sử sức khỏe tâm thần", item.mentalHealthHistory),
      detailRow("Điều trị trước đây", item.previousTreatmentDetails),
      detailRow("Khung giờ thay thế", item.preferredTimeWindows),
      detailRow("Nguồn giới thiệu", item.referralSource),
    ],
    "appointment-detail-section-wide",
  )}${detailSection(
    "Thông tin an toàn",
    [
      detailRow("Ý nghĩ làm hại bản thân", item.suicidalIdeation),
      detailRow("Mức độ nguy cơ", item.suicideRiskLevel),
      detailRow("Trải nghiệm không tương ứng thực tế", item.hallucinations),
      detailRow("Lo ngại an toàn", item.safetyConcern),
    ],
    "appointment-detail-section-wide appointment-safety-section",
  )}</div></div><form class="appointment-operation-form" data-appointment-operation><div class="appointment-operation-label"><strong>Xử lý lịch hẹn</strong><small>Tạo lúc ${escape(createdAtLabel(item.createdAt))}</small></div><label class="field appointment-status-field"><span>Trạng thái</span><select name="status">${[
    ["pending", "Chờ xác nhận"],
    ["confirmed", "Đã xác nhận"],
    ["cancelled", "Đã huỷ"],
  ]
    .map(
      ([value, label]) =>
        `<option value="${value}" ${item.status === value ? "selected" : ""}>${label}</option>`,
    )
    .join(
      "",
    )}</select></label><button class="button button-secondary appointment-note-toggle" data-toggle-note type="button" aria-expanded="false" aria-controls="appointment-note-panel">Ghi chú<span class="appointment-note-indicator" data-note-indicator ${hasStaffNote ? "" : "hidden"}>Đã có</span></button><div class="appointment-note-panel" id="appointment-note-panel" data-note-panel hidden><label class="field appointment-note-field"><span>Ghi chú nội bộ</span><textarea name="staffNote" rows="2" placeholder="Ví dụ: Đã gọi xác nhận, khách sẽ đến sớm 10 phút.">${escape(item.staffNote ?? "")}</textarea></label></div><button class="button button-primary appointment-save-button" type="submit">Lưu</button><p class="appointment-cancel-warning" data-cancel-warning ${item.status === "cancelled" ? "" : "hidden"}>Lịch đã huỷ sẽ không còn xuất hiện trong danh sách lịch sắp tới.</p><p class="form-error appointment-operation-error" data-operation-error role="alert" tabindex="-1" hidden></p></form>`;
}

const focusableElements = (root) => [
  ...root.querySelectorAll(
    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  ),
];

export function openAppointmentDetail({
  api,
  app,
  bookingCode,
  onUpdated,
  trigger,
}) {
  app
    .querySelector("[data-appointment-overlay] [data-close-appointment]")
    ?.click();
  const shell = app.querySelector(".admin-shell");
  const overlay = document.createElement("div");
  overlay.className = "appointment-detail-overlay";
  overlay.dataset.appointmentOverlay = "";
  overlay.innerHTML = `<section class="appointment-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="appointment-dialog-title"><header><div><p>Hồ sơ lịch hẹn</p><h2 id="appointment-dialog-title">Chi tiết lịch khám</h2></div><button class="icon-button" data-close-appointment aria-label="Đóng chi tiết lịch hẹn" type="button">×</button></header><div class="appointment-detail-body" data-appointment-detail-body><p class="loading-copy" role="status">Đang tải thông tin lịch hẹn…</p></div></section>`;
  app.append(overlay);
  shell?.setAttribute("inert", "");
  document.body.classList.add("modal-is-open");

  const close = () => {
    document.removeEventListener("keydown", handleKeydown);
    overlay.remove();
    shell?.removeAttribute("inert");
    document.body.classList.remove("modal-is-open");
    const currentTrigger = [...app.querySelectorAll("[data-appointment]")].find(
      (button) => button.dataset.appointment === bookingCode,
    );
    (currentTrigger || (trigger?.isConnected ? trigger : null))?.focus();
  };

  const handleKeydown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = focusableElements(overlay);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  overlay
    .querySelector("[data-close-appointment]")
    .addEventListener("click", close);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) close();
  });
  document.addEventListener("keydown", handleKeydown);
  overlay.querySelector("[data-close-appointment]").focus();

  const load = async () => {
    const body = overlay.querySelector("[data-appointment-detail-body]");
    body.innerHTML = `<p class="loading-copy" role="status">Đang tải thông tin lịch hẹn…</p>`;
    try {
      const item = await api(
        `/api/admin/booking/appointments/${encodeURIComponent(bookingCode)}`,
      );
      if (!overlay.isConnected) return;
      body.innerHTML = renderAppointmentDetails(item);
      const form = body.querySelector("[data-appointment-operation]");
      const status = form.elements.status;
      const warning = form.querySelector("[data-cancel-warning]");
      const noteToggle = form.querySelector("[data-toggle-note]");
      const notePanel = form.querySelector("[data-note-panel]");
      const noteInput = form.elements.staffNote;
      const noteIndicator = form.querySelector("[data-note-indicator]");
      status.addEventListener("change", () => {
        warning.hidden = status.value !== "cancelled";
      });
      noteToggle.addEventListener("click", () => {
        const expanded = noteToggle.getAttribute("aria-expanded") === "true";
        noteToggle.setAttribute("aria-expanded", String(!expanded));
        notePanel.hidden = expanded;
        if (!expanded) noteInput.focus();
      });
      noteInput.addEventListener("input", () => {
        noteIndicator.hidden = !noteInput.value.trim();
      });
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const button = form.querySelector('[type="submit"]');
        const error = form.querySelector("[data-operation-error]");
        button.disabled = true;
        button.textContent = "Đang lưu…";
        error.hidden = true;
        form.setAttribute("aria-busy", "true");
        try {
          await api(
            `/api/admin/booking/appointments/${encodeURIComponent(bookingCode)}/status`,
            {
              body: JSON.stringify({
                staffNote: form.elements.staffNote.value,
                status: status.value,
              }),
              method: "PATCH",
            },
          );
          button.textContent = "Đã lưu";
          await onUpdated?.();
          close();
        } catch (requestError) {
          error.textContent = requestError.message;
          error.hidden = false;
          button.disabled = false;
          button.textContent = "Lưu";
          error.focus();
        } finally {
          form.removeAttribute("aria-busy");
        }
      });
    } catch (error) {
      if (!overlay.isConnected) return;
      body.innerHTML = `<div class="appointment-detail-error" role="alert"><strong>Không tải được lịch hẹn</strong><p>${escape(error.message)}</p><button class="button button-secondary" data-retry-appointment type="button">Thử lại</button></div>`;
      body
        .querySelector("[data-retry-appointment]")
        .addEventListener("click", load);
    }
  };

  load();
  return close;
}
