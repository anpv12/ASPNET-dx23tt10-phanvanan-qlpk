using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Npgsql;
using NpgsqlTypes;
using Sontam.Cms.Contracts;

namespace Sontam.Cms.Services;

/// <summary>
/// Stores the public website contract as one reviewed, versioned document.
/// The editor works with labelled fields; the public site never reads fallback copy.
/// </summary>
public sealed class NativeContentStore(NativeDatabase database, IHostEnvironment environment)
{
    private static readonly CultureInfo VietnameseCulture = CultureInfo.GetCultureInfo("vi-VN");
    private static readonly string[] WeekdayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

    public async Task EnsureSeededAsync(CancellationToken cancellationToken)
    {
        await using var connection = await database.OpenConnectionAsync(cancellationToken);
        var seed = await LoadSeedAsync(cancellationToken);
        await using var exists = new NpgsqlCommand("SELECT EXISTS (SELECT 1 FROM noi_dung_website WHERE ma = 1)", connection);
        if ((bool)(await exists.ExecuteScalarAsync(cancellationToken) ?? false))
        {
            await MigrateArticlesFromWebsiteDocumentAsync(connection, cancellationToken);
            await EnsureBookingFlowDefaultsAsync(connection, seed, cancellationToken);
            return;
        }

        ContentValidator.Validate(seed);
        var articles = TakeArticles(seed);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);
        await using (var insert = new NpgsqlCommand(
            "INSERT INTO noi_dung_website (ma, noi_dung) VALUES (1, @noiDung)", connection, transaction))
        {
            insert.Parameters.AddWithValue("noiDung", NpgsqlDbType.Jsonb, seed.ToJsonString());
            await insert.ExecuteNonQueryAsync(cancellationToken);
        }
        await ReplaceArticlesAsync(connection, transaction, articles, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }

    private async Task<JsonObject> LoadSeedAsync(CancellationToken cancellationToken)
    {
        var seedPath = new[]
            {
                Path.Combine(AppContext.BaseDirectory, "Seed", "site-content.json"),
                Path.Combine(environment.ContentRootPath, "Seed", "site-content.json"),
            }
            .FirstOrDefault(File.Exists)
            ?? throw new InvalidOperationException("Không tìm thấy nội dung seed native để khởi tạo website.");
        var raw = await File.ReadAllTextAsync(seedPath, cancellationToken);
        return JsonNode.Parse(raw)?["data"] as JsonObject
            ?? throw new InvalidOperationException("Dữ liệu seed website không hợp lệ.");
    }

    private static async Task EnsureBookingFlowDefaultsAsync(
        NpgsqlConnection connection,
        JsonObject seed,
        CancellationToken cancellationToken)
    {
        await using var select = new NpgsqlCommand("SELECT noi_dung::text FROM noi_dung_website WHERE ma = 1", connection);
        var raw = await select.ExecuteScalarAsync(cancellationToken) as string;
        var document = raw is null ? null : JsonNode.Parse(raw) as JsonObject;
        var booking = document?["site"]?["booking"] as JsonObject;
        var defaults = seed["site"]?["booking"]?["flow"] as JsonObject;
        if (document is null || booking is null || defaults is null) return;

        if (booking["flow"] is not JsonObject flow)
        {
            booking["flow"] = defaults.DeepClone();
        }
        else if (!MergeMissing(flow, defaults))
        {
            return;
        }

        await using var update = new NpgsqlCommand("""
            UPDATE noi_dung_website
            SET noi_dung = @noiDung, phien_ban = phien_ban + 1, cap_nhat_luc = NOW()
            WHERE ma = 1
            """, connection);
        update.Parameters.AddWithValue("noiDung", NpgsqlDbType.Jsonb, document.ToJsonString());
        await update.ExecuteNonQueryAsync(cancellationToken);
    }

    private static bool MergeMissing(JsonObject target, JsonObject defaults)
    {
        var changed = false;
        foreach (var (key, defaultValue) in defaults)
        {
            if (target[key] is null)
            {
                target[key] = defaultValue?.DeepClone();
                changed = true;
            }
            else if (target[key] is JsonObject targetObject && defaultValue is JsonObject defaultObject)
            {
                changed |= MergeMissing(targetObject, defaultObject);
            }
        }
        return changed;
    }

