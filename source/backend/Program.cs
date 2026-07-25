using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.FileProviders;
using Sontam.Cms.Contracts;
using Sontam.Cms.Endpoints;
using Sontam.Cms.Services;

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<NativeDatabase>();
builder.Services.AddSingleton<NativeContentStore>();
builder.Services.AddSingleton<NativeAdminService>();
builder.Services.AddSingleton<AdminAccountService>();
builder.Services.AddSingleton<BookingStore>();
builder.Services.AddSingleton<BookingAdminService>();
builder.Services.AddScoped<AppointmentService>();
builder.Services.AddSingleton<MediaStore>();
builder.Services.AddSontamRateLimit(builder.Configuration);
builder.Services.Configure<ForwardedHeadersOptions>(options => options.ForwardedHeaders =
    ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedHost | ForwardedHeaders.XForwardedProto);
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "sontam_admin";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.Cookie.SecurePolicy = builder.Configuration.GetValue("NativeAdmin:CookieSecure", true)
            ? CookieSecurePolicy.Always
            : CookieSecurePolicy.SameAsRequest;
        options.Events.OnRedirectToLogin = context =>
        {
            if (context.Request.Path.StartsWithSegments("/api"))
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return Task.CompletedTask;
            }

            context.Response.Redirect("/admin");
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = context =>
        {
            if (context.Request.Path.StartsWithSegments("/api"))
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                return Task.CompletedTask;
            }

            context.Response.Redirect("/admin");
            return Task.CompletedTask;
        };
    });
builder.Services.AddAuthorization();
builder.Services.AddAntiforgery(options => options.HeaderName = "X-Sontam-Request-Token");
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
if (allowedOrigins.Length > 0)
{
    builder.Services.AddCors(options => options.AddPolicy("public-site", policy =>
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));
}

WebApplication app = builder.Build();
var defaultMediaDirectory = Path.Combine(app.Environment.WebRootPath ?? Path.Combine(app.Environment.ContentRootPath, "wwwroot"), "media");
var configuredMediaDirectory = builder.Configuration["NativeMedia:RootPath"];
var mediaDirectory = string.IsNullOrWhiteSpace(configuredMediaDirectory)
    ? defaultMediaDirectory
    : Path.GetFullPath(configuredMediaDirectory);
app.UseExceptionHandler(errorApp => errorApp.Run(async context =>
{
    context.Response.StatusCode = StatusCodes.Status500InternalServerError;
    await context.Response.WriteAsJsonAsync(ApiEnvelope.Error("Chưa thể xử lý yêu cầu lúc này."));
}));
app.UseForwardedHeaders();
if (allowedOrigins.Length > 0) app.UseCors("public-site");
app.UseRateLimiter();
if (!string.Equals(Path.GetFullPath(defaultMediaDirectory), mediaDirectory, StringComparison.Ordinal))
{
    Directory.CreateDirectory(mediaDirectory);
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(mediaDirectory),
        RequestPath = "/media",
    });
}
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = context =>
    {
        if (context.Context.Request.Path.StartsWithSegments("/admin"))
        {
            context.Context.Response.Headers.CacheControl = "no-store";
        }
    },
});
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/api/admin"))
    {
        context.Response.Headers.CacheControl = "no-store";
        context.Response.Headers.Pragma = "no-cache";
    }
    await next(context);
});
app.UseAuthentication();
app.UseAuthorization();
app.UseAntiforgery();
app.Use(async (context, next) =>
{
    var method = context.Request.Method;
    var isUnsafeAdminRequest = context.Request.Path.StartsWithSegments("/api/admin") &&
        !HttpMethods.IsGet(method) && !HttpMethods.IsHead(method) && !HttpMethods.IsOptions(method) &&
        !context.Request.Path.Equals("/api/admin/auth/login", StringComparison.OrdinalIgnoreCase);
    if (!isUnsafeAdminRequest)
    {
        await next(context);
        return;
    }

    try
    {
        await context.RequestServices.GetRequiredService<IAntiforgery>().ValidateRequestAsync(context);
        await next(context);
    }
    catch (AntiforgeryValidationException)
    {
        context.Response.StatusCode = StatusCodes.Status400BadRequest;
        await context.Response.WriteAsJsonAsync(ApiEnvelope.Error("Yêu cầu quản trị không hợp lệ. Vui lòng tải lại trang."));
    }
});

await app.Services.GetRequiredService<NativeDatabase>().InitializeAsync(app.Lifetime.ApplicationStopping);
await app.Services.GetRequiredService<NativeContentStore>().EnsureSeededAsync(app.Lifetime.ApplicationStopping);
await app.Services.GetRequiredService<NativeAdminService>().EnsureInitialAdminAsync(app.Lifetime.ApplicationStopping);
await app.Services.GetRequiredService<MediaStore>().EnsureSeededAsync(app.Lifetime.ApplicationStopping);

app.MapSontamPublicEndpoints();
app.MapSontamAdminEndpoints();
app.MapFallbackToFile("/admin/{*path:nonfile}", "admin/index.html");

await app.RunAsync();
