import { state } from "./admin-state.js";
import { openAppointmentDetail } from "./admin-appointment-detail.js";
import {
  arrowIcon,
  escAttr,
  escape,
  longDateLabel,
  monthTitle,
  shiftMonth,
  shortDateLabel,
  statusLabel,
  statusTone,
  toIsoDate,
} from "./admin-utils.js";

const WEEKDAYS = [
  ["mon", "Thứ hai"],
  ["tue", "Thứ ba"],
  ["wed", "Thứ tư"],
  ["thu", "Thứ năm"],
  ["fri", "Thứ sáu"],
  ["sat", "Thứ bảy"],
  ["sun", "Chủ nhật"],
];
const SLOT_DURATIONS = [30, 45, 60, 90, 120];
const MAX_SCHEDULE_RULES = 21;

export const appointmentRow = (item, showDate = false) =>
  `<button class="appointment-row ${item.requiresUrgentReview ? "is-urgent" : ""}" data-appointment="${escAttr(item.bookingCode)}" data-appointment-date="${escAttr(item.appointmentDate)}" type="button"><span class="appointment-slot"><time>${escape(item.appointmentTime)}</time>${showDate ? `<small>${escape(shortDateLabel(item.appointmentDate))}</small>` : ""}</span><span><strong>${escape(item.fullName)}</strong><small>${escape(item.service)}</small></span>${item.requiresUrgentReview ? `<span class="status-chip urgent">Ưu tiên</span>` : `<span class="status-chip ${statusTone(item.status)}">${escape(statusLabel(item.status))}</span>`}<span aria-hidden="true">›</span></button>`;

export async function renderBooking(space, api) {
  space.innerHTML = `<section class="booking-calendar-workspace"><div class="booking-calendar-panel"><header class="calendar-toolbar" id="calendar-toolbar"><p class="loading-copy">Đang tải lịch tháng…</p></header><div id="calendar-status" class="calendar-status-summary"></div><div id="calendar-grid" class="calendar-table-wrap"><p class="loading-copy">Đang tải lịch hẹn…</p></div></div></section>`;
  try {
    await loadBookingCalendar(space, api);
    if (state.bookingAppointmentCode) {
      const bookingCode = state.bookingAppointmentCode;
      state.bookingAppointmentCode = null;
      openBookingDetail(space, bookingCode, api);
    }
  } catch (error) {
    space.querySelector("#calendar-grid").innerHTML =
      `<p class="form-error calendar-error">${escape(error.message)}</p>`;
  }
}

async function loadBookingCalendar(space, api) {
  const query = new URLSearchParams();
  if (state.bookingSelectedDate) query.set("date", state.bookingSelectedDate);
  if (state.bookingMonth) query.set("month", state.bookingMonth);
  const overview = await api(`/api/admin/booking/overview?${query}`);
  state.booking = overview;
  state.bookingSelectedDate ??= overview.date;
  state.bookingMonth = overview.month;
  renderBookingCalendar(space, overview, api);
}

export async function renderBookingSchedule(space, api) {
  space.innerHTML = `<section class="booking-settings-workspace" aria-labelledby="booking-settings-title"><header class="booking-settings-heading"><p>Điều hành lịch nhận hẹn</p><h2 id="booking-settings-title">Giờ khám &amp; khả dụng</h2><span>Thiết lập này quyết định ngày và khung giờ khách có thể chọn trên website.</span></header><div class="booking-settings-panel" id="schedule-form"><p class="loading-copy">Đang tải cấu hình giờ khám…</p></div></section>`;
  const target = space.querySelector("#schedule-form");
  try {
    const overview = await api("/api/admin/booking/overview");
    state.booking = overview;
    scheduleForm(target, overview, api);
  } catch (error) {
    target.innerHTML = `<p class="form-error calendar-error">${escape(error.message)}</p>`;
  }
}

