using System.Text.Json;

namespace Sontam.Cms.Contracts;

public sealed record AdminLoginRequest(string? Email, string? Password);

public sealed record ContentUpdateRequest(JsonElement Content, int Revision);

public sealed record AdminAccountCreateRequest
{
    public string? DisplayName { get; init; }

    public string? Email { get; init; }

    public string? Password { get; init; }

    public string? Role { get; init; }
}

public sealed record AdminAccountUpdateRequest
{
    public bool Active { get; init; }

    public string? DisplayName { get; init; }

    public string? Email { get; init; }

    public string? Role { get; init; }
}

public sealed record AdminPasswordResetRequest(string? Password);

public sealed record AdminAccountResponse(
    Guid Id,
    string Email,
    string DisplayName,
    string Role,
    bool Active,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    bool IsCurrent = false);
