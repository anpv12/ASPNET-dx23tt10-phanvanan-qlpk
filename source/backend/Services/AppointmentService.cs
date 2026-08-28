using System.Globalization;
using System.Security.Cryptography;
using Sontam.Cms.Contracts;

namespace Sontam.Cms.Services;

/// <summary>Owns the public booking transaction against the native booking store.</summary>
public sealed class AppointmentService(NativeContentStore content, BookingStore bookingStore)
{
    private static readonly SemaphoreSlim SubmissionGate = new(1, 1);
    private static readonly CultureInfo VietnameseCulture = CultureInfo.GetCultureInfo("vi-VN");

    public async Task<AppointmentSubmission> SubmitAsync(AppointmentRequest request, CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(request.Website)) return AppointmentSubmission.AcceptedHoneypot;

        var validated = Validate(request);
        if (validated is null) return AppointmentSubmission.Invalid;

        await SubmissionGate.WaitAsync(cancellationToken);
        try
        {
            var availability = content.GetAvailability(bookingStore);
            if (!availability.Services.Any(item => string.Equals(item.Value, validated.Service, StringComparison.Ordinal)) ||
                (!string.IsNullOrEmpty(validated.Expert) &&
                    !availability.Experts.Any(item => string.Equals(item.Value, validated.Expert, StringComparison.Ordinal))))
            {
                return AppointmentSubmission.Invalid;
            }

            var dateValue = validated.Date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
            var timeValue = validated.Time.ToString("HH:mm", CultureInfo.InvariantCulture);
            if (!availability.Dates.Any(item => item.Value == dateValue &&
                    item.Slots.Contains(timeValue, StringComparer.Ordinal)) ||
                bookingStore.HasActiveAppointment(validated.Date, validated.Time))
            {
                return AppointmentSubmission.SlotUnavailable;
            }

            var bookingCode = CreateBookingCode(validated.Date);
            var urgentReview = validated.SuicidalIdeation == "yes" ||
                validated.Hallucinations == "yes" ||
                validated.SafetyConcern == "yes";
            var created = bookingStore.TryCreateAppointment(new BookingAppointmentInput(
                bookingCode,
                validated.Date,
                validated.Time,
                validated.Service,
                BookingCatalog.CareNeedLabels[validated.CareNeed],
                EmptyToNull(validated.Expert),
                BookingCatalog.MeetingModeLabels[validated.Mode],
                validated.Name,
                validated.DateOfBirth,
                BookingCatalog.GenderLabels[validated.Gender],
                validated.Address,
                validated.Phone,
                EmptyToNull(validated.Email),
                validated.ClinicalConcern,
                validated.Expectations,
                string.Join('\n', validated.Symptoms.Select(value => BookingCatalog.SymptomLabels[value])),
                EmptyToNull(validated.SymptomOther),
                BookingCatalog.YesNoLabels[validated.SuicidalIdeation],
                string.IsNullOrEmpty(validated.SuicideRiskLevel)
                    ? null
                    : BookingCatalog.SuicideRiskLevelLabels[validated.SuicideRiskLevel],
                BookingCatalog.YesNoLabels[validated.Hallucinations],
                BookingCatalog.YesNoLabels[validated.SafetyConcern],
                BookingCatalog.MentalHealthHistoryLabels[validated.MentalHealthHistory],
                EmptyToNull(validated.PreviousTreatmentDetails),
                string.Join('\n', validated.PreferredTimeWindows.Select(value => BookingCatalog.PreferredTimeWindowLabels[value])),
                EmptyToNull(validated.ReferralSource),
                EmptyToNull(validated.Note),
                urgentReview));
            if (!created) return AppointmentSubmission.SlotUnavailable;

            return new AppointmentSubmission.Created(new AppointmentResponse(
                bookingCode,
                "pending",
                validated.Date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                BookingDateLabel(validated.Date),
                validated.Time.ToString("HH:mm", CultureInfo.InvariantCulture),
                validated.Service,
                BookingCatalog.MeetingModeLabels[validated.Mode],
                urgentReview));
        }
        finally
        {
            SubmissionGate.Release();
        }
    }

    public static ValidatedAppointment? Validate(AppointmentRequest request, DateOnly? today = null)
    {
        var careNeed = ValueFor(request.CareNeed, BookingCatalog.CareNeedLabels);
        var service = Limited(request.Service, 160);
        var expert = Limited(request.Expert, 160);
        var mode = ValueFor(request.Mode, BookingCatalog.MeetingModeLabels);
        var gender = ValueFor(request.Gender, BookingCatalog.GenderLabels);
        var suicidalIdeation = ValueFor(request.SuicidalIdeation, BookingCatalog.YesNoLabels);
        var hallucinations = ValueFor(request.Hallucinations, BookingCatalog.YesNoLabels);
        var safetyConcern = ValueFor(request.SafetyConcern, BookingCatalog.YesNoLabels);
        var history = ValueFor(request.MentalHealthHistory, BookingCatalog.MentalHealthHistoryLabels);
        var riskLevel = ValueFor(request.SuicideRiskLevel, BookingCatalog.SuicideRiskLevelLabels);
        var name = Limited(request.Name, 120);
        var address = Limited(request.Address, 240);
        var phone = Limited(request.Phone, 40);
        var email = Limited(request.Email, 160);
        var clinicalConcern = Limited(request.ClinicalConcern, 1_500);
        var expectations = Limited(request.Expectations, 1_000);
        var symptomOther = Limited(request.SymptomOther, 240);
        var previousTreatmentDetails = Limited(request.PreviousTreatmentDetails, 1_500);
        var note = Limited(request.Note, 1_500);
        var referralSource = Limited(request.ReferralSource, 240);
        var symptoms = ValuesFor(request.Symptoms, BookingCatalog.SymptomLabels);
        var preferredTimes = ValuesFor(request.PreferredTimeWindows, BookingCatalog.PreferredTimeWindowLabels);

        if (!DateOnly.TryParseExact(request.Date, "yyyy-MM-dd", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out var date) ||
            !TimeOnly.TryParseExact(request.Time, ["HH:mm", "HH:mm:ss"], CultureInfo.InvariantCulture,
                DateTimeStyles.None, out var time) ||
            !DateOnly.TryParseExact(request.DateOfBirth, "yyyy-MM-dd", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out var dateOfBirth))
        {
            return null;
        }

        var localToday = today ?? VietnamToday();
        if (dateOfBirth < new DateOnly(1900, 1, 1) || dateOfBirth > localToday ||
            string.IsNullOrEmpty(careNeed) || service.Length < 2 || string.IsNullOrEmpty(mode) || string.IsNullOrEmpty(gender) ||
            name.Length < 2 || address.Length < 3 || PhoneDigits(phone).Length is < 9 or > 15 ||
            !IsValidEmail(email) || clinicalConcern.Length < 5 || expectations.Length < 5 ||
            (symptoms.Contains("other", StringComparer.Ordinal) && symptomOther.Length < 2) ||
            string.IsNullOrEmpty(suicidalIdeation) ||
            (suicidalIdeation == "yes" && string.IsNullOrEmpty(riskLevel)) ||
            string.IsNullOrEmpty(hallucinations) || string.IsNullOrEmpty(safetyConcern) ||
            string.IsNullOrEmpty(history) ||
            (history == "previous" && previousTreatmentDetails.Length < 5) ||
            !request.Consent)
        {
            return null;
        }

        return new ValidatedAppointment(
            careNeed, service, expert, date, time, mode, name, dateOfBirth, gender, address, phone, email,
            clinicalConcern, expectations, symptoms, symptomOther, suicidalIdeation, riskLevel,
            hallucinations, safetyConcern, history, previousTreatmentDetails, preferredTimes, note,
            referralSource);
    }

    private static string CreateBookingCode(DateOnly date)
    {
        const string alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        var suffix = string.Create(4, alphabet, static (span, source) =>
        {
            for (var index = 0; index < span.Length; index += 1)
            {
                span[index] = source[RandomNumberGenerator.GetInt32(source.Length)];
            }
        });
        return $"ST-{date:yyyyMMdd}-{suffix}";
    }

    private static string BookingDateLabel(DateOnly date)
    {
        var weekday = date.ToDateTime(TimeOnly.MinValue).ToString("dddd", VietnameseCulture);
        return $"{VietnameseCulture.TextInfo.ToTitleCase(weekday)}, {date:dd/MM}";
    }

    private static DateOnly VietnamToday()
    {
        var zone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh");
        return DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, zone));
    }

    private static string ValueFor(string? value, IReadOnlyDictionary<string, string> knownValues) =>
        value is not null && knownValues.ContainsKey(value) ? value : string.Empty;

    private static List<string> ValuesFor(IReadOnlyList<string>? values, IReadOnlyDictionary<string, string> knownValues) => values?
        .Where(knownValues.ContainsKey)
        .Distinct(StringComparer.Ordinal)
        .ToList() ?? [];

    private static string Limited(string? value, int maximum)
    {
        if (string.IsNullOrWhiteSpace(value)) return string.Empty;
        var normalized = value.Trim();
        return normalized[..Math.Min(normalized.Length, maximum)];
    }

    private static string PhoneDigits(string value) => new(value.Where(char.IsDigit).ToArray());

    private static bool IsValidEmail(string value) => string.IsNullOrEmpty(value) ||
        value.Length <= 160 && System.Text.RegularExpressions.Regex.IsMatch(value, "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private static string? EmptyToNull(string value) => string.IsNullOrWhiteSpace(value) ? null : value;
}