function renderBookingCalendar(space, overview, api) {
  const upcoming = overview.upcomingAppointments || [];
  const pending = upcoming.filter((item) => item.status === "pending");
  const confirmed = upcoming.filter((item) => item.status === "confirmed");
  const urgent = upcoming.filter((item) => item.requiresUrgentReview);
  space.querySelector("#calendar-toolbar").innerHTML =
    `<div class="calendar-navigation"><button class="button button-secondary" id="calendar-today" type="button">Hôm nay</button><div class="calendar-arrow-group"><button class="calendar-arrow" id="calendar-previous" type="button" aria-label="Tháng trước">${arrowIcon("previous")}</button><button class="calendar-arrow" id="calendar-next" type="button" aria-label="Tháng sau">${arrowIcon("next")}</button></div></div><h3 id="calendar-title">${escape(monthTitle(overview.month))}</h3><label class="month-field" for="calendar-month"><span>Chọn tháng</span><input id="calendar-month" type="month" aria-label="Chọn tháng" value="${escAttr(overview.month)}" /></label>`;
  space.querySelector("#calendar-status").innerHTML = [
    ["Sắp tới", upcoming.length, "upcoming"],
    ["Chờ xác nhận", pending.length, "warning"],
    ["Đã xác nhận", confirmed.length, "success"],
    ["Cần ưu tiên", urgent.length, "urgent"],
  ]
    .map(
      ([label, count, tone]) =>
        `<div class="calendar-status-item ${tone}"><span>${escape(label)}</span><strong>${count}</strong></div>`,
    )
    .join("");
  space.querySelector("#calendar-grid").innerHTML = monthCalendar(overview);

  space
    .querySelectorAll("[data-appointment]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        openBookingDetail(space, button.dataset.appointment, api, button),
      ),
    );

  space
    .querySelectorAll("[data-calendar-date]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        selectBookingDate(space, button.dataset.calendarDate, api).catch(
          (error) => alert(error.message),
        ),
      ),
    );
  space
    .querySelector("#calendar-previous")
    .addEventListener("click", () =>
      changeBookingMonth(space, shiftMonth(overview.month, -1), api),
    );
  space
    .querySelector("#calendar-next")
    .addEventListener("click", () =>
      changeBookingMonth(space, shiftMonth(overview.month, 1), api),
    );
  space.querySelector("#calendar-today").addEventListener("click", () => {
    state.bookingSelectedDate = overview.today;
    state.bookingMonth = overview.today.slice(0, 7);
    loadBookingCalendar(space, api).catch((error) => alert(error.message));
  });
  space
    .querySelector("#calendar-month")
    .addEventListener("change", (event) =>
      changeBookingMonth(space, event.currentTarget.value, api),
    );
}

