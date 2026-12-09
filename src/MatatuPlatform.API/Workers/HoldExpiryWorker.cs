using MatatuPlatform.Application.Bookings;

namespace MatatuPlatform.API.Workers;

/// Releases seats from unpaid holds every 30 seconds.
public sealed class HoldExpiryWorker(IServiceScopeFactory scopes, ILogger<HoldExpiryWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(30));
        try
        {
            while (await timer.WaitForNextTickAsync(stop))
            {
                try
                {
                    using var scope = scopes.CreateScope();
                    var bookings = scope.ServiceProvider.GetRequiredService<BookingService>();
                    var expired = await bookings.ExpireStaleHoldsAsync(stop);
                    if (expired > 0) log.LogInformation("Expired {Count} unpaid booking holds", expired);
                }
                catch (Exception ex) when (!stop.IsCancellationRequested)
                {
                    log.LogError(ex, "Hold expiry sweep failed; will retry on the next tick");
                }
            }
        }
        catch (OperationCanceledException) { }
    }
}
