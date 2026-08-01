namespace Sontam.Cms.Contracts;

public sealed record BookingWorkspaceUpdateRequest
{
    public int WindowDays { get; init; }

    public int MinimumNoticeHours { get; init; }

    public IReadOnlyList<BookingScheduleRuleRequest>? Rules { get; init; }
}

public sealed record BookingScheduleRuleRequest
{
    public string? Weekday { get; init; }

    public string? StartTime { get; init; }

    public string? EndTime { get; init; }

    public int SlotMinutes { get; init; } = 60;

    public bool Active { get; init; } = true;
}

public sealed record BookingStatusUpdateRequest
{
    public string? Status { get; init; }

    public string? StaffNote { get; init; }
}
