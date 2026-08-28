using System.Text.Json.Nodes;

namespace Sontam.Cms.Services;

public static class ContentValidator
{
    private static readonly string[] RequiredCollections =
        ["articles", "concerns", "coreValues", "experts", "faqs", "pages", "partners", "processSteps", "services", "whyItems"];

    private static readonly IReadOnlyDictionary<string, string[]> CollectionFields =
        new Dictionary<string, string[]>(StringComparer.Ordinal)
        {
            ["concerns"] = ["title", "hint", "desc", "support"],
            ["coreValues"] = ["title", "text"],
            ["experts"] = ["name", "role", "text", "image"],
            ["faqs"] = ["q", "a"],
            ["partners"] = ["name", "desc"],
            ["processSteps"] = ["title", "text"],
            ["services"] = ["title", "label", "text", "hoverText", "image"],
            ["whyItems"] = ["title", "text"],
        };

    public static void Validate(JsonObject document)
    {
        if (document["site"] is not JsonObject site || document["homepage"] is not JsonObject homepage)
        {
            throw new InvalidOperationException("Nội dung website thiếu phần cấu hình hoặc trang chủ.");
        }
        if (RequiredCollections.Any(key => document[key] is not JsonArray))
        {
            throw new InvalidOperationException("Một nhóm nội dung website không hợp lệ.");
        }
        if (document.ToJsonString().Length > 1_500_000)
        {
            throw new InvalidOperationException("Nội dung website vượt giới hạn cho phép.");
        }

        ValidateDynamicCollection(document["articles"]!.AsArray(), "bài viết", "content", isArticle: true);
        ValidateDynamicCollection(document["pages"]!.AsArray(), "trang nội dung", "blocks", isArticle: false);
        ValidateSite(site);
        ValidateHomepage(homepage);
        foreach (var (key, fields) in CollectionFields)
        {
            ValidateCollection(document[key]!.AsArray(), key, fields);
        }
    }

    private static void ValidateSite(JsonObject site)
    {
        RequireStrings(RequireObject(site, "brand", "thương hiệu"), "thương hiệu",
            "name", "descriptor", "logo", "logoAlt");
        RequireStrings(RequireObject(site, "contact", "liên hệ"), "liên hệ",
            "phone", "tel", "email", "address", "mapsUrl", "mapsEmbedUrl", "zaloUrl", "facebookUrl");
        RequireStrings(RequireObject(site, "legal", "pháp lý"), "pháp lý",
            "activityLicense", "businessCode", "issuer", "licenseImage", "licenseImageAlt");
        var booking = RequireObject(site, "booking", "đặt lịch");
        RequireStrings(booking, "đặt lịch", "kicker", "title", "lead", "serviceLabel", "expertLabel", "dateLabel",
            "timeLabel", "modeLabel", "contactTitle", "namePlaceholder", "phonePlaceholder", "emailPlaceholder",
            "notePlaceholder", "submitLabel", "privacyNotice", "successTitle", "successText", "errorText");
        ValidateBookingFlow(RequireObject(booking, "flow", "luồng đặt lịch"));
        RequireString(site, "bookingLabel", "cấu hình website");

        if (site["navLinks"] is not JsonArray navLinks || navLinks.Count == 0)
        {
            throw new InvalidOperationException("Điều hướng website phải có ít nhất một liên kết.");
        }
        ValidateCollection(navLinks, "điều hướng", ["label", "href"]);
    }

