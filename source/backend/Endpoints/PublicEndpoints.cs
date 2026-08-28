using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using Sontam.Cms.Contracts;
using Sontam.Cms.Services;

namespace Sontam.Cms.Endpoints;

public static class PublicEndpoints
{
    public static void MapSontamPublicEndpoints(this WebApplication app)
    {
        app.MapGet("/api/health", () => Results.Json(ApiEnvelope.Data(new { status = "ok", mode = "native" })));
        app.MapGet("/api/public/site-content", (NativeContentStore content) => Results.Json(ApiEnvelope.Data(content.GetSiteContent())));
        app.MapGet("/api/public/pages/{slug}", (string slug, NativeContentStore content) =>
        {
            var page = content.GetPage(slug);
            return page is null ? Results.NotFound() : Results.Json(ApiEnvelope.Data(page));
        });
        app.MapGet("/api/public/articles/{slug}", (string slug, NativeContentStore content) =>
        {
            var article = content.GetArticle(slug);
            return article is null ? Results.NotFound() : Results.Json(ApiEnvelope.Data(article));
        });
        app.MapGet("/api/public/booking/availability", (NativeContentStore content, BookingStore bookings) =>
            Results.Json(ApiEnvelope.Data(content.GetAvailability(bookings))));
        app.MapPost("/api/public/appointments", CreateAppointmentAsync).RequireRateLimiting("appointment");
    }

    public static void AddSontamRateLimit(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.OnRejected = async (context, cancellationToken) =>
            {
                context.HttpContext.Response.ContentType = "application/json; charset=utf-8";
                await context.HttpContext.Response.WriteAsJsonAsync(ApiEnvelope.Error("Vui lòng thử lại sau ít phút."), cancellationToken);
            };
            options.AddPolicy("appointment", context => RateLimitPartition.GetFixedWindowLimiter(
                context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                _ => new FixedWindowRateLimiterOptions
                {
                    AutoReplenishment = true,
                    PermitLimit = configuration.GetValue("NativeRateLimit:AppointmentLimit", 5),
                    QueueLimit = 0,
                    Window = TimeSpan.FromMinutes(15),
                }));
            options.AddPolicy("admin-login", context => RateLimitPartition.GetFixedWindowLimiter(
                context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                _ => new FixedWindowRateLimiterOptions
                {
                    AutoReplenishment = true,
                    PermitLimit = configuration.GetValue("NativeRateLimit:AdminLoginLimit", 5),
                    QueueLimit = 0,
                    Window = TimeSpan.FromMinutes(15),
                }));
        });
    }

    private static async Task<IResult> CreateAppointmentAsync(AppointmentRequest request, AppointmentService appointments,
        CancellationToken cancellationToken)
    {
        var result = await appointments.SubmitAsync(request, cancellationToken);
        return result switch
        {
            AppointmentSubmission.Created created => Results.Json(ApiEnvelope.Data(created.Response), statusCode: StatusCodes.Status201Created),
            AppointmentSubmission.AcceptedHoneypotSubmission => Results.Json(ApiEnvelope.Data(new { received = true }), statusCode: StatusCodes.Status202Accepted),
            AppointmentSubmission.InvalidSubmission => Results.Json(ApiEnvelope.Error("Thông tin đặt lịch chưa hợp lệ."), statusCode: StatusCodes.Status422UnprocessableEntity),
            AppointmentSubmission.SlotUnavailableSubmission => Results.Json(ApiEnvelope.Error("Khung giờ này không còn khả dụng."), statusCode: StatusCodes.Status409Conflict),
            _ => Results.Json(ApiEnvelope.Error("Chưa thể xử lý yêu cầu lúc này."), statusCode: StatusCodes.Status500InternalServerError),
        };
    }
}