export function monthCalendar(overview) {
  const [year, month] = overview.month.split("-").map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month - 1, 1 - mondayOffset);
  const dayCount = new Date(year, month, 0).getDate();
  const cellCount = mondayOffset + dayCount <= 35 ? 35 : 42;
  const appointmentsByDate = new Map();
  for (const appointment of overview.calendarAppointments || []) {
    const appointments =
      appointmentsByDate.get(appointment.appointmentDate) || [];
    appointments.push(appointment);
    appointmentsByDate.set(appointment.appointmentDate, appointments);
  }
  const cells = Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const value = toIsoDate(date);
    const appointments = appointmentsByDate.get(value) || [];
    const outside = value.slice(0, 7) !== overview.month;
    const selected = value === state.bookingSelectedDate;
    const today = value === overview.today;
    const accessibleStatus = appointments.length
      ? `${appointments.length} lịch hẹn: ${appointments.map((item) => `${item.appointmentTime} ${statusLabel(item.status)}`).join(", ")}`
      : "Không có lịch hẹn";
    return `<td class="calendar-cell ${outside ? "is-outside" : ""}"><div class="calendar-day ${selected ? "is-selected" : ""} ${today ? "is-today" : ""}"><button class="calendar-day-number" data-calendar-date="${value}" type="button" aria-label="${escAttr(`${longDateLabel(value)}. ${accessibleStatus}`)}" aria-pressed="${selected}" ${today ? 'aria-current="date"' : ""}>${date.getDate()}</button><div class="calendar-events">${appointments
      .map(
        (item) =>
          `<button class="calendar-event ${statusTone(item.status)} ${item.requiresUrgentReview ? "urgent" : ""}" data-appointment="${escAttr(item.bookingCode)}" data-appointment-date="${escAttr(item.appointmentDate)}" type="button" aria-label="${escAttr(`${item.appointmentTime}, ${item.fullName}, ${item.requiresUrgentReview ? "Cần ưu tiên" : statusLabel(item.status)}`)}"><time>${escape(item.appointmentTime)}</time><span>${escape(item.fullName)}</span></button>`,
      )
      .join("")}</div></div></td>`;
  });
  const rows = Array.from(
    { length: cellCount / 7 },
    (_, row) => `<tr>${cells.slice(row * 7, row * 7 + 7).join("")}</tr>`,
  ).join("");
  return `<table class="month-calendar" aria-labelledby="calendar-title"><caption class="visually-hidden">Lịch hẹn ${escape(monthTitle(overview.month))}</caption><thead><tr>${["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"].map((day) => `<th scope="col">${day}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
}

function openBookingDetail(space, bookingCode, api, trigger) {
  if (!bookingCode) return;
  openAppointmentDetail({
    api,
    app: document.querySelector("#app"),
    bookingCode,
    onUpdated: () => loadBookingCalendar(space, api),
    trigger,
  });
}

