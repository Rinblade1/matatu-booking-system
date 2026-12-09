using MatatuPlatform.Application.Fleet;
using MatatuPlatform.Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatatuPlatform.API.Controllers;

[ApiController]
[Route("api/v1")]
[Authorize(Roles = Roles.SaccoAdmin)]
public sealed class FleetController(FleetService fleet) : ControllerBase
{
    private Guid SaccoId => Guid.Parse(User.FindFirst("sacco_id")?.Value
                                       ?? throw new UnauthorizedAccessException("No SACCO context."));

    [HttpPost("vehicles")]
    public async Task<ActionResult<Guid>> RegisterVehicle(RegisterVehicleRequest request, CancellationToken ct) =>
        Ok(await fleet.RegisterVehicleAsync(SaccoId, request, ct));

    [HttpPost("vehicles/{id:guid}/deactivate")]
    public async Task<IActionResult> DeactivateVehicle(Guid id, CancellationToken ct)
    {
        await fleet.DeactivateVehicleAsync(SaccoId, id, ct);
        return NoContent();
    }

    [HttpPost("routes")]
    public async Task<ActionResult<Guid>> CreateRoute(CreateRouteRequest request, CancellationToken ct) =>
        Ok(await fleet.CreateRouteAsync(SaccoId, request, ct));
}
