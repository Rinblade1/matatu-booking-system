using System.Security.Claims;
using MatatuPlatform.Application.Bookings;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatatuPlatform.API.Controllers;

[ApiController]
[Route("api/v1/bookings")]
[Authorize]
public sealed class BookingsController(BookingService bookings) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                                      ?? throw new UnauthorizedAccessException("Missing user identity."));

    [HttpPost]
    public async Task<ActionResult<BookingView>> Create(CreateBookingRequest request, CancellationToken ct) =>
        Ok(await bookings.CreateAsync(UserId, request, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<BookingView>> Get(Guid id, CancellationToken ct) =>
        Ok(await bookings.GetAsync(UserId, id, ct));

    [HttpPost("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct)
    {
        await bookings.CancelAsync(UserId, id, ct);
        return NoContent();
    }
}
