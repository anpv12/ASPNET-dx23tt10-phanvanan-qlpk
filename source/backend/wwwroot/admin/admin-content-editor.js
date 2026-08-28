import { collections } from "./admin-config.js";
import { state } from "./admin-state.js";
import { escAttr, escape, get, lines, set, slugify } from "./admin-utils.js";

export function sanitizeRichHtml(html) {
  const parsed = new DOMParser().parseFromString(
    String(html || ""),
    "text/html",
  );
  const allowed = new Set([
    "P",
    "BR",
    "STRONG",
    "B",
    "EM",
    "I",
    "U",
    "S",
    "STRIKE",
    "UL",
    "OL",
    "LI",
    "H2",
    "H3",
    "BLOCKQUOTE",
    "A",
    "IMG",
  ]);
  for (const element of [...parsed.body.querySelectorAll("*")]) {
    if (!allowed.has(element.tagName)) {
      element.replaceWith(...element.childNodes);
      continue;
    }
    for (const attribute of [...element.attributes]) {
      const permitted =
        (element.tagName === "A" &&
          ["href", "target", "rel"].includes(attribute.name)) ||
        (element.tagName === "IMG" && ["src", "alt"].includes(attribute.name));
      if (!permitted || /javascript:/i.test(attribute.value))
        element.removeAttribute(attribute.name);
    }
  }
  return parsed.body.innerHTML;
}

export function newItem(key) {
  return {
    articles: {
      title: "Bài viết mới",
      slug: "bai-viet-moi",
      status: "draft",
      date: "",
      category: "",
      excerpt: "",
      image: "",
      imageAlt: "",
      content: [
        {
          __component: "blocks.rich-text",
          body: "<p>Viết nội dung tại đây.</p>",
        },
      ],
      seo: { meta_title: "", meta_description: "", no_index: false },
    },
    navigation: { label: "Liên kết mới", href: "#" },
    pages: {
      title: "Trang mới",
      slug: "trang-moi",
      status: "draft",
      description: "",
      blocks: [
        {
          __component: "blocks.rich-text",
          body: "<p>Viết nội dung tại đây.</p>",
        },
      ],
      seo: { meta_title: "", meta_description: "", no_index: true },
    },
    concerns: {
      icon: "i-brain",
      title: "Nhu cầu hỗ trợ mới",
      hint: "",
      desc: "",
      signs: [],
      support: "",
    },
    coreValues: { icon: "i-heart", title: "Giá trị mới", text: "" },
    services: {
      className: "tile-extra",
      label: "",
      title: "Dịch vụ mới",
      text: "",
      hoverText: "",
      image: "",
      imageAlt: "",
    },
    experts: {
      name: "Chuyên gia mới",
      role: "",
      text: "",
      image: "",
      imageAlt: "",
      cropClass: "crop-1",
    },
    processSteps: { icon: "i-flow-intake", title: "Bước mới", text: "" },
    partners: {
      name: "Đối tác mới",
      initials: "",
      desc: "",
      image: "",
      imageAlt: "",
      logo: "",
      logoAlt: "",
    },
    faqs: { q: "Câu hỏi mới", a: "" },
    whyItems: { icon: "i-brain", title: "Lý do mới", text: "" },
  }[key];
}

