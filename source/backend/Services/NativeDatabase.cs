using Npgsql;

namespace Sontam.Cms.Services;

/// <summary>Owns PostgreSQL connections; schema initialization lives in the database boundary.</summary>
public sealed class NativeDatabase(IConfiguration configuration) : IAsyncDisposable
{
    private readonly NpgsqlDataSource dataSource = NpgsqlDataSource.Create(
        configuration.GetConnectionString("SontamDb")
        ?? throw new InvalidOperationException("Thiếu chuỗi kết nối PostgreSQL SontamDb."));

    public NpgsqlConnection OpenConnection() => dataSource.OpenConnection();

    public Task<NpgsqlConnection> OpenConnectionAsync(CancellationToken cancellationToken) =>
        dataSource.OpenConnectionAsync(cancellationToken).AsTask();

    public async Task InitializeAsync(CancellationToken cancellationToken)
    {
        await using var connection = await dataSource.OpenConnectionAsync(cancellationToken);
        await Sontam.Cms.Database.NativeSchema.InitializeAsync(connection, cancellationToken);
    }
    public ValueTask DisposeAsync() => dataSource.DisposeAsync();
}
