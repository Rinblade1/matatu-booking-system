using MatatuPlatform.Application.Trips;
using MatatuPlatform.Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatatuPlatform.API.Controllers;

[ApiController]
[Route("api/v1/trips")]
public sealed class TripsController(TripService trips) : ControllerBase
{
    /// Public search across all active SACCOs.
    [AllowAnonymous]
    [HttpGet("search")]
    public async Task<ActionResult<List<TripListing>>> Search(
        [FromQuery] string origin, [FromQuery] string destination, [FromQuery] DateOnly date, CancellationToken ct) =>
        Ok(await trips.SearchAsync(origin, destination, date, ct));

    /// The SACCO ID comes from the token. The request body cannot choose another SACCO.
    [Authorize(Roles = Roles.SaccoAdmin)]
    [HttpPost]
    public async Task<ActionResult<Guid>> Schedule(ScheduleTripRequest request, CancellationToken ct)
    {
        var saccoId = Guid.Parse(User.FindFirst("sacco_id")?.Value ?? throw new UnauthorizedAccessException("No SACCO context."));
        return Ok(await trips.ScheduleAsync(saccoId, request, ct));
    }
}