export function renderField(label, prop, type, value, altValue, altProp, help) {
  const id = `field-${prop.replaceAll(".", "-")}`;
  if (type === "textarea")
    return `<label class="field field-wide" for="${id}"><span>${escape(label)}</span>${help ? `<small>${escape(help)}</small>` : ""}<textarea id="${id}" data-field="${escAttr(prop)}" rows="3">${escape(value)}</textarea></label>`;
  if (type === "lines")
    return `<label class="field field-wide" for="${id}"><span>${escape(label)}</span><small>${escape(help || "Mỗi dòng là một ý hiển thị riêng.")}</small><textarea id="${id}" data-field="${escAttr(prop)}" data-lines rows="3">${escape(Array.isArray(value) ? value.join("\n") : value)}</textarea></label>`;
  if (type === "rich")
    return `<section class="field field-wide rich-field"><span id="${id}-label">${escape(label)}</span><div class="rich-toolbar" role="toolbar" aria-label="Định dạng nội dung"><button class="button button-secondary" data-rich-format="bold" type="button" title="In đậm">B</button><button class="button button-secondary" data-rich-format="italic" type="button" title="In nghiêng"><i>I</i></button><button class="button button-secondary" data-rich-format="underline" type="button" title="Gạch chân"><u>U</u></button><button class="button button-secondary" data-rich-format="strikeThrough" type="button" title="Gạch ngang"><s>S</s></button><button class="button button-secondary" data-rich-block="h2" type="button">Tiêu đề</button><button class="button button-secondary" data-rich-block="blockquote" type="button">Trích dẫn</button><button class="button button-secondary" data-rich-format="insertUnorderedList" type="button">Danh sách</button><button class="button button-secondary" data-rich-link type="button">Liên kết</button><button class="button button-secondary" data-rich-image type="button">Chèn ảnh</button></div><div class="rich-editor" contenteditable="true" data-rich-field="${escAttr(prop)}" role="textbox" aria-multiline="true" aria-labelledby="${id}-label">${sanitizeRichHtml(value)}</div><small>Chọn đoạn văn bản rồi dùng các nút định dạng. Ảnh được chèn từ thư viện.</small></section>`;
  if (type === "image")
    return `<section class="field field-wide image-field"><div class="field-heading"><strong>${escape(label)}</strong>${help ? `<small>${escape(help)}</small>` : ""}</div><div class="image-picker"><div class="image-preview">${value ? `<img src="${escAttr(value)}" alt="${escAttr(altValue || "")}" />` : `<span>Chưa chọn ảnh</span>`}</div><div><strong>${value ? "Ảnh đã chọn" : "Chưa có ảnh"}</strong><p>Chọn từ thư viện hoặc tải ảnh mới lên.</p><div class="inline-actions"><button class="button button-secondary" data-select-image="${escAttr(prop)}" data-alt-prop="${escAttr(altProp || "")}" type="button">Chọn ảnh</button><label class="button button-secondary" for="upload-${id}">Tải ảnh mới</label><input class="visually-hidden" id="upload-${id}" data-upload-image="${escAttr(prop)}" data-alt-prop="${escAttr(altProp || "")}" type="file" accept="image/jpeg,image/png,image/webp,image/avif" /></div></div></div>${altProp ? `<label class="image-alt-field" for="${id}-alt"><span>Mô tả ảnh cho người dùng trình đọc màn hình</span><input id="${id}-alt" data-field="${escAttr(altProp)}" value="${escAttr(altValue || "")}" /></label>` : ""}</section>`;
  if (type === "status")
    return `<label class="field" for="${id}"><span>${escape(label)}</span><select id="${id}" data-field="${escAttr(prop)}"><option value="draft" ${value === "draft" ? "selected" : ""}>Bản nháp</option><option value="published" ${value !== "draft" ? "selected" : ""}>Đã xuất bản</option></select></label>`;
  if (type === "checkbox")
    return `<label class="field field-checkbox" for="${id}"><input id="${id}" data-field="${escAttr(prop)}" data-boolean type="checkbox" ${value ? "checked" : ""} /><span>${escape(label)}${help ? `<small>${escape(help)}</small>` : ""}</span></label>`;
  return `<label class="field" for="${id}"><span>${escape(label)}</span>${help ? `<small>${escape(help)}</small>` : ""}<input id="${id}" data-field="${escAttr(prop)}" value="${escAttr(value || "")}" /></label>`;
}

function normalizedSections(config) {
  if (config.sections) return config.sections;

  const fields = config.fields || [];
  const matches = (field, predicate) => predicate(field[1], field[2]);
  const groups = [
    {
      description: config.intro || "Thông tin chính khách sẽ đọc trên website.",
      fields: fields.filter((field) =>
        matches(
          field,
          (path, type) =>
            type !== "image" &&
            type !== "rich" &&
            !path.startsWith("seo.") &&
            !["icon", "className", "cropClass"].includes(path),
        ),
      ),
      title: "Nội dung chính",
    },
    {
      description: "Nội dung đầy đủ xuất hiện khi khách mở bài hoặc trang.",
      fields: fields.filter((field) => field[2] === "rich"),
      title: "Nội dung chi tiết",
    },
    {
      description: "Ảnh và mô tả ảnh dùng trên website.",
      fields: fields.filter((field) => field[2] === "image"),
      title: "Hình ảnh",
    },
    {
      description:
        "Tuỳ chọn giao diện đang được website sử dụng. Chỉ thay đổi khi thật sự cần.",
      fields: fields.filter((field) =>
        ["icon", "className", "cropClass"].includes(field[1]),
      ),
      title: "Hiển thị nâng cao",
    },
    {
      description:
        "Thiết lập cho công cụ tìm kiếm; có thể để trống để dùng nội dung chính.",
      fields: fields.filter((field) => field[1].startsWith("seo.")),
      title: "Tìm kiếm và chia sẻ",
    },
  ];

  return groups.filter((group) => group.fields.length);
}

