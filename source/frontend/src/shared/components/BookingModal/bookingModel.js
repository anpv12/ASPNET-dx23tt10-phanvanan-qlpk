export const INITIAL_BOOKING_FORM = {
  address: "",
  careNeed: "",
  clinicalConcern: "",
  consent: false,
  date: "",
  dateOfBirth: "",
  email: "",
  expectations: "",
  expert: "",
  gender: "",
  hallucinations: "",
  mentalHealthHistory: "",
  mode: "in_person",
  name: "",
  note: "",
  phone: "",
  preferredTimeWindows: [],
  previousTreatmentDetails: "",
  referralSource: "",
  safetyConcern: "",
  service: "",
  suicidalIdeation: "",
  suicideRiskLevel: "",
  symptomOther: "",
  symptoms: [],
  time: "",
};

export const BOOKING_STEP_COUNT = 6;

export function validateBookingStep(step, form) {
  if (step === 1) {
    if (form.name.trim().length < 2) return "Vui lòng nhập họ và tên.";
    if (!form.dateOfBirth) return "Vui lòng chọn ngày sinh.";
    if (!form.gender) return "Vui lòng chọn giới tính.";
    if (form.address.trim().length < 3) return "Vui lòng nhập địa chỉ.";
    if (form.phone.replace(/\D/g, "").length < 9) return "Vui lòng nhập số điện thoại hợp lệ.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Vui lòng nhập email hợp lệ.";
  }
  if (step === 2) {
    if (form.clinicalConcern.trim().length < 5) return "Vui lòng mô tả ngắn gọn vấn đề hiện tại.";
    if (form.expectations.trim().length < 5) return "Vui lòng chia sẻ mong đợi của bạn.";
    if (form.symptoms.includes("other") && form.symptomOther.trim().length < 2)
      return "Vui lòng mô tả triệu chứng khác.";
  }
  if (step === 3) {
    if (!form.suicidalIdeation || !form.hallucinations || !form.safetyConcern)
      return "Vui lòng trả lời cả ba câu hỏi an toàn.";
    if (form.suicidalIdeation === "yes" && !form.suicideRiskLevel)
      return "Vui lòng chọn mức độ gần nhất với trải nghiệm của bạn.";
  }
  if (step === 4) {
    if (!form.careNeed) return "Vui lòng chọn nhu cầu hỗ trợ.";
    if (!form.service) return "Vui lòng chọn dịch vụ cần hỗ trợ.";
    if (!form.mentalHealthHistory) return "Vui lòng cho biết đây có phải lần đầu bạn sử dụng dịch vụ.";
    if (form.mentalHealthHistory === "previous" && form.previousTreatmentDetails.trim().length < 5)
      return "Vui lòng chia sẻ ngắn gọn việc điều trị trước đây.";
  }
  if (step === 5 && (!form.date || !form.time)) return "Vui lòng chọn ngày và giờ gặp.";
  if (step === 6 && !form.consent) return "Vui lòng đồng ý để Sơn Tâm liên hệ xác nhận lịch hẹn.";
  return "";
}
