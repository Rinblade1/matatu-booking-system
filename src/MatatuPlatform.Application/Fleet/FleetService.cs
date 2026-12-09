using MatatuPlatform.Application.Abstractions;
using MatatuPlatform.Application.Common;
using MatatuPlatform.Domain.Common;
using MatatuPlatform.Domain.Entities;

namespace MatatuPlatform.Application.Fleet;

public sealed record RegisterVehicleRequest(string RegistrationNumber, string Model, List<string> SeatNumbers);
public sealed record CreateRouteRequest(string Origin, string Destination);

public sealed class FleetService(IMatatuDb db)
{
    public async Task<Guid> RegisterVehicleAsync(Guid saccoId, RegisterVehicleRequest r, CancellationToken ct)
    {
        await RequireActiveSaccoAsync(saccoId, ct);
        var vehicle = Vehicle.Register(saccoId, r.RegistrationNumber, r.Model, r.SeatNumbers);
        db.Add(vehicle);
        await db.SaveChangesAsync(ct);
        return vehicle.Id;
    }

    public async Task DeactivateVehicleAsync(Guid saccoId, Guid vehicleId, CancellationToken ct)
    {
        var vehicle = await db.FindVehicleAsync(vehicleId, ct) ?? throw new NotFoundException("Vehicle");
        if (vehicle.SaccoId != saccoId) throw new ForbiddenException("This vehicle belongs to another SACCO.");
        vehicle.Deactivate();
        await db.SaveChangesAsync(ct);
    }

    public async Task<Guid> CreateRouteAsync(Guid saccoId, CreateRouteRequest r, CancellationToken ct)
    {
        await RequireActiveSaccoAsync(saccoId, ct);
        var route = Route.Create(saccoId, r.Origin, r.Destination);
        db.Add(route);
        await db.SaveChangesAsync(ct);
        return route.Id;
    }

    private async Task RequireActiveSaccoAsync(Guid saccoId, CancellationToken ct)
    {
        var sacco = await db.FindSaccoAsync(saccoId, ct) ?? throw new NotFoundException("SACCO");
        if (!sacco.IsOperational) throw new DomainException("SACCO is not active.");
    }
}