function sectionContext(section) {
  return `<span>Đang chỉnh</span><strong>${escape(section.title)}</strong><p>${escape(section.description || "Chọn nhóm nội dung bên trái để biên tập.")}</p><small>${section.fields.length} trường nội dung</small>`;
}

export function sectionWorkspace(config, model, selected = 0) {
  const sections = normalizedSections(config);
  const selectedIndex = Math.min(
    Math.max(Number(selected) || 0, 0),
    Math.max(sections.length - 1, 0),
  );
  const section = sections[selectedIndex];

  if (!section) return "";

  return `<section class="content-workspace section-workspace"><aside class="content-list" aria-label="Nhóm nội dung"><div class="content-list-heading"><span>Nhóm nội dung</span><strong>${sections.length} nhóm</strong></div><div class="content-list-items">${sections
    .map(
      (entry, index) =>
        `<button class="content-list-item ${index === selectedIndex ? "is-selected" : ""}" data-select-editor-section="${index}" aria-current="${index === selectedIndex ? "true" : "false"}" aria-controls="section-editor" type="button"><strong>${escape(entry.title)}</strong><span>${escape(entry.description || `${entry.fields.length} trường nội dung`)}</span></button>`,
    )
    .join(
      "",
    )}</div></aside><div class="content-editor" id="section-editor"><div class="editor-content" id="editor">${renderEditorSections({ sections: [{ ...section, open: true }] }, model)}</div><aside class="item-preview section-preview">${sectionContext(section)}</aside></div></section>`;
}

export function renderEditorSections(
  config,
  model,
  richCollection = "content",
) {
  return `<div class="editor-sections">${normalizedSections(config)
    .map(
      (section, index) =>
        `<details class="editor-section" ${section.open || index === 0 ? "open" : ""}><summary><span><h2>${escape(section.title)}</h2>${section.description ? `<small>${escape(section.description)}</small>` : ""}</span><span class="section-count">${section.fields.length} trường</span></summary><div class="form-grid">${section.fields
          .map(([label, prop, type = "text", altProp, help]) =>
            renderField(
              label,
              prop,
              type,
              type === "rich"
                ? model[richCollection]?.[0]?.body || ""
                : get(model, prop),
              get(model, altProp),
              altProp,
              help,
            ),
          )
          .join("")}</div></details>`,
    )
    .join("")}</div>`;
}

export function workspaceHeader({
  eyebrow,
  title,
  description,
  location,
  showSave = false,
}) {
  const saveStatus = showSave
    ? `<div class="save-status ${state.dirty ? "is-dirty" : ""}"><span role="status" aria-live="polite">${state.dirty ? "Có thay đổi chưa lưu" : "Đã đồng bộ"}</span><button class="button button-primary" id="save-content" type="button">Lưu thay đổi</button></div>`
    : "";
  const actions = `${location ? `<span class="location-chip">${escape(location)}</span>` : ""}${saveStatus}`;

  return `<header class="workspace-header"><div class="workspace-header-copy"><span>${escape(eyebrow)}</span><h1>${escape(title)}</h1><p>${escape(description)}</p></div>${actions ? `<div class="workspace-header-actions">${actions}</div>` : ""}</header>`;
}

function itemPreview(config, item) {
  const image = item.image || item.logo || "";
  return `<span>Xem nhanh</span>${image ? `<img src="${escAttr(image)}" alt="${escAttr(item.imageAlt || item.logoAlt || "")}" />` : `<div class="preview-placeholder">Chưa có ảnh</div>`}<strong>${escape(config.name(item) || "Chưa đặt tên")}</strong><p>${escape(item.text || item.desc || item.a || item.hoverText || item.excerpt || "Nội dung sẽ hiển thị trên website sau khi lưu.")}</p>`;
}

