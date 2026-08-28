using Sontam.Cms.Contracts;

namespace Sontam.Cms.Services;

/// <summary>
/// Single source of truth for the stable values accepted by the native booking contract.
/// The same catalog is returned by the availability API for the public form.
/// </summary>
public static class BookingCatalog
{
    public static readonly IReadOnlyList<BookingOption> CareNeeds =
    [
        new("psychiatry", "Khám bác sĩ tâm thần", "Đánh giá và điều trị khi cần."),
        new("psychology", "Hỗ trợ tâm lý", "Trị liệu hoặc tham vấn tâm lý."),
        new("undecided", "Chưa rõ", "Sơn Tâm sẽ giúp sắp xếp phù hợp."),
    ];

    public static readonly IReadOnlyList<BookingOption> Genders =
    [new("male", "Nam"), new("female", "Nữ"), new("other", "Khác")];

    public static readonly IReadOnlyList<BookingOption> MeetingModes =
    [
        new("in_person", "Đến phòng khám", "Gặp trực tiếp tại Sơn Tâm."),
        new("online", "Hẹn trực tuyến", "Được hướng dẫn sau khi xác nhận."),
    ];

    public static readonly IReadOnlyList<BookingOption> YesNo =
    [new("yes", "Có"), new("no", "Không")];

    public static readonly IReadOnlyList<BookingOption> MentalHealthHistories =
    [new("first_time", "Lần đầu"), new("previous", "Đã từng")];

    public static readonly IReadOnlyList<BookingOption> SuicideRiskLevels =
    [
        new("fleeting", "Ý nghĩ thoáng qua, không có ý định thực hiện"),
        new("occasional", "Ý nghĩ lặp lại, chưa có kế hoạch"),
        new("frequent", "Ý nghĩ thường xuyên hoặc khó kiểm soát"),
        new("plan", "Đã nghĩ đến cách hoặc thời điểm thực hiện"),
        new("preparation", "Đã chuẩn bị hoặc từng có hành động"),
    ];

    public static readonly IReadOnlyList<BookingOption> Symptoms =
    [
        new("insomnia", "Mất ngủ"),
        new("anxiety", "Lo âu / hồi hộp"),
        new("depression", "Trầm cảm / buồn bã kéo dài"),
        new("emotion", "Khó kiểm soát cảm xúc / hành vi"),
        new("pressure", "Áp lực học tập / công việc"),
        new("relationship", "Vấn đề trong mối quan hệ gia đình / xã hội"),
        new("concentration", "Giảm tập trung, chú ý / mau quên"),
        new("other", "Mục khác"),
    ];

    public static readonly IReadOnlyList<BookingOption> PreferredTimeWindows =
    [
        new("weekday_afternoon", "Thứ 2–Thứ 6 · 14:00–17:00"),
        new("weekday_evening", "Thứ 2–Thứ 6 · 18:00–21:00"),
        new("saturday_morning", "Thứ 7 · 08:30–12:00"),
        new("saturday_afternoon", "Thứ 7 · 13:00–16:00"),
    ];

    public static readonly IReadOnlyDictionary<string, string> CareNeedLabels = Labels(CareNeeds,
        ("undecided", "Chưa rõ, cần phòng khám tư vấn"));
    public static readonly IReadOnlyDictionary<string, string> GenderLabels = Labels(Genders);
    public static readonly IReadOnlyDictionary<string, string> MeetingModeLabels = Labels(MeetingModes);
    public static readonly IReadOnlyDictionary<string, string> YesNoLabels = Labels(YesNo);
    public static readonly IReadOnlyDictionary<string, string> MentalHealthHistoryLabels = Labels(MentalHealthHistories,
        ("first_time", "Lần đầu sử dụng dịch vụ"), ("previous", "Đã từng sử dụng dịch vụ"));
    public static readonly IReadOnlyDictionary<string, string> SuicideRiskLevelLabels = Labels(SuicideRiskLevels,
        ("fleeting", "Có ý nghĩ thoáng qua nhưng không có ý định thực hiện"),
        ("frequent", "Ý nghĩ xuất hiện thường xuyên hoặc khó kiểm soát"),
        ("preparation", "Đã chuẩn bị hoặc từng có hành động làm hại bản thân"));
    public static readonly IReadOnlyDictionary<string, string> SymptomLabels = Labels(Symptoms);
    public static readonly IReadOnlyDictionary<string, string> PreferredTimeWindowLabels = Labels(PreferredTimeWindows);

    private static IReadOnlyDictionary<string, string> Labels(
        IReadOnlyList<BookingOption> options,
        params (string Value, string Label)[] overrides)
    {
        var labels = options.ToDictionary(option => option.Value, option => option.Label, StringComparer.Ordinal);
        foreach (var (value, label) in overrides) labels[value] = label;
        return labels;
    }
}
