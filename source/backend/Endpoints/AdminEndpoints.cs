using System.Security.Claims;
using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Sontam.Cms.Contracts;
using Sontam.Cms.Services;

namespace Sontam.Cms.Endpoints;

public static class AdminEndpoints
{
    public static void MapSontamAdminEndpoints(this WebApplication app)
    {
        app.MapPost("/api/admin/auth/login", LoginAsync).RequireRateLimiting("admin-login");
        app.MapPost("/api/admin/auth/logout", LogoutAsync).RequireAuthorization();
        app.MapGet("/api/admin/session", (HttpContext context) => Results.Json(ApiEnvelope.Data(Session(context))))
            .RequireAuthorization();
        app.MapGet("/api/admin/request-token", (HttpContext context, IAntiforgery antiforgery) =>
            Results.Json(ApiEnvelope.Data(new { token = antiforgery.GetAndStoreTokens(context).RequestToken })))
            .RequireAuthorization();

        var content = app.MapGroup("/api/admin/content").RequireAuthorization();
        content.MapGet("/", (NativeContentStore store) =>
        {
            var snapshot = store.GetAdminSnapshot();
            return Results.Json(ApiEnvelope.Data(new { content = snapshot.Content, snapshot.Revision, snapshot.UpdatedAt }));
        });
        content.MapPut("/", async (ContentUpdateRequest request, HttpContext context, NativeContentStore store,
            NativeAdminService admin, CancellationToken cancellationToken) =>
        {
            var document = JsonNode.Parse(request.Content.GetRawText());
            var actor = Actor(context);
            try
            {
                if (!await store.TryUpdateAsync(document!, request.Revision, actor.Id, cancellationToken))
                {
                    return Results.Json(ApiEnvelope.Error("Nội dung đã được người khác cập nhật. Vui lòng tải lại."), statusCode: StatusCodes.Status409Conflict);
                }
            }
            catch (InvalidOperationException error)
            {
                return Results.Json(ApiEnvelope.Error(error.Message), statusCode: StatusCodes.Status422UnprocessableEntity);
            }

            admin.Audit(actor.Id, "content.updated", "website-content", "{\"revision\":" + request.Revision + "}");
            return Results.NoContent();
        });

        var media = app.MapGroup("/api/admin/media").RequireAuthorization();
        media.MapGet("/", (MediaStore store) => Results.Json(ApiEnvelope.Data(store.List())));
        media.MapPost("/", async (IFormFile? file, string? alternativeText, HttpContext context, MediaStore store,
            NativeAdminService admin, CancellationToken cancellationToken) =>
        {
            if (file is null) return Results.Json(ApiEnvelope.Error("Vui lòng chọn một ảnh."), statusCode: StatusCodes.Status422UnprocessableEntity);
            try
            {
                var asset = await store.SaveAsync(file, alternativeText, Actor(context).Id, cancellationToken);
                admin.Audit(Actor(context).Id, "media.uploaded", asset.StorageKey);
                return Results.Json(ApiEnvelope.Data(asset), statusCode: StatusCodes.Status201Created);
            }
            catch (InvalidOperationException error)
            {
                return Results.Json(ApiEnvelope.Error(error.Message), statusCode: StatusCodes.Status422UnprocessableEntity);
            }
        });
        var booking = app.MapGroup("/api/admin/booking").RequireAuthorization();
        booking.MapGet("/overview", (string? date, string? month, BookingAdminService service) =>
        {
            var selected = DateOnly.TryParse(date, out var parsed) ? parsed : BookingAdminService.TodayInVietnam();
            var selectedMonth = DateOnly.TryParseExact($"{month}-01", "yyyy-MM-dd", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out var parsedMonth)
                ? parsedMonth
                : new DateOnly(selected.Year, selected.Month, 1);
            return Results.Json(ApiEnvelope.Data(service.GetOverview(selected, selectedMonth)));
        });
        booking.MapGet("/appointments/{bookingCode}", (string bookingCode, BookingAdminService service) =>
        {
            var appointment = service.GetAppointment(bookingCode);
            return appointment is null ? Results.NotFound() : Results.Json(ApiEnvelope.Data(appointment));
        });
        booking.MapPut("/schedule", (BookingWorkspaceUpdateRequest request, BookingAdminService service, HttpContext context, NativeAdminService admin) =>
        {
            var result = service.UpdateSchedule(request);
            if (!result.IsValid)
            {
                return Results.Json(ApiEnvelope.Error(result.Error ?? "Thiết lập lịch chưa hợp lệ."), statusCode: StatusCodes.Status422UnprocessableEntity);
            }

            admin.Audit(Actor(context).Id, "booking.schedule.updated", "booking-settings");
            return Results.NoContent();
        });
        booking.MapPatch("/appointments/{bookingCode}/status", (string bookingCode, BookingStatusUpdateRequest request,
            BookingAdminService service, HttpContext context, NativeAdminService admin) =>
        {
            if (!service.UpdateStatus(bookingCode, request)) return Results.NotFound();
            admin.Audit(Actor(context).Id, "booking.status.updated", bookingCode);
            return Results.NoContent();
        });

        var accounts = app.MapGroup("/api/admin/accounts")
            .RequireAuthorization(policy => policy.RequireRole("admin"));
        accounts.MapGet("/", ListAccounts);
        accounts.MapPost("/", CreateAccount);
        accounts.MapPut("/{id:guid}", UpdateAccount);
        accounts.MapPost("/{id:guid}/password", ResetAccountPassword);
    }

