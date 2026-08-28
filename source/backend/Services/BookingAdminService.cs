using System.Globalization;
using Sontam.Cms.Contracts;

namespace Sontam.Cms.Services;

public sealed class BookingAdminService(BookingStore bookingStore)
{
    private static readonly HashSet<string> Weekdays =
        ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

    public BookingAdminOverview GetOverview(DateOnly date, DateOnly? requestedMonth = null)
    {
        var today = TodayInVietnam();
        var month = requestedMonth ?? date;
        var monthStart = new DateOnly(month.Year, month.Month, 1);
        var monthEnd = monthStart.AddMonths(1).AddDays(-1);
        return new BookingAdminOverview(
            date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            date.ToString("dddd, dd/MM/yyyy", CultureInfo.GetCultureInfo("vi-VN")),
            today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            monthStart.ToString("yyyy-MM", CultureInfo.InvariantCulture),
            bookingStore.GetSettings(),
            bookingStore.GetRules(),
            bookingStore.GetAppointments(date),
            bookingStore.GetAppointments(monthStart, monthEnd),
            bookingStore.GetUpcomingAppointments(today));
    }

    public BookingUpdateResult UpdateSchedule(BookingWorkspaceUpdateRequest request)
    {
        if (request.WindowDays is < 1 or > 90 || request.MinimumNoticeHours is < 0 or > 72)
        {
            return BookingUpdateResult.Invalid("Thiết lập thời gian chưa hợp lệ.");
        }

        var rules = request.Rules?
            .Select(rule => new BookingRule(
                rule.Weekday?.Trim().ToLowerInvariant() ?? string.Empty,
                rule.StartTime?.Trim() ?? string.Empty,
                rule.EndTime?.Trim() ?? string.Empty,
                rule.SlotMinutes,
                rule.Active))
            .ToArray() ?? [];

        if (rules.Length > 21 || rules.Any(rule => !IsValidRule(rule)) || HasOverlap(rules))
        {
            return BookingUpdateResult.Invalid("Vui lòng kiểm tra lại ngày làm việc và khung giờ khám.");
        }

        bookingStore.ReplaceSchedule(
            new BookingSettings(request.WindowDays, request.MinimumNoticeHours),
            rules);
        return BookingUpdateResult.Success();
    }

    public BookingAppointmentDetails? GetAppointment(string bookingCode) =>
        string.IsNullOrWhiteSpace(bookingCode) ? null : bookingStore.GetAppointment(bookingCode);

    public bool UpdateStatus(string bookingCode, BookingStatusUpdateRequest request) =>
        !string.IsNullOrWhiteSpace(bookingCode) &&
        !string.IsNullOrWhiteSpace(request.Status) &&
        bookingStore.UpdateAppointment(bookingCode, request.Status.Trim().ToLowerInvariant(), request.StaffNote);

    public static DateOnly TodayInVietnam() => DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(
        DateTime.UtcNow,
        TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh")));

    private static bool IsValidRule(BookingRule rule) =>
        Weekdays.Contains(rule.Weekday) &&
        rule.SlotMinutes is >= 15 and <= 240 &&
        TimeOnly.TryParse(rule.StartTime, out var start) &&
        TimeOnly.TryParse(rule.EndTime, out var end) &&
        end > start;

    private static bool HasOverlap(IEnumerable<BookingRule> rules) => rules
        .Where(rule => rule.Active)
        .GroupBy(rule => rule.Weekday)
        .Any(group => group
            .OrderBy(rule => TimeOnly.Parse(rule.StartTime, CultureInfo.InvariantCulture))
            .Zip(group
                    .OrderBy(rule => TimeOnly.Parse(rule.StartTime, CultureInfo.InvariantCulture))
                    .Skip(1),
                (current, next) =>
                    TimeOnly.Parse(current.EndTime, CultureInfo.InvariantCulture) >
                    TimeOnly.Parse(next.StartTime, CultureInfo.InvariantCulture))
            .Any(overlap => overlap));
}

public sealed record BookingAdminOverview(
    string Date,
    string DateLabel,
    string Today,
    string Month,
    BookingSettings Settings,
    IReadOnlyList<BookingRule> Rules,
    IReadOnlyList<BookingAppointmentSummary> Appointments,
    IReadOnlyList<BookingAppointmentSummary> CalendarAppointments,
    IReadOnlyList<BookingAppointmentSummary> UpcomingAppointments);

public sealed record BookingUpdateResult(bool IsValid, string? Error)
{
    public static BookingUpdateResult Success() => new(true, null);

    public static BookingUpdateResult Invalid(string error) => new(false, error);
}