export function collectionEditor(config, item, selected, total) {
  const richCollection = config.richCollection || "content";
  return `<div class="editor-content">${renderEditorSections(config, item, richCollection)}<div class="editor-actions"><button class="button button-secondary" data-move="-1" ${selected === 0 ? "disabled" : ""} type="button">Đưa lên</button><button class="button button-secondary" data-move="1" ${selected === total - 1 ? "disabled" : ""} type="button">Đưa xuống</button><button class="button button-danger" data-remove type="button">Xoá mục này</button></div></div><aside class="item-preview">${itemPreview(config, item)}</aside>`;
}

export function bindCollectionEditor(
  target,
  key,
  item,
  selected,
  total,
  items,
  actions,
) {
  const { markDirty, openPicker, renderShell, uploadForModel } = actions;
  target.querySelectorAll("[data-field]").forEach((input) =>
    input.addEventListener("input", () => {
      const oldTitle = item.title;
      set(
        item,
        input.dataset.field,
        input.hasAttribute("data-lines")
          ? lines(input.value)
          : input.hasAttribute("data-boolean")
            ? input.checked
            : input.value,
      );
      if (
        ["articles", "pages"].includes(key) &&
        input.dataset.field === "title" &&
        (!item.slug || item.slug === slugify(oldTitle))
      )
        item.slug = slugify(input.value);
      markDirty();
    }),
  );
  target.querySelectorAll("[data-rich-format]").forEach((button) => {
    button.addEventListener("pointerdown", (event) => event.preventDefault());
    button.addEventListener("click", () => {
      const editor = target.querySelector("[data-rich-field]");
      editor.focus();
      document.execCommand(button.dataset.richFormat, false);
      editor.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });
  target
    .querySelectorAll("[data-rich-block], [data-rich-link]")
    .forEach((button) =>
      button.addEventListener("pointerdown", (event) => event.preventDefault()),
    );
  target.querySelectorAll("[data-rich-block]").forEach((button) =>
    button.addEventListener("click", () => {
      const editor = target.querySelector("[data-rich-field]");
      editor.focus();
      document.execCommand("formatBlock", false, button.dataset.richBlock);
      editor.dispatchEvent(new Event("input", { bubbles: true }));
    }),
  );
  target.querySelector("[data-rich-link]")?.addEventListener("click", () => {
    const href = prompt("Nhập địa chỉ liên kết (https://… hoặc /p/…):");
    if (!href || !/^(https?:\/\/|\/)/i.test(href)) return;
    const editor = target.querySelector("[data-rich-field]");
    editor.focus();
    document.execCommand("createLink", false, href);
    editor.dispatchEvent(new Event("input", { bubbles: true }));
  });
  target
    .querySelector("[data-rich-field]")
    ?.addEventListener("input", (event) => {
      const richCollection = collections[key].richCollection || "content";
      item[richCollection] ??= [{}];
      item[richCollection][0] = {
        ...item[richCollection][0],
        __component: "blocks.rich-text",
        body: sanitizeRichHtml(event.currentTarget.innerHTML),
      };
      markDirty();
    });
  target.querySelector("[data-rich-image]")?.addEventListener("click", () =>
    openPicker({
      model: item,
      rich: true,
      richCollection: collections[key].richCollection || "content",
    }),
  );
  target.querySelectorAll("[data-select-image]").forEach((button) =>
    button.addEventListener("click", () =>
      openPicker({
        model: item,
        prop: button.dataset.selectImage,
        altProp: button.dataset.altProp,
      }),
    ),
  );
  target
    .querySelectorAll("[data-upload-image]")
    .forEach((input) =>
      input.addEventListener("change", () => uploadForModel(input, item)),
    );
  target.querySelector("[data-remove]").addEventListener("click", () => {
    if (!confirm("Xoá mục này khỏi website?")) return;
    items.splice(selected, 1);
    state.selected[key] = Math.max(0, selected - 1);
    markDirty();
    renderShell();
  });
  target.querySelectorAll("[data-move]").forEach((button) =>
    button.addEventListener("click", () => {
      const next = selected + Number(button.dataset.move);
      if (next < 0 || next >= total) return;
      [items[selected], items[next]] = [items[next], items[selected]];
      state.selected[key] = next;
      markDirty();
      renderShell();
    }),
  );
}