    private static void ValidateBookingFlow(JsonObject flow)
    {
        RequireStringArray(flow, "stepLabels", "luồng đặt lịch", minimumItems: 6, maximumItems: 6);
        RequireStrings(flow, "luồng đặt lịch", "stepEyebrow", "optionalLabel", "multipleChoiceLabel");
        RequireStrings(RequireObject(flow, "basic", "bước thông tin"), "bước thông tin", "title", "lead", "nameLabel",
            "birthDateLabel", "genderLabel", "addressLabel", "phoneLabel", "emailLabel", "rememberProfileLabel",
            "rememberProfileDescription", "forgetProfileLabel");
        RequireStrings(RequireObject(flow, "concerns", "bước vấn đề"), "bước vấn đề", "title", "lead",
            "clinicalConcernLabel", "expectationsLabel", "symptomsLabel", "symptomOtherLabel");
        RequireStrings(RequireObject(flow, "safety", "bước an toàn"), "bước an toàn", "title", "lead", "noticeTitle",
            "noticeText", "suicidalLabel", "suicidalQuestion", "riskLabel", "riskOptionsLabel", "hallucinationsLabel",
            "hallucinationsQuestion", "safetyConcernLabel", "safetyConcernQuestion");
        RequireStrings(RequireObject(flow, "care", "bước nhu cầu"), "bước nhu cầu", "title", "lead", "directionLabel",
            "optionsLabel", "unassignedExpertLabel", "historyLabel", "previousTreatmentLabel", "previousTreatmentPlaceholder");
        RequireStrings(RequireObject(flow, "time", "bước thời gian"), "bước thời gian", "title", "lead", "emptyText",
            "slotCountSuffix", "alternateLabel", "alternateLead");
        RequireStrings(RequireObject(flow, "review", "bước xác nhận"), "bước xác nhận", "title", "lead", "patientLabel",
            "careNeedLabel", "serviceLabel", "expertLabel", "unassignedExpertLabel", "timeLabel", "modeLabel",
            "noteLabel", "referralLabel");
        RequireStrings(RequireObject(flow, "success", "xác nhận đặt lịch"), "xác nhận đặt lịch", "pendingKicker",
            "urgentKicker", "urgentTitle", "urgentText", "codeLabel", "timeLabel", "serviceLabel");
        RequireStrings(RequireObject(flow, "states", "trạng thái đặt lịch"), "trạng thái đặt lịch", "loading", "retry",
            "availabilityError", "conflictError", "validationError", "draftRestored", "draftCleared", "slotExpired",
            "clearDraft", "profileRestored", "profileCleared");
        RequireStrings(RequireObject(flow, "actions", "thao tác đặt lịch"), "thao tác đặt lịch", "back", "next",
            "submitting", "close");
    }

    private static void ValidateHomepage(JsonObject homepage)
    {
        var hero = RequireObject(homepage, "hero", "hero trang chủ");
        RequireStrings(hero, "hero trang chủ", "kicker", "accent", "proofLabel");
        RequireStringArray(hero, "titleLines", "hero trang chủ", minimumItems: 2);
        RequireStringArray(hero, "proofItems", "hero trang chủ", minimumItems: 1);

        var sections = RequireObject(homepage, "sections", "các khu vực trang chủ");
        foreach (var key in new[] { "concerns", "coreValues", "services", "why", "team", "process", "partners", "faq" })
        {
            RequireString(RequireObject(sections, key, $"khu vực {key}"), "title", $"khu vực {key}");
        }
    }

