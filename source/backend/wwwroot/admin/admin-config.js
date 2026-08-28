export const bookingContentFields = [
  ["Dòng giới thiệu", "kicker"],
  ["Tiêu đề", "title"],
  ["Lời dẫn", "lead", "textarea"],
  ["Nhãn dịch vụ", "serviceLabel"],
  ["Nhãn chuyên gia", "expertLabel"],
  ["Nhãn ngày khám", "dateLabel"],
  ["Nhãn giờ khám", "timeLabel"],
  ["Nhãn hình thức gặp", "modeLabel"],
  ["Tiêu đề thông tin liên hệ", "contactTitle"],
  ["Gợi ý họ tên", "namePlaceholder"],
  ["Gợi ý số điện thoại", "phonePlaceholder"],
  ["Gợi ý email", "emailPlaceholder"],
  ["Gợi ý ghi chú", "notePlaceholder"],
  ["Nhãn nút gửi", "submitLabel"],
  ["Thông báo quyền riêng tư", "privacyNotice", "textarea"],
  ["Tiêu đề thành công", "successTitle"],
  ["Nội dung thành công", "successText", "textarea"],
  ["Nội dung khi có lỗi", "errorText", "textarea"],
  ["Tên các bước", "flow.stepLabels", "lines"],
  ["Mẫu chỉ báo bước", "flow.stepEyebrow"],
  ["Nhãn không bắt buộc", "flow.optionalLabel"],
  ["Nhãn chọn nhiều", "flow.multipleChoiceLabel"],
  ["Bước thông tin · Tiêu đề", "flow.basic.title"],
  ["Bước thông tin · Lời dẫn", "flow.basic.lead", "textarea"],
  ["Bước thông tin · Họ tên", "flow.basic.nameLabel"],
  ["Bước thông tin · Ngày sinh", "flow.basic.birthDateLabel"],
  ["Bước thông tin · Giới tính", "flow.basic.genderLabel"],
  ["Bước thông tin · Địa chỉ", "flow.basic.addressLabel"],
  ["Bước thông tin · Điện thoại", "flow.basic.phoneLabel"],
  ["Bước thông tin · Email", "flow.basic.emailLabel"],
  ["Lưu hồ sơ · Nhãn đồng ý", "flow.basic.rememberProfileLabel"],
  [
    "Lưu hồ sơ · Giải thích",
    "flow.basic.rememberProfileDescription",
    "textarea",
  ],
  ["Lưu hồ sơ · Quên thông tin", "flow.basic.forgetProfileLabel"],
  ["Bước vấn đề · Tiêu đề", "flow.concerns.title"],
  ["Bước vấn đề · Lời dẫn", "flow.concerns.lead", "textarea"],
  ["Bước vấn đề · Câu mô tả", "flow.concerns.clinicalConcernLabel", "textarea"],
  ["Bước vấn đề · Câu mong đợi", "flow.concerns.expectationsLabel", "textarea"],
  ["Bước vấn đề · Nhãn triệu chứng", "flow.concerns.symptomsLabel"],
  ["Bước vấn đề · Nhãn triệu chứng khác", "flow.concerns.symptomOtherLabel"],
  ["Bước an toàn · Tiêu đề", "flow.safety.title"],
  ["Bước an toàn · Lời dẫn", "flow.safety.lead", "textarea"],
  ["Cảnh báo an toàn · Tiêu đề", "flow.safety.noticeTitle", "textarea"],
  ["Cảnh báo an toàn · Nội dung", "flow.safety.noticeText", "textarea"],
  ["Câu tự hại · Nhãn", "flow.safety.suicidalLabel"],
  ["Câu tự hại · Nội dung", "flow.safety.suicidalQuestion", "textarea"],
  ["Nhãn mức độ nguy cơ", "flow.safety.riskLabel"],
  ["Tên nhóm mức độ nguy cơ", "flow.safety.riskOptionsLabel"],
  ["Câu trải nghiệm thực tế · Nhãn", "flow.safety.hallucinationsLabel"],
  [
    "Câu trải nghiệm thực tế · Nội dung",
    "flow.safety.hallucinationsQuestion",
    "textarea",
  ],
  ["Câu không an toàn · Nhãn", "flow.safety.safetyConcernLabel"],
  [
    "Câu không an toàn · Nội dung",
    "flow.safety.safetyConcernQuestion",
    "textarea",
  ],
  ["Bước nhu cầu · Tiêu đề", "flow.care.title"],
  ["Bước nhu cầu · Lời dẫn", "flow.care.lead", "textarea"],
  ["Bước nhu cầu · Câu định hướng", "flow.care.directionLabel", "textarea"],
  ["Bước nhu cầu · Tên nhóm lựa chọn", "flow.care.optionsLabel"],
  ["Bước nhu cầu · Chưa chọn chuyên gia", "flow.care.unassignedExpertLabel"],
  ["Bước nhu cầu · Câu tiền sử", "flow.care.historyLabel", "textarea"],
  ["Bước nhu cầu · Nhãn điều trị trước", "flow.care.previousTreatmentLabel"],
  [
    "Bước nhu cầu · Gợi ý điều trị trước",
    "flow.care.previousTreatmentPlaceholder",
    "textarea",
  ],
  ["Bước thời gian · Tiêu đề", "flow.time.title"],
  ["Bước thời gian · Lời dẫn", "flow.time.lead", "textarea"],
  ["Bước thời gian · Khi hết lịch", "flow.time.emptyText", "textarea"],
  ["Bước thời gian · Hậu tố số giờ", "flow.time.slotCountSuffix"],
  [
    "Bước thời gian · Nhãn giờ thay thế",
    "flow.time.alternateLabel",
    "textarea",
  ],
  [
    "Bước thời gian · Lời dẫn giờ thay thế",
    "flow.time.alternateLead",
    "textarea",
  ],
  ["Xác nhận · Tiêu đề", "flow.review.title"],
  ["Xác nhận · Lời dẫn", "flow.review.lead", "textarea"],
  ["Xác nhận · Nhãn người khám", "flow.review.patientLabel"],
  ["Xác nhận · Nhãn nhu cầu", "flow.review.careNeedLabel"],
  ["Xác nhận · Nhãn dịch vụ", "flow.review.serviceLabel"],
  ["Xác nhận · Nhãn chuyên gia", "flow.review.expertLabel"],
  ["Xác nhận · Chưa chọn chuyên gia", "flow.review.unassignedExpertLabel"],
  ["Xác nhận · Nhãn thời gian", "flow.review.timeLabel"],
  ["Xác nhận · Nhãn hình thức", "flow.review.modeLabel"],
  ["Xác nhận · Nhãn ghi chú", "flow.review.noteLabel"],
  ["Xác nhận · Nhãn nguồn giới thiệu", "flow.review.referralLabel"],
  ["Thành công · Nhãn chờ xác nhận", "flow.success.pendingKicker"],
  ["Thành công · Nhãn ưu tiên", "flow.success.urgentKicker"],
  ["Thành công · Tiêu đề ưu tiên", "flow.success.urgentTitle"],
  ["Thành công · Nội dung ưu tiên", "flow.success.urgentText", "textarea"],
  ["Thành công · Nhãn mã yêu cầu", "flow.success.codeLabel"],
  ["Thành công · Nhãn thời gian", "flow.success.timeLabel"],
  ["Thành công · Nhãn nhu cầu", "flow.success.serviceLabel"],
  ["Trạng thái · Đang tải", "flow.states.loading"],
  ["Trạng thái · Thử lại", "flow.states.retry"],
  ["Lỗi · Không tải được lịch", "flow.states.availabilityError", "textarea"],
  ["Lỗi · Khung giờ vừa hết", "flow.states.conflictError", "textarea"],
  ["Lỗi · Dữ liệu không hợp lệ", "flow.states.validationError", "textarea"],
  ["Trạng thái · Khôi phục nháp", "flow.states.draftRestored", "textarea"],
  ["Trạng thái · Đã xoá nháp", "flow.states.draftCleared"],
  ["Trạng thái · Khung giờ hết hạn", "flow.states.slotExpired", "textarea"],
  ["Trạng thái · Xoá nháp", "flow.states.clearDraft"],
  ["Trạng thái · Tự điền hồ sơ", "flow.states.profileRestored", "textarea"],
  ["Trạng thái · Đã quên hồ sơ", "flow.states.profileCleared", "textarea"],
  ["Hành động · Quay lại", "flow.actions.back"],
  ["Hành động · Tiếp tục", "flow.actions.next"],
  ["Hành động · Đang gửi", "flow.actions.submitting"],
  ["Hành động · Đóng", "flow.actions.close"],
];