async function selectBookingDate(space, value, api) {
  state.bookingSelectedDate = value;
  const month = value.slice(0, 7);
  if (month !== state.bookingMonth) {
    state.bookingMonth = month;
    await loadBookingCalendar(space, api);
    return;
  }
  space.querySelectorAll("[data-calendar-date]").forEach((button) => {
    const selected = button.dataset.calendarDate === value;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function changeBookingMonth(space, month, api) {
  if (!month) return;
  state.bookingMonth = month;
  state.bookingSelectedDate =
    month === state.booking.today.slice(0, 7)
      ? state.booking.today
      : `${month}-01`;
  loadBookingCalendar(space, api).catch((error) => alert(error.message));
}

function scheduleShift(rule, dayLabel, index) {
  const shiftNumber = index + 1;
  return `<div class="schedule-shift" data-rule><strong class="schedule-shift-index">Ca ${shiftNumber}</strong><label class="field"><span>Bắt đầu</span><input data-start type="time" value="${escAttr(rule.startTime)}" aria-label="${dayLabel}, ca ${shiftNumber}: giờ bắt đầu" /></label><label class="field"><span>Kết thúc</span><input data-end type="time" value="${escAttr(rule.endTime)}" aria-label="${dayLabel}, ca ${shiftNumber}: giờ kết thúc" /></label><label class="field schedule-duration"><span>Thời lượng mỗi lượt</span><select data-minutes aria-label="${dayLabel}, ca ${shiftNumber}: thời lượng mỗi lượt">${SLOT_DURATIONS.map((minutes) => `<option value="${minutes}" ${rule.slotMinutes === minutes ? "selected" : ""}>${minutes} phút</option>`).join("")}</select></label><div class="schedule-shift-actions"><label class="schedule-active"><span class="switch"><input data-active type="checkbox" ${rule.active ? "checked" : ""} aria-label="${dayLabel}, ca ${shiftNumber}: nhận lịch" /><span aria-hidden="true"></span></span><span data-active-copy>${rule.active ? "Đang mở" : "Tạm đóng"}</span></label><button class="button button-secondary schedule-remove" data-remove-shift type="button" aria-label="Xoá ca ${shiftNumber} của ${dayLabel}">Xoá ca</button></div></div>`;
}

function scheduleDay([weekday, label], rules) {
  const dayRules = rules.filter((rule) => rule.weekday === weekday);
  return `<section class="schedule-day" data-schedule-day="${weekday}" data-day-label="${label}" aria-labelledby="schedule-${weekday}"><header class="schedule-day-heading"><div><h4 id="schedule-${weekday}">${label}</h4><span data-day-summary></span></div><button class="button button-secondary" data-add-shift type="button" aria-label="Thêm ca cho ${label}">＋ Thêm ca</button></header><div class="schedule-shifts">${dayRules.map((rule, index) => scheduleShift(rule, label, index)).join("")}</div></section>`;
}

function renumberScheduleDay(day) {
  const dayLabel = day.dataset.dayLabel;
  const rows = [...day.querySelectorAll("[data-rule]")];
  rows.forEach((row, index) => {
    const shiftNumber = index + 1;
    row.querySelector(".schedule-shift-index").textContent =
      `Ca ${shiftNumber}`;
    row
      .querySelector("[data-start]")
      .setAttribute(
        "aria-label",
        `${dayLabel}, ca ${shiftNumber}: giờ bắt đầu`,
      );
    row
      .querySelector("[data-end]")
      .setAttribute(
        "aria-label",
        `${dayLabel}, ca ${shiftNumber}: giờ kết thúc`,
      );
    row
      .querySelector("[data-minutes]")
      .setAttribute(
        "aria-label",
        `${dayLabel}, ca ${shiftNumber}: thời lượng mỗi lượt`,
      );
    row
      .querySelector("[data-active]")
      .setAttribute("aria-label", `${dayLabel}, ca ${shiftNumber}: nhận lịch`);
    row
      .querySelector("[data-remove-shift]")
      .setAttribute("aria-label", `Xoá ca ${shiftNumber} của ${dayLabel}`);
  });
}

function updateScheduleSummary(target) {
  target.querySelectorAll("[data-schedule-day]").forEach((day) => {
    const rows = [...day.querySelectorAll("[data-rule]")];
    const activeCount = rows.filter(
      (row) => row.querySelector("[data-active]").checked,
    ).length;
    day.querySelector("[data-day-summary]").textContent = rows.length
      ? activeCount
        ? `${activeCount} ca đang mở`
        : "Tạm ngừng nhận lịch"
      : "Chưa có ca khám";
    day.classList.toggle("is-closed", activeCount === 0);
  });
  const reachedLimit =
    target.querySelectorAll("[data-rule]").length >= MAX_SCHEDULE_RULES;
  target.querySelectorAll("[data-add-shift]").forEach((button) => {
    button.disabled = reachedLimit;
    button.title = reachedLimit
      ? `Tối đa ${MAX_SCHEDULE_RULES} ca trong một tuần.`
      : "";
  });
}

function setScheduleDirty(target) {
  const status = target.querySelector("#schedule-save-status");
  const button = target.querySelector("#save-schedule");
  status.textContent = "Có thay đổi chưa lưu";
  button.textContent = "Lưu giờ khám";
  button.disabled = false;
}

function nextShift(day) {
  const lastEnd = day.querySelector("[data-rule]:last-child [data-end]")?.value;
  const startTime = lastEnd && lastEnd < "23:00" ? lastEnd : "09:00";
  const [hour, minute] = startTime.split(":").map(Number);
  const endMinutes = hour * 60 + minute + 60;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
  return { active: false, endTime, slotMinutes: 60, startTime };
}

export function scheduleForm(target, overview, api) {
  target.innerHTML = `<section class="schedule-card" aria-labelledby="booking-window-title"><header class="schedule-card-heading"><div><h3 id="booking-window-title">Quy tắc nhận lịch</h3><p>Giới hạn thời gian khách có thể chọn lịch trên website.</p></div></header><div class="schedule-settings"><label class="field"><span>Mở lịch trước tối đa</span><input id="window-days" type="number" min="1" max="90" value="${overview.settings.windowDays}" /><small>Từ 1 đến 90 ngày tính từ hôm nay.</small></label><label class="field"><span>Thời gian báo trước tối thiểu</span><input id="notice-hours" type="number" min="0" max="72" value="${overview.settings.minimumNoticeHours}" /><small>Không nhận lịch mới sát giờ hơn mức này.</small></label></div></section><section class="schedule-card" aria-labelledby="weekly-schedule-title"><header class="schedule-card-heading"><div><h3 id="weekly-schedule-title">Lịch làm việc hằng tuần</h3><p>Mỗi ngày có thể có nhiều ca. Chỉ các ca đang mở mới xuất hiện cho khách chọn.</p></div></header><div class="schedule-week">${WEEKDAYS.map((day) => scheduleDay(day, overview.rules)).join("")}</div></section><footer class="schedule-savebar"><span id="schedule-save-status" role="status" aria-live="polite">Đã đồng bộ</span><button class="button button-primary" id="save-schedule" type="button">Lưu giờ khám</button></footer>`;
  updateScheduleSummary(target);

  target.addEventListener("input", () => setScheduleDirty(target));
  target.addEventListener("change", (event) => {
    if (event.target.matches("[data-active]")) {
      event.target
        .closest(".schedule-active")
        .querySelector("[data-active-copy]").textContent = event.target.checked
        ? "Đang mở"
        : "Tạm đóng";
      updateScheduleSummary(target);
    }
    setScheduleDirty(target);
  });
  target.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-shift]");
    if (addButton) {
      if (target.querySelectorAll("[data-rule]").length >= MAX_SCHEDULE_RULES)
        return;
      const day = addButton.closest("[data-schedule-day]");
      const shifts = day.querySelector(".schedule-shifts");
      const index = shifts.querySelectorAll("[data-rule]").length;
      shifts.insertAdjacentHTML(
        "beforeend",
        scheduleShift(nextShift(day), day.dataset.dayLabel, index),
      );
      updateScheduleSummary(target);
      setScheduleDirty(target);
      shifts.querySelector("[data-rule]:last-child [data-start]").focus();
      return;
    }

    const removeButton = event.target.closest("[data-remove-shift]");
    if (!removeButton) return;
    const day = removeButton.closest("[data-schedule-day]");
    removeButton.closest("[data-rule]").remove();
    renumberScheduleDay(day);
    updateScheduleSummary(target);
    setScheduleDirty(target);
    day.querySelector("[data-add-shift]").focus();
  });

  target
    .querySelector("#save-schedule")
    .addEventListener("click", async (event) => {
      const button = event.currentTarget;
      const status = target.querySelector("#schedule-save-status");
      const rules = [...target.querySelectorAll("[data-schedule-day]")].flatMap(
        (day) =>
          [...day.querySelectorAll("[data-rule]")].map((row) => ({
            weekday: day.dataset.scheduleDay,
            startTime: row.querySelector("[data-start]").value,
            endTime: row.querySelector("[data-end]").value,
            slotMinutes: Number(row.querySelector("[data-minutes]").value),
            active: row.querySelector("[data-active]").checked,
          })),
      );
      button.disabled = true;
      button.textContent = "Đang lưu…";
      status.textContent = "Đang lưu thay đổi";
      try {
        await api("/api/admin/booking/schedule", {
          method: "PUT",
          body: JSON.stringify({
            windowDays: Number(target.querySelector("#window-days").value),
            minimumNoticeHours: Number(
              target.querySelector("#notice-hours").value,
            ),
            rules,
          }),
        });
        button.textContent = "Đã lưu";
        button.disabled = false;
        status.textContent = "Đã đồng bộ";
      } catch (error) {
        alert(error.message);
        button.disabled = false;
        button.textContent = "Lưu giờ khám";
        status.textContent = "Chưa lưu được thay đổi";
      }
    });
}
