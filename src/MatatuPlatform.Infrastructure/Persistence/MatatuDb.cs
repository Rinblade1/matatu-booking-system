using MatatuPlatform.Application.Abstractions;
using MatatuPlatform.Application.Common;
using MatatuPlatform.Domain.Entities;
using MatatuPlatform.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace MatatuPlatform.Infrastructure.Persistence;

public sealed class MatatuDb(AppDbContext ctx) : IMatatuDb
{
    public Task<Sacco?> FindSaccoAsync(Guid id, CancellationToken ct) =>
        ctx.Saccos.FirstOrDefaultAsync(x => x.Id == id, ct);

    public Task<Vehicle?> FindVehicleAsync(Guid id, CancellationToken ct) =>
        ctx.Vehicles.FirstOrDefaultAsync(x => x.Id == id, ct);

    public Task<Route?> FindRouteAsync(Guid id, CancellationToken ct) =>
        ctx.Routes.FirstOrDefaultAsync(x => x.Id == id, ct);

    public Task<Trip?> FindTripAsync(Guid id, CancellationToken ct) =>
        ctx.Trips.FirstOrDefaultAsync(x => x.Id == id, ct);

    public Task<Booking?> FindBookingAsync(Guid id, CancellationToken ct) =>
        ctx.Bookings.Include(b => b.Tickets).FirstOrDefaultAsync(x => x.Id == id, ct);

    public Task<Payment?> FindPaymentByCheckoutIdAsync(string checkoutRequestId, CancellationToken ct) =>
        ctx.Payments.FirstOrDefaultAsync(x => x.CheckoutRequestId == checkoutRequestId, ct);

    public Task<bool> HasOpenPaymentAsync(Guid bookingId, DateTimeOffset since, CancellationToken ct) =>
        ctx.Payments.AnyAsync(p => p.BookingId == bookingId
                                   && p.Status == PaymentStatus.Initiated
                                   && p.CreatedAt > since, ct);

    public Task<List<PricingRule>> FindPricingRulesAsync(CancellationToken ct) =>
        ctx.PricingRules.ToListAsync(ct);

    public Task<List<Booking>> FindExpiredHoldsAsync(DateTimeOffset now, CancellationToken ct) =>
        ctx.Bookings.Include(b => b.Tickets)
            .Where(b => b.Status == BookingStatus.PendingPayment && b.LockExpiresAt < now)
            .ToListAsync(ct);

    public Task<List<LedgerEntry>> FindLedgerEntriesAsync(Guid bookingId, CancellationToken ct) =>
        ctx.Ledger.Where(l => l.BookingId == bookingId && l.ReversesEntryId == null).ToListAsync(ct);

    public Task<List<Trip>> SearchTripsAsync(string origin, string destination, DateTimeOffset windowStart, DateTimeOffset windowEnd, CancellationToken ct) =>
        (from t in ctx.Trips
         join r in ctx.Routes on t.RouteId equals r.Id
         join s in ctx.Saccos on t.SaccoId equals s.Id
         where r.Origin == origin && r.Destination == destination
               && s.Status == SaccoStatus.Active
               && (t.Status == TripStatus.Scheduled || t.Status == TripStatus.Delayed)
               && t.DepartureTime >= windowStart && t.DepartureTime < windowEnd
         orderby t.DepartureTime
         select t).ToListAsync(ct);

    public Task<bool> ResourceBusyAsync(Guid vehicleId, Guid driverId, Guid conductorId,
                                        DateTimeOffset start, DateTimeOffset end, CancellationToken ct)
    {
        // A trip blocks [departure, departure + BlockDuration). Two trips overlap when their departures
        // fall within one block duration of each other.
        var earliest = start - Trip.BlockDuration;
        return ctx.Trips.AnyAsync(t =>
            t.Status != TripStatus.Cancelled
            && t.DepartureTime > earliest
            && t.DepartureTime < end
            && (t.VehicleId == vehicleId || t.DriverId == driverId || t.ConductorId == conductorId), ct);
    }

    public Task<int> TryLockSeatAsync(Guid tripId, string seatNumber, Guid bookingId,
                                      DateTimeOffset now, DateTimeOffset holdUntil, CancellationToken ct) =>
        ctx.TripSeats
            .Where(s => s.TripId == tripId && s.SeatNumber == seatNumber
                        && (s.Status == SeatStatus.Available
                            || (s.Status == SeatStatus.Locked && s.LockedUntil < now)))
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, SeatStatus.Locked)
                .SetProperty(x => x.BookingId, bookingId)
                .SetProperty(x => x.LockedUntil, holdUntil), ct);

    public Task ReleaseSeatsAsync(Guid bookingId, CancellationToken ct) =>
        ctx.TripSeats
            .Where(s => s.BookingId == bookingId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, SeatStatus.Available)
                .SetProperty(x => x.BookingId, (Guid?)null)
                .SetProperty(x => x.LockedUntil, (DateTimeOffset?)null), ct);

    public Task MarkSeatsBookedAsync(Guid bookingId, CancellationToken ct) =>
        ctx.TripSeats
            .Where(s => s.BookingId == bookingId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, SeatStatus.Booked)
                .SetProperty(x => x.LockedUntil, (DateTimeOffset?)null), ct);

    public void Add<T>(T entity) where T : class => ctx.Add(entity);

    public async Task SaveChangesAsync(CancellationToken ct)
    {
        try
        {
            await ctx.SaveChangesAsync(ct);
        }
        catch (Microsoft.EntityFrameworkCore.DbUpdateConcurrencyException)
        {
            throw new ConflictException("The record changed during this request. Please retry.");
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            throw new ConflictException("This operation was already processed or conflicts with existing data.");
        }
    }

    public async Task<T> ExecuteInTransactionAsync<T>(Func<CancellationToken, Task<T>> work, CancellationToken ct)
    {
        await using var tx = await ctx.Database.BeginTransactionAsync(ct);
        try
        {
            var result = await work(ct);
            await tx.CommitAsync(ct);
            return result;
        }
        catch
        {
            await tx.RollbackAsync(ct);
            throw;
        }
    }
}