const bookingFields = (...paths) =>
  bookingContentFields.filter(([, path]) =>
    paths.some((candidate) =>
      candidate.endsWith(".") ? path.startsWith(candidate) : path === candidate,
    ),
  );

const withoutBookingPrefix = (fields, prefix) =>
  fields.map(([label, ...field]) => [
    label.startsWith(`${prefix} · `) ? label.slice(prefix.length + 3) : label,
    ...field,
  ]);

export const bookingContentSections = [
  {
    title: "Mở đầu và thanh bước",
    description:
      "Tiêu đề hộp thoại và chỉ dẫn giúp khách biết mình đang ở đâu trong quy trình.",
    open: true,
    fields: bookingFields(
      "kicker",
      "title",
      "lead",
      "flow.stepLabels",
      "flow.stepEyebrow",
      "flow.optionalLabel",
      "flow.multipleChoiceLabel",
    ),
  },
  {
    title: "Bước 1 · Thông tin cơ bản",
    description:
      "Nhãn, gợi ý nhập và lựa chọn lưu thông tin cơ bản trên thiết bị.",
    fields: withoutBookingPrefix(
      bookingFields(
        "contactTitle",
        "namePlaceholder",
        "phonePlaceholder",
        "emailPlaceholder",
        "flow.basic.",
      ),
      "Bước thông tin",
    ),
  },
  {
    title: "Bước 2 · Vấn đề cần hỗ trợ",
    description:
      "Câu hỏi giúp khách mô tả điều đang gặp phải và mong đợi ban đầu.",
    fields: withoutBookingPrefix(
      bookingFields("flow.concerns."),
      "Bước vấn đề",
    ),
  },
  {
    title: "Bước 3 · An toàn hiện tại",
    description: "Hướng dẫn khẩn cấp và các câu hỏi sàng lọc an toàn.",
    fields: withoutBookingPrefix(bookingFields("flow.safety."), "Bước an toàn"),
  },
  {
    title: "Bước 4 · Nhu cầu khám",
    description: "Nhãn dịch vụ, chuyên gia và thông tin điều trị trước đây.",
    fields: withoutBookingPrefix(
      bookingFields("serviceLabel", "expertLabel", "flow.care."),
      "Bước nhu cầu",
    ),
  },
  {
    title: "Bước 5 · Thời gian gặp",
    description:
      "Nhãn hình thức gặp, ngày, giờ và lựa chọn thời gian thay thế.",
    fields: withoutBookingPrefix(
      bookingFields("dateLabel", "timeLabel", "modeLabel", "flow.time."),
      "Bước thời gian",
    ),
  },
  {
    title: "Bước 6 · Xác nhận và gửi",
    description:
      "Tóm tắt thông tin, ghi chú, quyền riêng tư và nút gửi yêu cầu.",
    fields: withoutBookingPrefix(
      bookingFields(
        "notePlaceholder",
        "privacyNotice",
        "submitLabel",
        "flow.review.",
      ),
      "Xác nhận",
    ),
  },
  {
    title: "Kết quả và thông báo hệ thống",
    description:
      "Nội dung sau khi gửi, khôi phục bản nháp, tự điền hồ sơ và các trạng thái lỗi.",
    fields: bookingFields(
      "successTitle",
      "successText",
      "errorText",
      "flow.success.",
      "flow.states.",
      "flow.actions.",
    ),
  },
];

