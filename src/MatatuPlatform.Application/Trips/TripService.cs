using MatatuPlatform.Application.Abstractions;
using MatatuPlatform.Application.Common;
using MatatuPlatform.Domain.Common;
using MatatuPlatform.Domain.Entities;
using MatatuPlatform.Domain.Pricing;

namespace MatatuPlatform.Application.Trips;

public sealed record ScheduleTripRequest(
    Guid VehicleId, Guid RouteId, Guid DriverId, Guid ConductorId, DateTimeOffset DepartureTime, decimal Fare);

public sealed record TripListing(Guid TripId, Guid SaccoId, DateTimeOffset DepartureTime, decimal PassengerPrice);

public sealed class TripService(IMatatuDb db, IClock clock)
{

    /// callerSaccoId comes from the authenticated token. The request body never supplies it.
    public async Task<Guid> ScheduleAsync(Guid callerSaccoId, ScheduleTripRequest r, CancellationToken ct)
    {
        var sacco = await db.FindSaccoAsync(callerSaccoId, ct) ?? throw new NotFoundException("SACCO");
        if (!sacco.IsOperational) throw new DomainException("SACCO is not active.");

        var vehicle = await db.FindVehicleAsync(r.VehicleId, ct) ?? throw new NotFoundException("Vehicle");
        if (vehicle.SaccoId != callerSaccoId || !vehicle.IsActive)
            throw new ForbiddenException("This vehicle is not available to your SACCO.");

        var route = await db.FindRouteAsync(r.RouteId, ct) ?? throw new NotFoundException("Route");
        if (route.SaccoId != callerSaccoId) throw new ForbiddenException("This route does not belong to your SACCO.");

        if (r.DepartureTime <= clock.UtcNow) throw new DomainException("Departure must be in the future.");

        var blockEnd = r.DepartureTime + Trip.BlockDuration;
        if (await db.ResourceBusyAsync(vehicle.Id, r.DriverId, r.ConductorId, r.DepartureTime, blockEnd, ct))
            throw new DomainException("The vehicle or crew is already assigned to an overlapping trip.");

        var trip = Trip.Schedule(callerSaccoId, vehicle.Id, route.Id, r.DriverId, r.ConductorId, r.DepartureTime, r.Fare);

        return await db.ExecuteInTransactionAsync(async token =>
        {
            db.Add(trip);
            foreach (var seat in vehicle.SeatNumbers)
                db.Add(TripSeat.Create(trip.Id, seat));
            await db.SaveChangesAsync(token);
            return trip.Id;
        }, ct);
    }

    /// Passenger search. Returns the price the passenger pays, including the platform commission.
    public async Task<List<TripListing>> SearchAsync(string origin, string destination, DateOnly date, CancellationToken ct)
    {
        var dayStart = new DateTimeOffset(date.ToDateTime(TimeOnly.MinValue), TimeSpan.FromHours(3)); // Africa/Nairobi, UTC+3
        var dayEnd = dayStart.AddDays(1);
        var trips = await db.SearchTripsAsync(origin.Trim().ToUpperInvariant(), destination.Trim().ToUpperInvariant(), dayStart, dayEnd, ct);
        var rules = await db.FindPricingRulesAsync(ct);
        var now = clock.UtcNow;

        var results = new List<TripListing>();
        foreach (var trip in trips)
        {
            var rule = PriceCalculator.SelectRule(rules, trip.SaccoId, trip.RouteId, now);
            if (rule is null) continue;
            var quote = PriceCalculator.Quote(trip.BaseFare, rule);
            results.Add(new TripListing(trip.Id, trip.SaccoId, trip.DepartureTime, quote.PassengerPrice));
        }
        return results;
    }
}