    public JsonObject GetSiteContent() => WithArticles(Read().Content, publishedOnly: true);

    public object? GetArticle(string slug)
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("SELECT du_lieu::text FROM bai_viet WHERE duong_dan = @slug AND trang_thai = 'xuat_ban'", connection);
        command.Parameters.AddWithValue("slug", slug);
        var raw = command.ExecuteScalar() as string;
        return raw is null ? null : JsonNode.Parse(raw)?.DeepClone();
    }

    public object? GetPage(string slug) => EnsureCollections(Read().Content)["pages"]?.AsArray()
        .Select(node => RequireCollectionObject(node, "pages"))
        .FirstOrDefault(page => IsPublished(page) &&
            string.Equals(page["slug"]?.GetValue<string>(), slug, StringComparison.OrdinalIgnoreCase))
        ?.DeepClone();

    public AdminContentSnapshot GetAdminSnapshot()
    {
        var state = Read();
        return new AdminContentSnapshot(WithArticles(state.Content, publishedOnly: false), state.Revision, state.UpdatedAt);
    }

    public async Task<bool> TryUpdateAsync(
        JsonNode content,
        int revision,
        Guid actorId,
        CancellationToken cancellationToken)
    {
        var document = content as JsonObject ?? throw new InvalidOperationException("Nội dung website không hợp lệ.");
        ContentValidator.Validate(document);
        var articles = TakeArticles(document);
        await using var connection = await database.OpenConnectionAsync(cancellationToken);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);
        await using var command = new NpgsqlCommand("""
            UPDATE noi_dung_website
            SET noi_dung = @noiDung, phien_ban = phien_ban + 1, cap_nhat_luc = NOW(), cap_nhat_boi = @actor
            WHERE ma = 1 AND phien_ban = @phienBan
            """, connection, transaction);
        command.Parameters.AddWithValue("noiDung", NpgsqlDbType.Jsonb, document.ToJsonString());
        command.Parameters.AddWithValue("actor", actorId);
        command.Parameters.AddWithValue("phienBan", revision);
        if (await command.ExecuteNonQueryAsync(cancellationToken) != 1) return false;
        await ReplaceArticlesAsync(connection, transaction, articles, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return true;
    }

    public BookingAvailability GetAvailability(BookingStore bookingStore)
    {
        var content = GetSiteContent();
        var settings = bookingStore.GetSettings();
        var rules = bookingStore.GetRules().Where(rule => rule.Active).ToArray();
        var booked = bookingStore.GetActiveSlotKeys();
        var now = VietnamNow();
        var earliest = now.AddHours(settings.MinimumNoticeHours);
        var today = DateOnly.FromDateTime(now.DateTime);
        var dates = new List<AvailableDate>();

        for (var offset = 0; offset <= settings.WindowDays; offset += 1)
        {
            var date = today.AddDays(offset);
            var text = date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
            var slots = SlotsFor(date, rules)
                .Where(time => new DateTimeOffset(date.ToDateTime(time), TimeSpan.FromHours(7)) >= earliest)
                .Select(time => time.ToString("HH:mm", CultureInfo.InvariantCulture))
                .Where(time => !booked.Contains($"{text}T{time}"))
                .Distinct(StringComparer.Ordinal)
                .ToList();
            if (slots.Count == 0) continue;
            dates.Add(new AvailableDate
            {
                Value = text,
                Label = BookingDateLabel(date),
                Slots = slots,
            });
        }

        return new BookingAvailability
        {
            CareNeeds = BookingCatalog.CareNeeds,
            Genders = BookingCatalog.Genders,
            MeetingModes = BookingCatalog.MeetingModes,
            YesNo = BookingCatalog.YesNo,
            MentalHealthHistories = BookingCatalog.MentalHealthHistories,
            SuicideRiskLevels = BookingCatalog.SuicideRiskLevels,
            Symptoms = BookingCatalog.Symptoms,
            PreferredTimeWindows = BookingCatalog.PreferredTimeWindows,
            Services = Collection(content, "services").Select(item => new BookingCatalogItem
            {
                Value = Text(item, "title"),
                Label = Text(item, "title"),
                Category = Text(item, "label"),
            }).ToList(),
            Experts = Collection(content, "experts").Select(item => new BookingExpert
            {
                Value = Text(item, "name"),
                Label = Text(item, "name"),
                Role = Text(item, "role"),
            }).ToList(),
            Dates = dates,
            WindowDays = settings.WindowDays,
            MinimumNoticeHours = settings.MinimumNoticeHours,
        };
    }

    public bool IsSlotAvailable(BookingStore bookingStore, DateOnly date, TimeOnly time) => GetAvailability(bookingStore).Dates
        .Any(item => item.Value == date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) &&
            item.Slots.Contains(time.ToString("HH:mm", CultureInfo.InvariantCulture), StringComparer.Ordinal));

    private async Task MigrateArticlesFromWebsiteDocumentAsync(NpgsqlConnection connection, CancellationToken cancellationToken)
    {
        await using var count = new NpgsqlCommand("SELECT count(*) FROM bai_viet", connection);
        if (Convert.ToInt64(await count.ExecuteScalarAsync(cancellationToken)) > 0) return;

        await using var select = new NpgsqlCommand("SELECT noi_dung::text FROM noi_dung_website WHERE ma = 1", connection);
        var raw = await select.ExecuteScalarAsync(cancellationToken) as string;
        if (raw is null) return;
        var document = JsonNode.Parse(raw) as JsonObject ?? throw new InvalidOperationException("Nội dung website không thể đọc.");
        var articles = TakeArticles(document);
        if (articles.Count == 0) return;

        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);
        await using (var update = new NpgsqlCommand("UPDATE noi_dung_website SET noi_dung = @noiDung WHERE ma = 1", connection, transaction))
        {
            update.Parameters.AddWithValue("noiDung", NpgsqlDbType.Jsonb, document.ToJsonString());
            await update.ExecuteNonQueryAsync(cancellationToken);
        }
        await ReplaceArticlesAsync(connection, transaction, articles, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }

    private JsonObject WithArticles(JsonObject document, bool publishedOnly)
    {
        EnsureCollections(document);
        document["articles"] = ReadArticles(publishedOnly);
        if (publishedOnly && document["pages"] is JsonArray pages)
        {
            document["pages"] = new JsonArray(pages
                .Select(node => RequireCollectionObject(node, "pages"))
                .Where(IsPublished)
                .Select(page => page.DeepClone())
                .ToArray());
        }
        return document;
    }

    private JsonArray ReadArticles(bool publishedOnly)
    {
        using var connection = database.OpenConnection();
        var sql = publishedOnly
            ? "SELECT du_lieu::text FROM bai_viet WHERE trang_thai = 'xuat_ban' ORDER BY thu_tu, tao_luc"
            : "SELECT du_lieu::text FROM bai_viet ORDER BY thu_tu, tao_luc";
        using var command = new NpgsqlCommand(sql, connection);
        using var reader = command.ExecuteReader();
        var articles = new JsonArray();
        while (reader.Read()) articles.Add(JsonNode.Parse(reader.GetString(0)));
        return articles;
    }

    private static List<JsonObject> TakeArticles(JsonObject document)
    {
        var articles = document["articles"] is JsonArray collection
            ? collection.Select(node => RequireCollectionObject(node, "articles"))
                .Select(article => (JsonObject)article.DeepClone()).ToList()
            : [];
        document.Remove("articles");
        return articles;
    }

    private static async Task ReplaceArticlesAsync(NpgsqlConnection connection, NpgsqlTransaction transaction,
        IReadOnlyList<JsonObject> articles, CancellationToken cancellationToken)
    {
        await using (var clear = new NpgsqlCommand("DELETE FROM bai_viet", connection, transaction))
        {
            await clear.ExecuteNonQueryAsync(cancellationToken);
        }

        for (var index = 0; index < articles.Count; index += 1)
        {
            await using var insert = CreateArticleInsertCommand(connection, transaction, articles[index], index);
            await insert.ExecuteNonQueryAsync(cancellationToken);
        }
    }

    private static NpgsqlCommand CreateArticleInsertCommand(
        NpgsqlConnection connection,
        NpgsqlTransaction transaction,
        JsonObject article,
        int index)
    {
        var slug = Text(article, "slug");
        var title = Text(article, "title");
        if (string.IsNullOrWhiteSpace(slug) || string.IsNullOrWhiteSpace(title))
        {
            throw new InvalidOperationException("Mỗi bài viết cần có tiêu đề và địa chỉ bài viết.");
        }

        var insert = new NpgsqlCommand("""
            INSERT INTO bai_viet (ma, duong_dan, tieu_de, chuyen_muc, tom_tat, anh_bia, mo_ta_anh, du_lieu, trang_thai, thu_tu)
            VALUES (@ma, @duongDan, @tieuDe, @chuyenMuc, @tomTat, @anhBia, @moTaAnh, @duLieu, @trangThai, @thuTu)
            """, connection, transaction);
        insert.Parameters.AddWithValue("ma", Guid.NewGuid());
        insert.Parameters.AddWithValue("duongDan", slug);
        insert.Parameters.AddWithValue("tieuDe", title);
        insert.Parameters.AddWithValue("chuyenMuc", Text(article, "category"));
        insert.Parameters.AddWithValue("tomTat", Text(article, "excerpt"));
        insert.Parameters.AddWithValue("anhBia", Text(article, "image"));
        insert.Parameters.AddWithValue("moTaAnh", Text(article, "imageAlt"));
        insert.Parameters.AddWithValue("duLieu", NpgsqlDbType.Jsonb, article.ToJsonString());
        insert.Parameters.AddWithValue("trangThai", DatabaseStatus(article));
        insert.Parameters.AddWithValue("thuTu", index);
        return insert;
    }

    private ContentState Read()
    {
        using var connection = database.OpenConnection();
        using var command = new NpgsqlCommand("SELECT noi_dung::text, phien_ban, cap_nhat_luc FROM noi_dung_website WHERE ma = 1", connection);
        using var reader = command.ExecuteReader();
        if (!reader.Read()) throw new InvalidOperationException("Website chưa được khởi tạo nội dung.");
        var content = JsonNode.Parse(reader.GetString(0)) as JsonObject
            ?? throw new InvalidOperationException("Nội dung website không thể đọc.");
        return new ContentState(content, reader.GetInt32(1), reader.GetFieldValue<DateTimeOffset>(2));
    }

    private static IReadOnlyList<JsonObject> Collection(JsonObject content, string key) => content[key] is JsonArray collection
        ? collection.Select(node => RequireCollectionObject(node, key)).ToArray()
        : [];

    private static JsonObject RequireCollectionObject(JsonNode? node, string key) => node as JsonObject
        ?? throw new InvalidOperationException($"Mỗi mục trong {key} phải là một đối tượng hợp lệ.");

    private static string Text(JsonObject source, string key) => source[key]?.GetValue<string>()?.Trim() ?? string.Empty;

    private static JsonObject EnsureCollections(JsonObject document)
    {
        document["pages"] ??= new JsonArray();
        return document;
    }

    private static bool IsPublished(JsonObject item) =>
        !string.Equals(Text(item, "status"), "draft", StringComparison.OrdinalIgnoreCase);

    private static string DatabaseStatus(JsonObject article) => IsPublished(article) ? "xuat_ban" : "nhap";

    private static IEnumerable<TimeOnly> SlotsFor(DateOnly date, IEnumerable<BookingRule> rules)
    {
        var key = WeekdayKeys[(int)date.DayOfWeek];
        foreach (var rule in rules.Where(rule => rule.Weekday == key))
        {
            var start = TimeOnly.Parse(rule.StartTime, CultureInfo.InvariantCulture);
            var end = TimeOnly.Parse(rule.EndTime, CultureInfo.InvariantCulture);
            for (var time = start; time < end; time = time.AddMinutes(rule.SlotMinutes)) yield return time;
        }
    }

    private static DateTimeOffset VietnamNow() => TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow,
        TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh"));

    private static string BookingDateLabel(DateOnly date)
    {
        var weekday = date.ToDateTime(TimeOnly.MinValue).ToString("dddd", VietnameseCulture);
        return $"{VietnameseCulture.TextInfo.ToTitleCase(weekday)}, {date:dd/MM}";
    }

    private sealed record ContentState(JsonObject Content, int Revision, DateTimeOffset UpdatedAt);
}

public sealed record AdminContentSnapshot(JsonObject Content, int Revision, DateTimeOffset UpdatedAt);