    private static void ValidateDynamicCollection(JsonArray collection, string label, string blocksKey, bool isArticle)
    {
        var slugs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var node in collection)
        {
            if (node is not JsonObject item)
            {
                throw new InvalidOperationException($"Mỗi {label} phải là một đối tượng hợp lệ.");
            }
            RequireStrings(item, label, "title", "slug", "status");
            var status = item["status"]!.GetValue<string>().Trim();
            var slug = item["slug"]!.GetValue<string>().Trim();
            if (status is not ("draft" or "published") || !slugs.Add(slug))
            {
                throw new InvalidOperationException($"Mỗi {label} cần có địa chỉ duy nhất và trạng thái hợp lệ.");
            }

            foreach (var key in isArticle
                ? new[] { "date", "category", "excerpt", "image", "imageAlt" }
                : new[] { "description" })
            {
                RequireStringValue(item, key, label);
            }
            ValidateBlocks(item, blocksKey, label);
            ValidateSeo(item, label);
        }
    }

    private static void ValidateBlocks(JsonObject item, string key, string label)
    {
        if (item[key] is not JsonArray blocks)
        {
            throw new InvalidOperationException($"Nội dung {label} thiếu danh sách {key} hợp lệ.");
        }
        foreach (var node in blocks)
        {
            if (node is not JsonObject block)
            {
                throw new InvalidOperationException($"Mỗi block trong {label} phải là một đối tượng hợp lệ.");
            }
            RequireString(block, "__component", $"block của {label}");
            switch (block["__component"]!.GetValue<string>())
            {
                case "blocks.rich-text":
                    RequireStringValue(block, "body", $"block rich-text của {label}");
                    break;
                case "blocks.hero":
                    RequireString(block, "title", $"block hero của {label}");
                    RequireOptionalStrings(block, $"block hero của {label}", "eyebrow", "body", "button_href", "button_label");
                    ValidateOptionalMedia(block, "image", label);
                    break;
                case "blocks.image":
                    RequireStringValue(block, "caption", $"block image của {label}");
                    ValidateMedia(block, "image", label);
                    break;
                case "blocks.cards":
                    RequireString(block, "title", $"block cards của {label}");
                    if (block["items"] is not JsonArray cards)
                    {
                        throw new InvalidOperationException($"Block cards của {label} thiếu danh sách items.");
                    }
                    foreach (var cardNode in cards)
                    {
                        if (cardNode is not JsonObject card) throw new InvalidOperationException($"Card trong {label} không hợp lệ.");
                        RequireString(card, "title", $"card của {label}");
                        RequireOptionalStrings(card, $"card của {label}", "body", "href");
                        ValidateOptionalMedia(card, "image", label);
                    }
                    break;
                case "blocks.call-to-action":
                    RequireString(block, "title", $"block call-to-action của {label}");
                    RequireOptionalStrings(block, $"block call-to-action của {label}", "body", "button_href", "button_label");
                    break;
                default:
                    throw new InvalidOperationException($"Block {block["__component"]} trong {label} không được hỗ trợ.");
            }
        }
    }

    private static void ValidateSeo(JsonObject item, string label)
    {
        var seo = RequireObject(item, "seo", $"SEO của {label}");
        RequireOptionalStrings(seo, $"SEO của {label}", "meta_title", "meta_description");
        if (seo["no_index"] is JsonValue noIndex && !noIndex.TryGetValue<bool>(out _))
        {
            throw new InvalidOperationException($"Trường no_index trong SEO của {label} phải là true hoặc false.");
        }
    }

    private static void ValidateOptionalMedia(JsonObject source, string key, string label)
    {
        if (source[key] is not null) ValidateMedia(source, key, label);
    }

    private static void ValidateMedia(JsonObject source, string key, string label)
    {
        var media = RequireObject(source, key, $"hình ảnh của {label}");
        RequireString(media, "url", $"hình ảnh của {label}");
        RequireOptionalStrings(media, $"hình ảnh của {label}", "alternativeText");
    }

    private static void ValidateCollection(JsonArray collection, string label, IReadOnlyList<string> fields)
    {
        foreach (var node in collection)
        {
            if (node is not JsonObject item)
            {
                throw new InvalidOperationException($"Mỗi mục trong {label} phải là một đối tượng hợp lệ.");
            }
            RequireStrings(item, label, fields.ToArray());
        }
    }

    private static JsonObject RequireObject(JsonObject source, string key, string label) =>
        source[key] as JsonObject ?? throw new InvalidOperationException($"Nội dung {label} thiếu cấu trúc {key}.");

    private static void RequireStrings(JsonObject source, string label, params string[] keys)
    {
        foreach (var key in keys) RequireString(source, key, label);
    }

    private static void RequireOptionalStrings(JsonObject source, string label, params string[] keys)
    {
        foreach (var key in keys)
        {
            if (source[key] is not null) RequireStringValue(source, key, label);
        }
    }

    private static void RequireString(JsonObject source, string key, string label)
    {
        if (source[key] is not JsonValue value || !value.TryGetValue<string>(out var text) || string.IsNullOrWhiteSpace(text))
        {
            throw new InvalidOperationException($"Nội dung {label} thiếu trường bắt buộc {key}.");
        }
    }

    private static void RequireStringValue(JsonObject source, string key, string label)
    {
        if (source[key] is not JsonValue value || !value.TryGetValue<string>(out _))
        {
            throw new InvalidOperationException($"Trường {key} trong {label} phải là chuỗi.");
        }
    }

    private static void RequireStringArray(JsonObject source, string key, string label, int minimumItems, int? maximumItems = null)
    {
        if (source[key] is not JsonArray values || values.Count < minimumItems ||
            (maximumItems is not null && values.Count > maximumItems) || values.Any(value =>
                value is not JsonValue item || !item.TryGetValue<string>(out var text) || string.IsNullOrWhiteSpace(text)))
        {
            throw new InvalidOperationException($"Nội dung {label} có danh sách {key} không hợp lệ.");
        }
    }
}
