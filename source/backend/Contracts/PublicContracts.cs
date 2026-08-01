namespace Sontam.Cms.Contracts;

public sealed class BookingAvailability
{
    public IReadOnlyList<BookingOption> CareNeeds { get; init; } = [];

    public IReadOnlyList<BookingOption> Genders { get; init; } = [];

    public IReadOnlyList<BookingOption> MeetingModes { get; init; } = [];

    public IReadOnlyList<BookingOption> YesNo { get; init; } = [];

    public IReadOnlyList<BookingOption> MentalHealthHistories { get; init; } = [];

    public IReadOnlyList<BookingOption> SuicideRiskLevels { get; init; } = [];

    public IReadOnlyList<BookingOption> Symptoms { get; init; } = [];

    public IReadOnlyList<BookingOption> PreferredTimeWindows { get; init; } = [];

    public List<BookingCatalogItem> Services { get; init; } = [];

    public List<BookingExpert> Experts { get; init; } = [];

    public List<AvailableDate> Dates { get; init; } = [];

    public int WindowDays { get; init; }

    public int MinimumNoticeHours { get; init; }
}

public sealed record BookingOption(string Value, string Label, string? Description = null);

public sealed class BookingCatalogItem
{
    public required string Value { get; init; }

    public required string Label { get; init; }

    public string? Category { get; init; }
}

public sealed class BookingExpert
{
    public required string Value { get; init; }

    public required string Label { get; init; }

    public string? Role { get; init; }
}

public sealed class AvailableDate
{
    public required string Value { get; init; }

    public required string Label { get; init; }

    public List<string> Slots { get; init; } = [];
}

public sealed record AppointmentRequest
{
    public string? Website { get; init; }

    public string? CareNeed { get; init; }

    public string? Service { get; init; }

    public string? Expert { get; init; }

    public string? Date { get; init; }

    public string? Time { get; init; }

    public string? Mode { get; init; }

    public string? Name { get; init; }

    public string? DateOfBirth { get; init; }

    public string? Gender { get; init; }

    public string? Address { get; init; }

    public string? Phone { get; init; }

    public string? Email { get; init; }

    public string? ClinicalConcern { get; init; }

    public string? Expectations { get; init; }

    public IReadOnlyList<string>? Symptoms { get; init; }

    public string? SymptomOther { get; init; }

    public string? SuicidalIdeation { get; init; }

    public string? SuicideRiskLevel { get; init; }

    public string? Hallucinations { get; init; }

    public string? SafetyConcern { get; init; }

    public string? MentalHealthHistory { get; init; }

    public string? PreviousTreatmentDetails { get; init; }

    public IReadOnlyList<string>? PreferredTimeWindows { get; init; }

    public string? Note { get; init; }

    public string? ReferralSource { get; init; }

    public bool Consent { get; init; }
}

public sealed record AppointmentResponse(
    string BookingCode,
    string Status,
    string Date,
    string DateLabel,
    string Time,
    string Service,
    string Mode,
    bool RequiresUrgentReview);

public static class ApiEnvelope
{
    public static object Data<T>(T data) => new { data };

    public static object Error(string message) => new { error = new { message } };
}
