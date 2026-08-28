using System.Globalization;
using Npgsql;

namespace Sontam.Cms.Services;

/// <summary>Persists booking operations in the native Sơn Tâm schema.</summary>
public sealed class BookingStore(NativeDatabase database)
{
    public BookingSettings GetSettings()
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("SELECT so_ngay_mo_lich, so_gio_bao_truoc FROM cau_hinh_lich_hen WHERE ma = 1", connection);
        using var reader = command.ExecuteReader();
        if (!reader.Read()) throw new InvalidOperationException("Thiếu cấu hình đặt lịch.");
        return new BookingSettings(reader.GetInt32(0), reader.GetInt32(1));
    }

    public IReadOnlyList<BookingRule> GetRules()
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT thu, gio_bat_dau, gio_ket_thuc, so_phut_moi_luot, dang_hoat_dong
            FROM quy_tac_lich_hen ORDER BY thu_tu, ma
            """, connection);
        using var reader = command.ExecuteReader();
        var rules = new List<BookingRule>();
        while (reader.Read())
        {
            rules.Add(new BookingRule(
                reader.GetString(0),
                reader.GetFieldValue<TimeOnly>(1).ToString("HH:mm", CultureInfo.InvariantCulture),
                reader.GetFieldValue<TimeOnly>(2).ToString("HH:mm", CultureInfo.InvariantCulture),
                reader.GetInt32(3),
                reader.GetBoolean(4)));
        }

        return rules;
    }

    public void ReplaceSchedule(BookingSettings settings, IReadOnlyList<BookingRule> rules)
    {
        using var connection = database.OpenConnection();
        using var transaction = connection.BeginTransaction();
        using (var settingsCommand = new NpgsqlCommand("""
            UPDATE cau_hinh_lich_hen SET so_ngay_mo_lich = @windowDays, so_gio_bao_truoc = @notice WHERE ma = 1
            """, connection, transaction))
        {
            settingsCommand.Parameters.AddWithValue("windowDays", settings.WindowDays);
            settingsCommand.Parameters.AddWithValue("notice", settings.MinimumNoticeHours);
            settingsCommand.ExecuteNonQuery();
        }

        using (var clear = new NpgsqlCommand("DELETE FROM quy_tac_lich_hen", connection, transaction)) clear.ExecuteNonQuery();
        for (var index = 0; index < rules.Count; index += 1)
        {
            var rule = rules[index];
            using var insert = new NpgsqlCommand("""
                INSERT INTO quy_tac_lich_hen (thu, gio_bat_dau, gio_ket_thuc, so_phut_moi_luot, dang_hoat_dong, thu_tu)
                VALUES (@weekday, @start, @end, @minutes, @active, @order)
                """, connection, transaction);
            insert.Parameters.AddWithValue("weekday", rule.Weekday);
            insert.Parameters.AddWithValue("start", TimeOnly.Parse(rule.StartTime, CultureInfo.InvariantCulture));
            insert.Parameters.AddWithValue("end", TimeOnly.Parse(rule.EndTime, CultureInfo.InvariantCulture));
            insert.Parameters.AddWithValue("minutes", rule.SlotMinutes);
            insert.Parameters.AddWithValue("active", rule.Active);
            insert.Parameters.AddWithValue("order", index);
            insert.ExecuteNonQuery();
        }

        transaction.Commit();
    }

    public IReadOnlySet<string> GetActiveSlotKeys()
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT khoa_khung_gio FROM lich_hen_kham WHERE trang_thai IN ('pending', 'confirmed')
            """, connection);
        using var reader = command.ExecuteReader();
        var slots = new HashSet<string>(StringComparer.Ordinal);
        while (reader.Read()) slots.Add(reader.GetString(0));
        return slots;
    }

    public bool HasActiveAppointment(DateOnly date, TimeOnly time)
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT EXISTS (
                SELECT 1 FROM lich_hen_kham
                WHERE khoa_khung_gio = @slot AND trang_thai IN ('pending', 'confirmed'))
            """, connection);
        command.Parameters.AddWithValue("slot", SlotKey(date, time));
        return (bool)(command.ExecuteScalar() ?? false);
    }

    public bool TryCreateAppointment(BookingAppointmentInput appointment)
    {
        using var connection = database.OpenConnection();
        try
        {
            using var command = new NpgsqlCommand("""
                INSERT INTO lich_hen_kham (
                    ma_dat_lich, khoa_khung_gio, trang_thai, ngay_hen, gio_hen, dich_vu, nhu_cau_ho_tro,
                    chuyen_gia_mong_muon, hinh_thuc,
                    ho_ten, ngay_sinh, gioi_tinh, dia_chi, dien_thoai, thu_dien_tu, van_de_lam_sang,
                    mong_doi, trieu_chung, trieu_chung_khac, y_nghi_tu_hai, muc_do_nguy_co_tu_hai,
                    ao_giac, luu_y_an_toan, tien_su_suc_khoe_tam_than, chi_tiet_dieu_tri_truoc,
                    khung_gio_mong_muon, nguon_gioi_thieu, ghi_chu_noi_bo, can_uu_tien_xem_xet)
                VALUES (
                    @bookingCode, @slotKey, 'pending', @date, @time, @service, @careNeed, @preferredExpert, @mode,
                    @fullName, @birthDate, @gender, @address, @phone, @email, @clinicalConcern,
                    @expectations, @symptoms, @symptomOther, @suicidalIdeation, @suicideRiskLevel,
                    @hallucinations, @safetyConcern, @mentalHealthHistory, @previousTreatmentDetails,
                    @preferredTimeWindows, @referralSource, @staffNote, @requiresUrgentReview)
                """, connection);
            command.Parameters.AddWithValue("bookingCode", appointment.BookingCode);
            command.Parameters.AddWithValue("slotKey", SlotKey(appointment.Date, appointment.Time));
            command.Parameters.AddWithValue("date", appointment.Date);
            command.Parameters.AddWithValue("time", appointment.Time);
            command.Parameters.AddWithValue("service", appointment.Service);
            command.Parameters.AddWithValue("careNeed", appointment.CareNeed);
            AddNullable(command, "preferredExpert", appointment.PreferredExpert);
            command.Parameters.AddWithValue("mode", appointment.Mode);
            command.Parameters.AddWithValue("fullName", appointment.FullName);
            command.Parameters.AddWithValue("birthDate", appointment.DateOfBirth);
            command.Parameters.AddWithValue("gender", appointment.Gender);
            command.Parameters.AddWithValue("address", appointment.Address);
            command.Parameters.AddWithValue("phone", appointment.Phone);
            AddNullable(command, "email", appointment.Email);
            command.Parameters.AddWithValue("clinicalConcern", appointment.ClinicalConcern);
            command.Parameters.AddWithValue("expectations", appointment.Expectations);
            command.Parameters.AddWithValue("symptoms", appointment.Symptoms);
            AddNullable(command, "symptomOther", appointment.SymptomOther);
            command.Parameters.AddWithValue("suicidalIdeation", appointment.SuicidalIdeation);
            AddNullable(command, "suicideRiskLevel", appointment.SuicideRiskLevel);
            command.Parameters.AddWithValue("hallucinations", appointment.Hallucinations);
            command.Parameters.AddWithValue("safetyConcern", appointment.SafetyConcern);
            command.Parameters.AddWithValue("mentalHealthHistory", appointment.MentalHealthHistory);
            AddNullable(command, "previousTreatmentDetails", appointment.PreviousTreatmentDetails);
            command.Parameters.AddWithValue("preferredTimeWindows", appointment.PreferredTimeWindows);
            AddNullable(command, "referralSource", appointment.ReferralSource);
            AddNullable(command, "staffNote", appointment.StaffNote);
            command.Parameters.AddWithValue("requiresUrgentReview", appointment.RequiresUrgentReview);
            return command.ExecuteNonQuery() == 1;
        }
        catch (PostgresException error) when (error.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            return false;
        }
    }

    public IReadOnlyList<BookingAppointmentSummary> GetAppointments(DateOnly date) => GetAppointments(date, date);

    public IReadOnlyList<BookingAppointmentSummary> GetAppointments(DateOnly startDate, DateOnly endDate)
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT ma_dat_lich, trang_thai, ngay_hen, gio_hen, dich_vu, nhu_cau_ho_tro,
                   chuyen_gia_mong_muon, hinh_thuc, ho_ten,
                   dien_thoai, thu_dien_tu, van_de_lam_sang, can_uu_tien_xem_xet
            FROM lich_hen_kham
            WHERE ngay_hen BETWEEN @startDate AND @endDate
            ORDER BY ngay_hen, gio_hen, tao_luc
            """, connection);
        command.Parameters.AddWithValue("startDate", startDate);
        command.Parameters.AddWithValue("endDate", endDate);
        return ReadAppointmentSummaries(command);
    }

    public IReadOnlyList<BookingAppointmentSummary> GetUpcomingAppointments(DateOnly fromDate, int limit = 50)
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT ma_dat_lich, trang_thai, ngay_hen, gio_hen, dich_vu, nhu_cau_ho_tro,
                   chuyen_gia_mong_muon, hinh_thuc, ho_ten,
                   dien_thoai, thu_dien_tu, van_de_lam_sang, can_uu_tien_xem_xet
            FROM lich_hen_kham
            WHERE ngay_hen >= @fromDate AND trang_thai <> 'cancelled'
            ORDER BY ngay_hen, gio_hen, tao_luc
            LIMIT @limit
            """, connection);
        command.Parameters.AddWithValue("fromDate", fromDate);
        command.Parameters.AddWithValue("limit", limit);
        return ReadAppointmentSummaries(command);
    }

    private static IReadOnlyList<BookingAppointmentSummary> ReadAppointmentSummaries(NpgsqlCommand command)
    {
        using var reader = command.ExecuteReader();
        var appointments = new List<BookingAppointmentSummary>();
        while (reader.Read())
        {
            appointments.Add(new BookingAppointmentSummary(
                ReadString(reader, "ma_dat_lich"),
                ReadString(reader, "trang_thai"),
                ReadDate(reader, "ngay_hen"),
                ReadTime(reader, "gio_hen"),
                ReadString(reader, "dich_vu"),
                ReadString(reader, "nhu_cau_ho_tro"),
                ReadNullableString(reader, "chuyen_gia_mong_muon"),
                ReadString(reader, "hinh_thuc"),
                ReadString(reader, "ho_ten"),
                ReadString(reader, "dien_thoai"),
                ReadNullableString(reader, "thu_dien_tu"),
                ReadString(reader, "van_de_lam_sang"),
                reader.GetBoolean(reader.GetOrdinal("can_uu_tien_xem_xet"))));
        }

        return appointments;
    }

    public BookingAppointmentDetails? GetAppointment(string bookingCode)
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT ma_dat_lich, trang_thai, ngay_hen, gio_hen, dich_vu, nhu_cau_ho_tro,
                   chuyen_gia_mong_muon, hinh_thuc, ho_ten,
                   ngay_sinh, gioi_tinh, dia_chi, dien_thoai, thu_dien_tu, van_de_lam_sang, mong_doi,
                   trieu_chung, trieu_chung_khac, y_nghi_tu_hai, muc_do_nguy_co_tu_hai, ao_giac,
                   luu_y_an_toan, tien_su_suc_khoe_tam_than, chi_tiet_dieu_tri_truoc,
                   khung_gio_mong_muon, nguon_gioi_thieu, ghi_chu_noi_bo, can_uu_tien_xem_xet, tao_luc
            FROM lich_hen_kham WHERE ma_dat_lich = @code
            """, connection);
        command.Parameters.AddWithValue("code", bookingCode);
        using var reader = command.ExecuteReader();
        if (!reader.Read()) return null;

        return new BookingAppointmentDetails(
            ReadString(reader, "ma_dat_lich"),
            ReadString(reader, "trang_thai"),
            ReadDate(reader, "ngay_hen"),
            ReadTime(reader, "gio_hen"),
            ReadString(reader, "dich_vu"),
            ReadString(reader, "nhu_cau_ho_tro"),
            ReadNullableString(reader, "chuyen_gia_mong_muon"),
            ReadString(reader, "hinh_thuc"),
            ReadString(reader, "ho_ten"),
            ReadDate(reader, "ngay_sinh"),
            ReadString(reader, "gioi_tinh"),
            ReadString(reader, "dia_chi"),
            ReadString(reader, "dien_thoai"),
            ReadNullableString(reader, "thu_dien_tu"),
            ReadString(reader, "van_de_lam_sang"),
            ReadString(reader, "mong_doi"),
            ReadString(reader, "trieu_chung"),
            ReadNullableString(reader, "trieu_chung_khac"),
            ReadString(reader, "y_nghi_tu_hai"),
            ReadNullableString(reader, "muc_do_nguy_co_tu_hai"),
            ReadString(reader, "ao_giac"),
            ReadString(reader, "luu_y_an_toan"),
            ReadString(reader, "tien_su_suc_khoe_tam_than"),
            ReadNullableString(reader, "chi_tiet_dieu_tri_truoc"),
            ReadString(reader, "khung_gio_mong_muon"),
            ReadNullableString(reader, "nguon_gioi_thieu"),
            ReadNullableString(reader, "ghi_chu_noi_bo"),
            reader.GetBoolean(reader.GetOrdinal("can_uu_tien_xem_xet")),
            reader.GetFieldValue<DateTimeOffset>(reader.GetOrdinal("tao_luc")));
    }

    public bool UpdateAppointment(string bookingCode, string status, string? staffNote)
    {
        if (status is not ("pending" or "confirmed" or "cancelled")) return false;
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            UPDATE lich_hen_kham
            SET trang_thai = @status, ghi_chu_noi_bo = @staffNote
            WHERE ma_dat_lich = @code
            """, connection);
        command.Parameters.AddWithValue("status", status);
        AddNullable(command, "staffNote", staffNote?.Trim());
        command.Parameters.AddWithValue("code", bookingCode);
        return command.ExecuteNonQuery() == 1;
    }

    public static string SlotKey(DateOnly date, TimeOnly time) => $"{date:yyyy-MM-dd}T{time:HH\\:mm}";

    private static void AddNullable(NpgsqlCommand command, string name, string? value) =>
        command.Parameters.AddWithValue(name, value is null ? DBNull.Value : value);

    private static string ReadString(NpgsqlDataReader reader, string column) =>
        reader.GetString(reader.GetOrdinal(column));

    private static string? ReadNullableString(NpgsqlDataReader reader, string column)
    {
        var ordinal = reader.GetOrdinal(column);
        return reader.IsDBNull(ordinal) ? null : reader.GetString(ordinal);
    }

    private static string ReadDate(NpgsqlDataReader reader, string column) =>
        reader.GetFieldValue<DateOnly>(reader.GetOrdinal(column)).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static string ReadTime(NpgsqlDataReader reader, string column) =>
        reader.GetFieldValue<TimeOnly>(reader.GetOrdinal(column)).ToString("HH:mm", CultureInfo.InvariantCulture);
}

public sealed record BookingSettings(int WindowDays, int MinimumNoticeHours);
public sealed record BookingRule(string Weekday, string StartTime, string EndTime, int SlotMinutes, bool Active = true);
public sealed record BookingAppointmentInput(
    string BookingCode, DateOnly Date, TimeOnly Time, string Service, string CareNeed, string? PreferredExpert,
    string Mode, string FullName,
    DateOnly DateOfBirth, string Gender, string Address, string Phone, string? Email,
    string ClinicalConcern, string Expectations, string Symptoms, string? SymptomOther,
    string SuicidalIdeation, string? SuicideRiskLevel, string Hallucinations, string SafetyConcern,
    string MentalHealthHistory, string? PreviousTreatmentDetails, string PreferredTimeWindows,
    string? ReferralSource, string? StaffNote, bool RequiresUrgentReview);
public sealed record BookingAppointmentSummary(
    string BookingCode, string Status, string AppointmentDate, string AppointmentTime, string Service,
    string CareNeed, string? PreferredExpert, string Mode, string FullName, string Phone, string? Email,
    string ClinicalConcern, bool RequiresUrgentReview);
public sealed record BookingAppointmentDetails(
    string BookingCode, string Status, string AppointmentDate, string AppointmentTime, string Service,
    string CareNeed, string? PreferredExpert, string Mode, string FullName, string DateOfBirth, string Gender,
    string Address, string Phone,
    string? Email, string ClinicalConcern, string Expectations, string Symptoms, string? SymptomOther,
    string SuicidalIdeation, string? SuicideRiskLevel, string Hallucinations, string SafetyConcern,
    string MentalHealthHistory, string? PreviousTreatmentDetails, string PreferredTimeWindows,
    string? ReferralSource, string? StaffNote, bool RequiresUrgentReview, DateTimeOffset CreatedAt);