export const siteContentSections = [
  {
    title: "Thương hiệu",
    description:
      "Tên và logo xuất hiện ở đầu trang, chân trang và màn hình quản trị.",
    fields: [
      ["Tên thương hiệu", "brand.name"],
      ["Mô tả thương hiệu", "brand.descriptor"],
      ["Logo", "brand.logo", "image", "brand.logoAlt"],
    ],
  },
  {
    title: "Thông tin liên hệ",
    description:
      "Thông tin khách dùng để gọi, gửi email hoặc tìm đến phòng khám.",
    fields: [
      ["Số điện thoại", "contact.phone"],
      ["Email", "contact.email"],
      ["Địa chỉ", "contact.address", "textarea"],
    ],
  },
  {
    title: "Kênh trực tuyến và bản đồ",
    description: "Các liên kết mở khi khách chọn bản đồ, Zalo hoặc Facebook.",
    fields: [
      ["Liên kết Google Maps", "contact.mapsUrl"],
      ["Liên kết nhúng bản đồ", "contact.mapsEmbedUrl"],
      ["Liên kết Zalo", "contact.zaloUrl"],
      ["Liên kết Facebook", "contact.facebookUrl"],
    ],
  },
  {
    title: "Nút đặt lịch",
    description:
      "Nhãn hành động đặt lịch dùng tại các vị trí chính trên website.",
    fields: [["Nhãn nút đặt lịch", "bookingLabel"]],
  },
  {
    title: "Thông tin pháp lý",
    description:
      "Giấy phép và thông tin pháp nhân hiển thị ở chân trang website.",
    fields: [
      ["Số giấy phép hoạt động", "legal.activityLicense"],
      ["Mã số doanh nghiệp", "legal.businessCode"],
      ["Cơ quan cấp phép", "legal.issuer"],
      ["Ảnh giấy phép", "legal.licenseImage", "image", "legal.licenseImageAlt"],
    ],
  },
];

