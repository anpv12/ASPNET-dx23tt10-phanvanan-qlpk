using System.Security.Cryptography;
using Npgsql;
using NpgsqlTypes;

namespace Sontam.Cms.Services;

public sealed class NativeAdminService(NativeDatabase database, IConfiguration configuration)
{
    public async Task EnsureInitialAdminAsync(CancellationToken cancellationToken)
    {
        await using var connection = await database.OpenConnectionAsync(cancellationToken);
        await using var exists = new NpgsqlCommand("SELECT EXISTS (SELECT 1 FROM nguoi_dung)", connection);
        if ((bool)(await exists.ExecuteScalarAsync(cancellationToken) ?? false)) return;

        var password = configuration["NativeAdmin:InitialPassword"];
        if (string.IsNullOrWhiteSpace(password) || password.Length < 12)
        {
            throw new InvalidOperationException("Thiếu NativeAdmin__InitialPassword (tối thiểu 12 ký tự) để tạo quản trị viên đầu tiên.");
        }

        var email = NormalizeEmail(configuration["NativeAdmin:InitialEmail"] ?? "admin@sontam.local");
        var name = configuration["NativeAdmin:InitialName"]?.Trim() ?? "Quản trị Sơn Tâm";
        await using var insert = new NpgsqlCommand("""
            INSERT INTO nguoi_dung (ma, email, ten_hien_thi, mat_khau_ma_hoa, vai_tro)
            VALUES (@id, @email, @name, @hash, 'admin')
            """, connection);
        insert.Parameters.AddWithValue("id", Guid.NewGuid());
        insert.Parameters.AddWithValue("email", email);
        insert.Parameters.AddWithValue("name", name);
        insert.Parameters.AddWithValue("hash", PasswordHash.Create(password));
        await insert.ExecuteNonQueryAsync(cancellationToken);
    }

    public AdminIdentity? Authenticate(string? email, string? password)
    {
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password)) return null;
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT ma, email, ten_hien_thi, mat_khau_ma_hoa, vai_tro
            FROM nguoi_dung WHERE email = @email AND dang_hoat_dong = TRUE
            """, connection);
        command.Parameters.AddWithValue("email", NormalizeEmail(email));
        using var reader = command.ExecuteReader();
        if (!reader.Read() || !PasswordHash.Verify(password, reader.GetString(3))) return null;
        return new AdminIdentity(reader.GetGuid(0), reader.GetString(1), reader.GetString(2), reader.GetString(4));
    }

    public void Audit(Guid? actorId, string action, string target, string details = "{}")
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            INSERT INTO nhat_ky_he_thong (nguoi_thuc_hien, hanh_dong, doi_tuong, chi_tiet)
            VALUES (@actor, @action, @target, @details)
            """, connection);
        command.Parameters.AddWithValue("actor", actorId.HasValue ? actorId.Value : DBNull.Value);
        command.Parameters.AddWithValue("action", action);
        command.Parameters.AddWithValue("target", target);
        command.Parameters.AddWithValue("details", NpgsqlDbType.Jsonb, details);
        command.ExecuteNonQuery();
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}

public sealed record AdminIdentity(Guid Id, string Email, string DisplayName, string Role);

public static class PasswordHash
{
    private const int Iterations = 210_000;
    private const int SaltBytes = 16;
    private const int HashBytes = 32;

    public static string Create(string password)
    {
        var salt = RandomNumberGenerator.GetBytes(SaltBytes);
        var hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA512, HashBytes);
        return $"v1.{Iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(hash)}";
    }

    public static bool Verify(string password, string encoded)
    {
        var pieces = encoded.Split('.', 4);
        if (pieces.Length != 4 || pieces[0] != "v1" || !int.TryParse(pieces[1], out var iterations)) return false;
        try
        {
            var salt = Convert.FromBase64String(pieces[2]);
            var expected = Convert.FromBase64String(pieces[3]);
            var actual = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA512, expected.Length);
            return CryptographicOperations.FixedTimeEquals(actual, expected);
        }
        catch (FormatException)
        {
            return false;
        }
    }
}