public sealed record ValidatedAppointment(
    string CareNeed,
    string Service,
    string Expert,
    DateOnly Date,
    TimeOnly Time,
    string Mode,
    string Name,
    DateOnly DateOfBirth,
    string Gender,
    string Address,
    string Phone,
    string Email,
    string ClinicalConcern,
    string Expectations,
    IReadOnlyList<string> Symptoms,
    string SymptomOther,
    string SuicidalIdeation,
    string SuicideRiskLevel,
    string Hallucinations,
    string SafetyConcern,
    string MentalHealthHistory,
    string PreviousTreatmentDetails,
    IReadOnlyList<string> PreferredTimeWindows,
    string Note,
    string ReferralSource);

public abstract record AppointmentSubmission
{
    public sealed record Created(AppointmentResponse Response) : AppointmentSubmission;

    public sealed record AcceptedHoneypotSubmission : AppointmentSubmission;

    public sealed record InvalidSubmission : AppointmentSubmission;

    public sealed record SlotUnavailableSubmission : AppointmentSubmission;

    public static readonly AppointmentSubmission AcceptedHoneypot = new AcceptedHoneypotSubmission();

    public static readonly AppointmentSubmission Invalid = new InvalidSubmission();

    public static readonly AppointmentSubmission SlotUnavailable = new SlotUnavailableSubmission();
}