export const heroContentSections = [
  {
    title: "Thông điệp mở đầu",
    description: "Khối nội dung đầu tiên khách nhìn thấy khi vào trang chủ.",
    open: true,
    fields: [
      ["Dòng giới thiệu", "kicker"],
      ["Tiêu đề chính", "titleLines.0"],
      ["Dòng nhấn mạnh", "titleLines.1"],
      ["Lời nhắn", "accent", "textarea"],
      ["Nhãn chuyên môn", "proofLabel"],
      ["Các điểm chuyên môn", "proofItems", "lines"],
    ],
  },
];

const homepageSectionLabels = {
  concerns: ["Nhu cầu hỗ trợ", "Giới thiệu nhóm vấn đề khách có thể đang gặp."],
  coreValues: [
    "Giá trị cốt lõi",
    "Thông điệp về các giá trị Sơn Tâm theo đuổi.",
  ],
  services: ["Dịch vụ", "Phần dẫn vào danh sách dịch vụ của phòng khám."],
  why: [
    "Vì sao chọn Sơn Tâm",
    "Lý do và hình ảnh giúp khách hiểu cách Sơn Tâm đồng hành.",
  ],
  team: ["Đội ngũ", "Phần dẫn vào danh sách bác sĩ và chuyên gia."],
  process: ["Quy trình", "Phần dẫn vào các bước bắt đầu tại Sơn Tâm."],
  partners: ["Đối tác", "Phần dẫn vào các đơn vị đồng hành."],
  faq: ["Câu hỏi thường gặp", "Phần dẫn vào danh sách câu hỏi và trả lời."],
};

export const homepageContentSections = Object.entries(
  homepageSectionLabels,
).map(([key, [title, description]], index) => ({
  title,
  description,
  open: index === 0,
  fields: [
    ["Tiêu đề phần", `${key}.title`],
    ["Mô tả mở đầu", `${key}.description`, "textarea"],
    ["Ảnh minh hoạ", `${key}.image`, "image", `${key}.imageAlt`],
    ["Tiêu đề trên ảnh", `${key}.overlayTitle`],
    ["Nội dung trên ảnh", `${key}.overlayText`, "textarea"],
    ...(key === "concerns"
      ? [
          [
            "Ảnh khi xem chi tiết",
            "concerns.detailImage",
            "image",
            "concerns.imageAlt",
          ],
        ]
      : []),
  ],
}));

export const navigation = [
  [
    "Điều hành",
    [
      ["dashboard", "Tổng quan", "◫"],
      ["booking", "Lịch hẹn khám", "◷"],
      ["bookingSchedule", "Giờ khám & khả dụng", "◴"],
    ],
  ],
  [
    "Thiết lập website",
    [
      ["site", "Thương hiệu & liên hệ", "⌂"],
      ["navigation", "Menu điều hướng", "↗"],
      ["bookingContent", "Biểu mẫu đặt lịch", "◷"],
    ],
  ],
  [
    "Nội dung trang chủ",
    [
      ["hero", "Phần mở đầu", "✦"],
      ["sections", "Tiêu đề & hình ảnh", "≡"],
      ["concerns", "Nhu cầu hỗ trợ", "◌"],
      ["coreValues", "Giá trị cốt lõi", "♡"],
      ["services", "Dịch vụ", "▦"],
      ["whyItems", "Lý do chọn Sơn Tâm", "✓"],
      ["experts", "Đội ngũ", "♙"],
      ["processSteps", "Quy trình", "→"],
      ["partners", "Đối tác", "◇"],
      ["faqs", "Câu hỏi thường gặp", "?"],
    ],
  ],
  [
    "Nội dung mở rộng",
    [
      ["articles", "Bài viết", "▤"],
      ["pages", "Trang nội dung", "□"],
    ],
  ],
  ["Hệ thống", [["accounts", "Tài khoản", "♙"]]],
  ["Hình ảnh", [["media", "Thư viện ảnh", "▧"]]],
];