    private static async Task<IResult> LoginAsync(AdminLoginRequest request, HttpContext context, NativeAdminService admin)
    {
        var identity = admin.Authenticate(request.Email, request.Password);
        if (identity is null) return Results.Json(ApiEnvelope.Error("Email hoặc mật khẩu không đúng."), statusCode: StatusCodes.Status401Unauthorized);
        await context.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, Principal(identity));
        admin.Audit(identity.Id, "auth.login", "admin-session");
        return Results.Json(ApiEnvelope.Data(new
        {
            user = new { identity.Id, identity.Email, identity.DisplayName, identity.Role },
        }));
    }

    private static async Task<IResult> LogoutAsync(HttpContext context, NativeAdminService admin)
    {
        var actor = Actor(context);
        await context.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        admin.Audit(actor.Id, "auth.logout", "admin-session");
        return Results.NoContent();
    }

    private static IResult ListAccounts(HttpContext context, AdminAccountService service)
    {
        if (!IsAdmin(context)) return Results.Forbid();
        return Results.Json(ApiEnvelope.Data(service.List(Actor(context).Id)));
    }

    private static object Session(HttpContext context)
    {
        var actor = Actor(context);
        return new { user = new { actor.Id, actor.Email, actor.DisplayName, actor.Role } };
    }

    private static IResult CreateAccount(AdminAccountCreateRequest request, HttpContext context,
        AdminAccountService service, NativeAdminService admin)
    {
        if (!IsAdmin(context)) return Results.Forbid();
        try
        {
            var account = service.Create(request);
            admin.Audit(Actor(context).Id, "account.created", account.Id.ToString(), JsonSerializer.Serialize(new
            {
                account.Email,
                account.Role,
            }));
            return Results.Json(ApiEnvelope.Data(account), statusCode: StatusCodes.Status201Created);
        }
        catch (AdminAccountOperationException error)
        {
            return AccountErrorResult(error);
        }
    }

    private static async Task<IResult> UpdateAccount(Guid id, AdminAccountUpdateRequest request, HttpContext context,
        AdminAccountService service, NativeAdminService admin)
    {
        if (!IsAdmin(context)) return Results.Forbid();
        try
        {
            var account = service.Update(id, Actor(context).Id, request);
            if (account is null) return Results.NotFound();
            if (account.IsCurrent)
            {
                await context.SignInAsync(
                    CookieAuthenticationDefaults.AuthenticationScheme,
                    Principal(new AdminIdentity(account.Id, account.Email, account.DisplayName, account.Role)));
            }
            admin.Audit(Actor(context).Id, "account.updated", account.Id.ToString(), JsonSerializer.Serialize(new
            {
                account.Active,
                account.Email,
                account.Role,
            }));
            return Results.Json(ApiEnvelope.Data(account));
        }
        catch (AdminAccountOperationException error)
        {
            return AccountErrorResult(error);
        }
    }

    private static IResult ResetAccountPassword(Guid id, AdminPasswordResetRequest request, HttpContext context,
        AdminAccountService service, NativeAdminService admin)
    {
        if (!IsAdmin(context)) return Results.Forbid();
        try
        {
            if (!service.ResetPassword(id, request.Password)) return Results.NotFound();
            admin.Audit(Actor(context).Id, "account.password-reset", id.ToString());
            return Results.NoContent();
        }
        catch (AdminAccountOperationException error)
        {
            return AccountErrorResult(error);
        }
    }

    private static IResult AccountErrorResult(AdminAccountOperationException error) => Results.Json(
        ApiEnvelope.Error(error.Message),
        statusCode: error.Error == AccountError.Conflict
            ? StatusCodes.Status409Conflict
            : StatusCodes.Status422UnprocessableEntity);

    private static bool IsAdmin(HttpContext context) =>
        string.Equals(context.User.FindFirstValue(ClaimTypes.Role), "admin", StringComparison.Ordinal);

    private static ClaimsPrincipal Principal(AdminIdentity identity) => new(new ClaimsIdentity(
        [new Claim(ClaimTypes.NameIdentifier, identity.Id.ToString()), new Claim(ClaimTypes.Email, identity.Email),
            new Claim(ClaimTypes.Name, identity.DisplayName), new Claim(ClaimTypes.Role, identity.Role)],
        CookieAuthenticationDefaults.AuthenticationScheme));

    private static AdminIdentity Actor(HttpContext context) => new(
        Guid.Parse(context.User.FindFirstValue(ClaimTypes.NameIdentifier)!),
        context.User.FindFirstValue(ClaimTypes.Email)!, context.User.Identity?.Name ?? "", context.User.FindFirstValue(ClaimTypes.Role) ?? "editor");
}
