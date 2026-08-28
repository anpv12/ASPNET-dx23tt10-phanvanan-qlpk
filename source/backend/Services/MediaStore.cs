using Npgsql;

namespace Sontam.Cms.Services;

/// <summary>Stores a reviewed media index in PostgreSQL and image bytes outside the database.</summary>
public sealed class MediaStore(NativeDatabase database, IWebHostEnvironment environment, IConfiguration configuration)
{
    private static readonly IReadOnlyDictionary<string, string> AllowedTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp",
        ["image/avif"] = ".avif",
    };
    private const long MaximumBytes = 8 * 1024 * 1024;
    private readonly string mediaDirectory = Path.GetFullPath(configuration["NativeMedia:RootPath"]
        ?? Path.Combine(environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot"), "media"));

    public async Task EnsureSeededAsync(CancellationToken cancellationToken)
    {
        await using var connection = await database.OpenConnectionAsync(cancellationToken);
        var sourceDirectory = Path.GetFullPath(Path.Combine(environment.ContentRootPath, "..", "FE", "public", "assets"));
        if (!Directory.Exists(sourceDirectory)) return;

        Directory.CreateDirectory(mediaDirectory);
        var createdFiles = new List<string>();
        var replacements = new Dictionary<string, string>(StringComparer.Ordinal);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);
        try
        {
            foreach (var sourcePath in Directory.EnumerateFiles(sourceDirectory, "*", SearchOption.AllDirectories).OrderBy(path => path, StringComparer.Ordinal))
            {
                var contentType = ContentTypeForExtension(Path.GetExtension(sourcePath));
                if (contentType is null) continue;

                var relativePath = Path.GetRelativePath(sourceDirectory, sourcePath).Replace(Path.DirectorySeparatorChar, '/');
                var storageKey = $"thu-vien-{relativePath.Replace('/', '-')}";
                var destinationPath = Path.Combine(mediaDirectory, storageKey);
                if (!File.Exists(destinationPath))
                {
                    File.Copy(sourcePath, destinationPath);
                    createdFiles.Add(destinationPath);
                }

                var asset = new MediaAsset(Guid.NewGuid(), storageKey, Path.GetFileName(sourcePath), contentType,
                    checked((int)new FileInfo(sourcePath).Length), AlternativeText(relativePath), DateTimeOffset.UtcNow);
                await using var insert = new NpgsqlCommand("""
                    INSERT INTO tai_nguyen_hinh_anh (ma, khoa_luu_tru, ten_goc, loai_tep, kich_thuoc_byte, van_ban_thay_the)
                    VALUES (@ma, @khoaLuuTru, @tenGoc, @loaiTep, @kichThuoc, @vanBanThayThe)
                    ON CONFLICT (khoa_luu_tru) DO NOTHING
                    """, connection, transaction);
                insert.Parameters.AddWithValue("ma", asset.Id);
                insert.Parameters.AddWithValue("khoaLuuTru", asset.StorageKey);
                insert.Parameters.AddWithValue("tenGoc", asset.OriginalName);
                insert.Parameters.AddWithValue("loaiTep", asset.ContentType);
                insert.Parameters.AddWithValue("kichThuoc", asset.ByteSize);
                insert.Parameters.AddWithValue("vanBanThayThe", asset.AlternativeText);
                await insert.ExecuteNonQueryAsync(cancellationToken);
                replacements.Add($"/assets/{relativePath}", asset.Url);
            }

            foreach (var (legacyUrl, mediaUrl) in replacements)
            {
                await using var website = new NpgsqlCommand("""
                    UPDATE noi_dung_website
                    SET noi_dung = replace(noi_dung::text, @cu, @moi)::jsonb
                    WHERE noi_dung::text LIKE '%' || @cu || '%'
                    """, connection, transaction);
                website.Parameters.AddWithValue("cu", legacyUrl);
                website.Parameters.AddWithValue("moi", mediaUrl);
                await website.ExecuteNonQueryAsync(cancellationToken);

                await using var articles = new NpgsqlCommand("""
                    UPDATE bai_viet
                    SET du_lieu = replace(du_lieu::text, @cu, @moi)::jsonb,
                        anh_bia = replace(anh_bia, @cu, @moi)
                    WHERE du_lieu::text LIKE '%' || @cu || '%' OR anh_bia = @cu
                    """, connection, transaction);
                articles.Parameters.AddWithValue("cu", legacyUrl);
                articles.Parameters.AddWithValue("moi", mediaUrl);
                await articles.ExecuteNonQueryAsync(cancellationToken);
            }

            await transaction.CommitAsync(cancellationToken);
        }
        catch
        {
            await transaction.RollbackAsync(cancellationToken);
            foreach (var file in createdFiles) File.Delete(file);
            throw;
        }
    }

    public IReadOnlyList<MediaAsset> List()
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("""
            SELECT ma, khoa_luu_tru, ten_goc, loai_tep, kich_thuoc_byte, van_ban_thay_the, tai_len_luc
            FROM tai_nguyen_hinh_anh ORDER BY tai_len_luc DESC
            """, connection);
        using var reader = command.ExecuteReader();
        var assets = new List<MediaAsset>();
        while (reader.Read())
        {
            assets.Add(new MediaAsset(reader.GetGuid(0), reader.GetString(1), reader.GetString(2), reader.GetString(3),
                reader.GetInt32(4), reader.GetString(5), reader.GetFieldValue<DateTimeOffset>(6)));
        }

        return assets;
    }

    public async Task<MediaAsset> SaveAsync(IFormFile upload, string? alternativeText, Guid actorId, CancellationToken cancellationToken)
    {
        if (upload.Length is <= 0 or > MaximumBytes || !AllowedTypes.TryGetValue(upload.ContentType, out var extension))
        {
            throw new InvalidOperationException("Ảnh phải là JPG, PNG, WebP hoặc AVIF và không quá 8 MB.");
        }

        var id = Guid.NewGuid();
        var storageKey = $"{id:N}{extension}";
        Directory.CreateDirectory(mediaDirectory);
        var physicalPath = Path.Combine(mediaDirectory, storageKey);
        await using (var stream = File.Create(physicalPath))
        {
            await upload.CopyToAsync(stream, cancellationToken);
        }

        var asset = new MediaAsset(id, storageKey, Path.GetFileName(upload.FileName), upload.ContentType, checked((int)upload.Length),
            alternativeText?.Trim() ?? string.Empty, DateTimeOffset.UtcNow);
        try
        {
            await using var connection = await database.OpenConnectionAsync(cancellationToken);
            await using var command = new NpgsqlCommand("""
                INSERT INTO tai_nguyen_hinh_anh (ma, khoa_luu_tru, ten_goc, loai_tep, kich_thuoc_byte, van_ban_thay_the, tai_len_boi)
                VALUES (@id, @storageKey, @originalName, @contentType, @byteSize, @alternativeText, @actor)
                """, connection);
            command.Parameters.AddWithValue("id", asset.Id);
            command.Parameters.AddWithValue("storageKey", asset.StorageKey);
            command.Parameters.AddWithValue("originalName", asset.OriginalName);
            command.Parameters.AddWithValue("contentType", asset.ContentType);
            command.Parameters.AddWithValue("byteSize", asset.ByteSize);
            command.Parameters.AddWithValue("alternativeText", asset.AlternativeText);
            command.Parameters.AddWithValue("actor", actorId);
            await command.ExecuteNonQueryAsync(cancellationToken);
            return asset;
        }
        catch
        {
            File.Delete(physicalPath);
            throw;
        }
    }

    private static string AlternativeText(string relativePath) => Path.GetFileNameWithoutExtension(relativePath)
        .Replace('-', ' ')
        .Replace('_', ' ');

    private static string? ContentTypeForExtension(string extension) => extension.ToLowerInvariant() switch
    {
        ".jpg" or ".jpeg" => "image/jpeg",
        ".png" => "image/png",
        ".webp" => "image/webp",
        ".avif" => "image/avif",
        _ => null,
    };
}

public sealed record MediaAsset(Guid Id, string StorageKey, string OriginalName, string ContentType, int ByteSize,
    string AlternativeText, DateTimeOffset UploadedAt)
{
    public string Url => $"/media/{StorageKey}";
}
