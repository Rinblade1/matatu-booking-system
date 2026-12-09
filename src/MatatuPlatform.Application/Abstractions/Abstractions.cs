using MatatuPlatform.Domain.Entities;

namespace MatatuPlatform.Application.Abstractions;

public interface IClock
{
    DateTimeOffset UtcNow { get; }
}

/// Persistence port. Implemented in Infrastructure with EF Core and PostgreSQL.
/// Seat and ledger guarantees rely on database constraints, not on this interface.
public interface IMatatuDb
{
    Task<Sacco?> FindSaccoAsync(Guid id, CancellationToken ct);
    Task<Vehicle?> FindVehicleAsync(Guid id, CancellationToken ct);
    Task<Route?> FindRouteAsync(Guid id, CancellationToken ct);
    Task<Trip?> FindTripAsync(Guid id, CancellationToken ct);
    Task<Booking?> FindBookingAsync(Guid id, CancellationToken ct);
    Task<Payment?> FindPaymentByCheckoutIdAsync(string checkoutRequestId, CancellationToken ct);
    Task<bool> HasOpenPaymentAsync(Guid bookingId, DateTimeOffset since, CancellationToken ct);
    Task<List<PricingRule>> FindPricingRulesAsync(CancellationToken ct);
    Task<List<Booking>> FindExpiredHoldsAsync(DateTimeOffset now, CancellationToken ct);
    Task<List<LedgerEntry>> FindLedgerEntriesAsync(Guid bookingId, CancellationToken ct);
    Task<List<Trip>> SearchTripsAsync(string origin, string destination, DateTimeOffset from, DateTimeOffset to, CancellationToken ct);

    /// True when the vehicle or either crew member has a trip whose 4-hour block overlaps [start, end).
    Task<bool> ResourceBusyAsync(Guid vehicleId, Guid driverId, Guid conductorId, DateTimeOffset start, DateTimeOffset end, CancellationToken ct);

    /// Conditional, atomic seat lock. Returns the number of rows changed (1 = locked, 0 = unavailable).
    Task<int> TryLockSeatAsync(Guid tripId, string seatNumber, Guid bookingId, DateTimeOffset now, DateTimeOffset holdUntil, CancellationToken ct);
    Task ReleaseSeatsAsync(Guid bookingId, CancellationToken ct);
    Task MarkSeatsBookedAsync(Guid bookingId, CancellationToken ct);

    void Add<T>(T entity) where T : class;
    Task SaveChangesAsync(CancellationToken ct);
    Task<T> ExecuteInTransactionAsync<T>(Func<CancellationToken, Task<T>> work, CancellationToken ct);
}

/// Daraja gateway port.
public interface IMpesaGateway
{
    Task<string> StkPushAsync(string msisdn, decimal amount, string accountReference, CancellationToken ct);

    /// Asks Daraja directly whether a checkout succeeded. Used to verify callbacks.
    Task<StkQueryResult> QueryAsync(string checkoutRequestId, CancellationToken ct);
}

public sealed record StkQueryResult(bool IsSuccessful, string? FailureReason);
