using System.Net.Mail;
using Npgsql;
using Sontam.Cms.Contracts;

namespace Sontam.Cms.Services;

public sealed class AdminAccountService(NativeDatabase database)
{
    private static readonly HashSet<string> Roles = new(StringComparer.Ordinal) { "admin", "editor" };

    public IReadOnlyList<AdminAccountResponse> List(Guid currentUserId)
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT ma, email, ten_hien_thi, vai_tro, dang_hoat_dong, tao_luc, cap_nhat_luc
            FROM nguoi_dung
            ORDER BY dang_hoat_dong DESC, ten_hien_thi, email
            """, connection);
        using var reader = command.ExecuteReader();
        var accounts = new List<AdminAccountResponse>();
        while (reader.Read())
        {
            var id = reader.GetGuid(0);
            accounts.Add(ReadAccount(reader, id == currentUserId));
        }
        return accounts;
    }

    public AdminAccountResponse Create(AdminAccountCreateRequest request)
    {
        var input = Normalize(request.DisplayName, request.Email, request.Role);
        ValidatePassword(request.Password);
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            INSERT INTO nguoi_dung (ma, email, ten_hien_thi, mat_khau_ma_hoa, vai_tro)
            VALUES (@id, @email, @name, @hash, @role)
            RETURNING ma, email, ten_hien_thi, vai_tro, dang_hoat_dong, tao_luc, cap_nhat_luc
            """, connection);
        command.Parameters.AddWithValue("id", Guid.NewGuid());
        command.Parameters.AddWithValue("email", input.Email);
        command.Parameters.AddWithValue("name", input.DisplayName);
        command.Parameters.AddWithValue("hash", PasswordHash.Create(request.Password!));
        command.Parameters.AddWithValue("role", input.Role);
        try
        {
            using var reader = command.ExecuteReader();
            reader.Read();
            return ReadAccount(reader);
        }
        catch (PostgresException error) when (error.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            throw new AdminAccountOperationException("Email này đã được sử dụng cho một tài khoản khác.", AccountError.Conflict);
        }
    }

    public AdminAccountResponse? Update(Guid id, Guid currentUserId, AdminAccountUpdateRequest request)
    {
        var input = Normalize(request.DisplayName, request.Email, request.Role);
        using var connection = database.OpenConnection();
        using var transaction = connection.BeginTransaction();
        using (var lockTable = new NpgsqlCommand("LOCK TABLE nguoi_dung IN SHARE ROW EXCLUSIVE MODE", connection, transaction))
        {
            lockTable.ExecuteNonQuery();
        }

        var existing = FindForUpdate(id, connection, transaction);
        if (existing is null) return null;
        if (id == currentUserId && (!request.Active || input.Role != "admin"))
        {
            throw new AdminAccountOperationException("Bạn không thể tự khoá hoặc tự hạ quyền tài khoản đang đăng nhập.", AccountError.Validation);
        }
        if (existing.Active && existing.Role == "admin" && (!request.Active || input.Role != "admin") && CountActiveAdmins(connection, transaction) <= 1)
        {
            throw new AdminAccountOperationException("Hệ thống phải còn ít nhất một quản trị viên đang hoạt động.", AccountError.Validation);
        }

        using var command = new NpgsqlCommand("""
            UPDATE nguoi_dung
            SET email = @email, ten_hien_thi = @name, vai_tro = @role, dang_hoat_dong = @active, cap_nhat_luc = NOW()
            WHERE ma = @id
            RETURNING ma, email, ten_hien_thi, vai_tro, dang_hoat_dong, tao_luc, cap_nhat_luc
            """, connection, transaction);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("email", input.Email);
        command.Parameters.AddWithValue("name", input.DisplayName);
        command.Parameters.AddWithValue("role", input.Role);
        command.Parameters.AddWithValue("active", request.Active);
        try
        {
            using var reader = command.ExecuteReader();
            reader.Read();
            var account = ReadAccount(reader, id == currentUserId);
            reader.Close();
            transaction.Commit();
            return account;
        }
        catch (PostgresException error) when (error.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            throw new AdminAccountOperationException("Email này đã được sử dụng cho một tài khoản khác.", AccountError.Conflict);
        }
    }

    public bool ResetPassword(Guid id, string? password)
    {
        ValidatePassword(password);
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            UPDATE nguoi_dung
            SET mat_khau_ma_hoa = @hash, cap_nhat_luc = NOW()
            WHERE ma = @id
            """, connection);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("hash", PasswordHash.Create(password!));
        return command.ExecuteNonQuery() == 1;
    }

    public static void ValidatePassword(string? password)
    {
        if (string.IsNullOrWhiteSpace(password) || password.Length < 12 || password.Length > 128)
        {
            throw new AdminAccountOperationException("Mật khẩu phải có từ 12 đến 128 ký tự.", AccountError.Validation);
        }
    }

    private static AdminAccountInput Normalize(string? displayName, string? email, string? role)
    {
        var normalizedName = displayName?.Trim() ?? "";
        var normalizedEmail = email?.Trim().ToLowerInvariant() ?? "";
        var normalizedRole = role?.Trim().ToLowerInvariant() ?? "";
        if (normalizedName.Length is < 2 or > 100)
        {
            throw new AdminAccountOperationException("Tên hiển thị phải có từ 2 đến 100 ký tự.", AccountError.Validation);
        }
        if (normalizedEmail.Length > 254 || !IsValidEmail(normalizedEmail))
        {
            throw new AdminAccountOperationException("Email tài khoản không hợp lệ.", AccountError.Validation);
        }
        if (!Roles.Contains(normalizedRole))
        {
            throw new AdminAccountOperationException("Vai trò tài khoản không hợp lệ.", AccountError.Validation);
        }
        return new AdminAccountInput(normalizedName, normalizedEmail, normalizedRole);
    }

    private static bool IsValidEmail(string email)
    {
        try
        {
            return new MailAddress(email).Address == email && email.Contains("@", StringComparison.Ordinal);
        }
        catch (FormatException)
        {
            return false;
        }
    }

    private static AdminAccountResponse? FindForUpdate(Guid id, NpgsqlConnection connection, NpgsqlTransaction transaction)
    {
        using var command = new NpgsqlCommand("""
            SELECT ma, email, ten_hien_thi, vai_tro, dang_hoat_dong, tao_luc, cap_nhat_luc
            FROM nguoi_dung WHERE ma = @id FOR UPDATE
            """, connection, transaction);
        command.Parameters.AddWithValue("id", id);
        using var reader = command.ExecuteReader();
        return reader.Read() ? ReadAccount(reader) : null;
    }

    private static long CountActiveAdmins(NpgsqlConnection connection, NpgsqlTransaction transaction)
    {
        using var command = new NpgsqlCommand(
            "SELECT COUNT(*) FROM nguoi_dung WHERE vai_tro = 'admin' AND dang_hoat_dong = TRUE",
            connection,
            transaction);
        return Convert.ToInt64(command.ExecuteScalar());
    }

    private static AdminAccountResponse ReadAccount(NpgsqlDataReader reader, bool isCurrent = false) => new(
        reader.GetGuid(0),
        reader.GetString(1),
        reader.GetString(2),
        reader.GetString(3),
        reader.GetBoolean(4),
        reader.GetDateTime(5),
        reader.GetDateTime(6),
        isCurrent);

    private sealed record AdminAccountInput(string DisplayName, string Email, string Role);
}

public enum AccountError
{
    Conflict,
    Validation,
}

public sealed class AdminAccountOperationException(string message, AccountError error) : Exception(message)
{
    public AccountError Error { get; } = error;
}