export const collections = {
  navigation: {
    label: "Điều hướng",
    item: "liên kết",
    location: "Đầu trang · Menu chính",
    path: "site.navLinks",
    name: (item) => item.label,
    fields: [
      ["Nhãn liên kết", "label"],
      ["Địa chỉ", "href"],
    ],
  },
  concerns: {
    label: "Nhu cầu hỗ trợ",
    item: "nhu cầu",
    location: "Trang chủ · Nhu cầu hỗ trợ",
    name: (item) => item.title,
    fields: [
      ["Biểu tượng", "icon"],
      ["Tiêu đề", "title"],
      ["Mô tả ngắn", "hint", "textarea"],
      ["Nội dung", "desc", "textarea"],
      ["Dấu hiệu", "signs", "lines"],
      ["Hướng hỗ trợ", "support", "textarea"],
    ],
  },
  coreValues: {
    label: "Giá trị cốt lõi",
    item: "giá trị",
    location: "Trang chủ · Giá trị cốt lõi",
    name: (item) => item.title,
    fields: [
      ["Biểu tượng", "icon"],
      ["Tiêu đề", "title"],
      ["Nội dung", "text", "textarea"],
    ],
  },
  services: {
    label: "Dịch vụ",
    item: "dịch vụ",
    location: "Trang chủ · Dịch vụ",
    name: (item) => item.title,
    fields: [
      ["Kiểu hiển thị", "className"],
      ["Phân loại", "label"],
      ["Tên dịch vụ", "title"],
      ["Mô tả", "text", "textarea"],
      ["Nội dung xem thêm", "hoverText", "textarea"],
      ["Ảnh", "image", "image", "imageAlt"],
    ],
  },
  experts: {
    label: "Đội ngũ",
    item: "chuyên gia",
    location: "Trang chủ · Đội ngũ",
    name: (item) => item.name,
    fields: [
      ["Họ tên", "name"],
      ["Vai trò", "role"],
      ["Giới thiệu", "text", "textarea"],
      ["Ảnh", "image", "image", "imageAlt"],
      ["Cách cắt ảnh", "cropClass"],
    ],
  },
  processSteps: {
    label: "Quy trình",
    item: "bước",
    location: "Trang chủ · Quy trình",
    name: (item) => item.title,
    fields: [
      ["Biểu tượng", "icon"],
      ["Tiêu đề", "title"],
      ["Nội dung", "text", "textarea"],
    ],
  },
  partners: {
    label: "Đối tác",
    item: "đối tác",
    location: "Trang chủ · Đối tác",
    name: (item) => item.name,
    fields: [
      ["Tên", "name"],
      ["Tên viết tắt", "initials"],
      ["Mô tả", "desc", "textarea"],
      ["Ảnh hoạt động", "image", "image", "imageAlt"],
      ["Logo", "logo", "image", "logoAlt"],
    ],
  },
  faqs: {
    label: "Câu hỏi thường gặp",
    item: "câu hỏi",
    location: "Trang chủ · Câu hỏi thường gặp",
    name: (item) => item.q,
    fields: [
      ["Câu hỏi", "q"],
      ["Trả lời", "a", "textarea"],
    ],
  },
  whyItems: {
    label: "Vì sao chọn Sơn Tâm",
    item: "lý do",
    location: "Trang chủ · Vì sao chọn Sơn Tâm",
    name: (item) => item.title,
    fields: [
      ["Biểu tượng", "icon"],
      ["Tiêu đề", "title"],
      ["Nội dung", "text", "textarea"],
    ],
  },
  articles: {
    label: "Bài viết",
    item: "bài viết",
    location: "Website · Bài viết",
    name: (item) => item.title,
    richCollection: "content",
    fields: [
      ["Tiêu đề", "title"],
      ["Địa chỉ bài viết", "slug"],
      ["Trạng thái", "status", "status"],
      ["Ngày đăng", "date"],
      ["Chuyên mục", "category"],
      ["Tóm tắt", "excerpt", "textarea"],
      ["Ảnh đại diện", "image", "image", "imageAlt"],
      ["Nội dung", "content.0.body", "rich"],
      ["SEO · Tiêu đề", "seo.meta_title"],
      ["SEO · Mô tả", "seo.meta_description", "textarea"],
      ["SEO · Không lập chỉ mục", "seo.no_index", "checkbox"],
    ],
  },
  pages: {
    label: "Trang nội dung",
    item: "trang",
    location: "Website · Trang nội dung",
    name: (item) => item.title,
    richCollection: "blocks",
    fields: [
      ["Tiêu đề", "title"],
      ["Địa chỉ trang", "slug"],
      ["Trạng thái", "status", "status"],
      ["Mô tả", "description", "textarea"],
      ["Nội dung", "blocks.0.body", "rich"],
      ["SEO · Tiêu đề", "seo.meta_title"],
      ["SEO · Mô tả", "seo.meta_description", "textarea"],
      ["SEO · Không lập chỉ mục", "seo.no_index", "checkbox"],
    ],
  },
};
