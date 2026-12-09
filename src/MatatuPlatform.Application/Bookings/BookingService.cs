using MatatuPlatform.Application.Abstractions;
using MatatuPlatform.Application.Common;
using MatatuPlatform.Domain.Common;
using MatatuPlatform.Domain.Entities;
using MatatuPlatform.Domain.Enums;
using MatatuPlatform.Domain.Pricing;

namespace MatatuPlatform.Application.Bookings;

public sealed record PassengerInput(string SeatNumber, string FullName, string Phone);
public sealed record CreateBookingRequest(Guid TripId, List<PassengerInput> Passengers);
public sealed record TicketView(string TicketNumber, string SeatNumber, string PassengerName);
public sealed record BookingView(
    Guid Id, string Reference, Guid TripId, BookingStatus Status, int SeatCount,
    decimal FareTotal, decimal CommissionTotal, decimal PassengerTotal,
    DateTimeOffset LockExpiresAt, IReadOnlyList<TicketView> Tickets);

public sealed class BookingService(IMatatuDb db, IClock clock)
{
    public static readonly TimeSpan SeatHold = TimeSpan.FromMinutes(10);
    public static readonly TimeSpan CancellationCutoff = TimeSpan.FromHours(2);
    private const int MaxPassengersPerBooking = 10;

    public async Task<BookingView> CreateAsync(Guid userId, CreateBookingRequest req, CancellationToken ct)
    {
        if (req.Passengers.Count is < 1 or > MaxPassengersPerBooking)
            throw new DomainException($"A booking needs between 1 and {MaxPassengersPerBooking} passengers.");

        var now = clock.UtcNow;
        var trip = await db.FindTripAsync(req.TripId, ct) ?? throw new NotFoundException("Trip");
        if (!trip.IsBookable || trip.DepartureTime <= now)
            throw new DomainException("This trip is not open for booking.");

        var sacco = await db.FindSaccoAsync(trip.SaccoId, ct) ?? throw new NotFoundException("SACCO");
        if (!sacco.IsOperational) throw new DomainException("This SACCO is not accepting bookings.");

        var rules = await db.FindPricingRulesAsync(ct);
        var rule = PriceCalculator.SelectRule(rules, trip.SaccoId, trip.RouteId, now)
                   ?? throw new DomainException("No pricing rule is in effect for this trip.");
        var quote = PriceCalculator.Quote(trip.BaseFare, rule);

        var passengers = req.Passengers
            .Select(p => new PassengerDetails(
                p.SeatNumber.Trim().ToUpperInvariant(),
                p.FullName.Trim(),
                PhoneNumber.NormalizeKenyan(p.Phone)))
            .ToList();

        if (passengers.Select(p => p.SeatNumber).Distinct().Count() != passengers.Count)
            throw new DomainException("The same seat appears more than once in this request.");

        var booking = Booking.Create(trip, userId, quote, passengers, now, SeatHold);

        // All seats are locked or none are. A failed lock rolls back the whole transaction.
        await db.ExecuteInTransactionAsync(async token =>
        {
            foreach (var seat in passengers)
            {
                var locked = await db.TryLockSeatAsync(trip.Id, seat.SeatNumber, booking.Id, now, booking.LockExpiresAt, token);
                if (locked != 1) throw new SeatUnavailableException(seat.SeatNumber);
            }
            db.Add(booking);
            await db.SaveChangesAsync(token);
            return true;
        }, ct);

        return ToView(booking);
    }

    public async Task<BookingView> GetAsync(Guid userId, Guid bookingId, CancellationToken ct)
    {
        var booking = await db.FindBookingAsync(bookingId, ct);
        // Same response for "missing" and "someone else's", so IDs cannot be probed.
        if (booking is null || booking.UserId != userId) throw new NotFoundException("Booking");
        return ToView(booking);
    }

    public async Task CancelAsync(Guid userId, Guid bookingId, CancellationToken ct)
    {
        var now = clock.UtcNow;
        var booking = await db.FindBookingAsync(bookingId, ct);
        if (booking is null || booking.UserId != userId) throw new NotFoundException("Booking");
        if (booking.Status != BookingStatus.Confirmed) throw new DomainException("Only confirmed bookings can be cancelled.");

        var trip = await db.FindTripAsync(booking.TripId, ct) ?? throw new NotFoundException("Trip");
        if (trip.DepartureTime - now < CancellationCutoff)
            throw new DomainException("Cancellations close 2 hours before departure.");

        await db.ExecuteInTransactionAsync(async token =>
        {
            booking.Cancel();
            await db.ReleaseSeatsAsync(booking.Id, token);
            // Reversal entries keep the ledger append-only. The M-Pesa refund itself is a separate step.
            foreach (var entry in await db.FindLedgerEntriesAsync(booking.Id, token))
                db.Add(entry.Reverse(now));
            await db.SaveChangesAsync(token);
            return true;
        }, ct);
    }

    /// Called by the background worker. Releases seats from holds that were never paid.
    public async Task<int> ExpireStaleHoldsAsync(CancellationToken ct)
    {
        var now = clock.UtcNow;
        return await db.ExecuteInTransactionAsync(async token =>
        {
            var holds = await db.FindExpiredHoldsAsync(now, token);
            foreach (var booking in holds)
            {
                booking.Expire();
                await db.ReleaseSeatsAsync(booking.Id, token);
            }
            await db.SaveChangesAsync(token);
            return holds.Count;
        }, ct);
    }

    private static BookingView ToView(Booking b) => new(
        b.Id, b.Reference, b.TripId, b.Status, b.SeatCount,
        b.FareTotal, b.CommissionTotal, b.PassengerTotal, b.LockExpiresAt,
        b.Tickets.Select(t => new TicketView(t.TicketNumber, t.SeatNumber, t.PassengerName)).ToList());
}
